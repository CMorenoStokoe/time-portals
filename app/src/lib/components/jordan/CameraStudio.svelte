<script lang="ts">
	import { onDestroy, onMount, untrack } from 'svelte';
	import {
		COLOR_GRADES,
		getColorGrade,
		getDefaultFilterForLocation,
		getFiltersForLocation
	} from '$lib/domains/jordan/filters';
	import type { BadgeCorner, ColorGradeId, FilterLayout } from '$lib/types/camera';
	import type { JordanFilmLocation } from '$lib/types/location';
	import { formatCoordinates } from '$lib/utilities/distance';
	import FilterCarousel from './FilterCarousel.svelte';
	import PhotoReview from './PhotoReview.svelte';

	let {
		location,
		initialStillIndex = 0,
		onClose
	}: {
		location: JordanFilmLocation;
		initialStillIndex?: number;
		onClose: () => void;
	} = $props();

	const logoFilters = $derived(getFiltersForLocation(location));

	let selectedLogoId = $state<string | null>(null);
	let selectedGradeId = $state<ColorGradeId>('natural');
	let layout = $state<FilterLayout>('badge');
	let corner = $state<BadgeCorner>('bottom-right');
	let showLocationStamp = $state(true);

	let initializedForLocationId = $state<string | null>(null);

	// Initialize default location-matched franchise/movie logo once per filming location
	$effect(() => {
		if (initializedForLocationId !== location.id) {
			initializedForLocationId = location.id;
			const first = getDefaultFilterForLocation(location);
			selectedLogoId = first.id;
			selectedGradeId = first.defaultGrade;
			layout = first.defaultLayout;
		}
	});

	const selectedLogo = $derived(
		selectedLogoId ? (logoFilters.find((f) => f.id === selectedLogoId) ?? null) : null
	);
	const selectedGrade = $derived(getColorGrade(selectedGradeId));

	let videoEl = $state<HTMLVideoElement | null>(null);
	let fileInputEl = $state<HTMLInputElement | null>(null);

	let facingMode = $state<'environment' | 'user'>('environment');
	let stream: MediaStream | null = null;
	let cameraReady = $state(false);
	let cameraStarting = $state(false);
	let cameraError = $state<string | null>(null);
	let cameraRequestId = 0;
	let destroyed = false;
	// Ghost guide index: -1 = off, 0..filmStills.length-1 = film stills, filmStills.length = today
	let ghostIndex = $state(-1);
	const ghostStills = $derived(
		location.filmStills && location.filmStills.length > 0
			? location.filmStills
			: [{ filename: location.filename, caption: location.sceneTitle }]
	);
	const ghostMaxIndex = $derived(
		location.referenceFilename ? ghostStills.length : ghostStills.length - 1
	);

	let capturedImage = $state<HTMLImageElement | null>(null);
	let capturedMirror = $state(false);

	const layouts: FilterLayout[] = ['badge', 'cinema', 'postcard'];
	const corners: BadgeCorner[] = ['bottom-right', 'bottom-left', 'top-center'];

	const stopStream = () => {
		stream?.getTracks().forEach((track) => track.stop());
		stream = null;
		if (videoEl && videoEl.srcObject) {
			videoEl.srcObject = null;
		}
		cameraReady = false;
	};

	const getErrorName = (err: unknown): string => {
		if (err instanceof DOMException || err instanceof Error) {
			return err.name;
		}
		return '';
	};

	const isPermissionError = (err: unknown): boolean =>
		['NotAllowedError', 'PermissionDeniedError', 'SecurityError'].includes(getErrorName(err));

	const acquireCameraStream = async (
		preferredFacing: 'environment' | 'user'
	): Promise<MediaStream> => {
		const constraintsList: MediaStreamConstraints[] = [
			{
				video: {
					facingMode: { ideal: preferredFacing },
					width: { ideal: 1920 },
					height: { ideal: 1080 }
				},
				audio: false
			},
			{
				video: { facingMode: preferredFacing },
				audio: false
			},
			{
				video: true,
				audio: false
			}
		];

		let lastError: unknown;
		for (const constraints of constraintsList) {
			try {
				return await navigator.mediaDevices.getUserMedia(constraints);
			} catch (err) {
				if (isPermissionError(err)) {
					throw err;
				}
				lastError = err;
			}
		}
		throw lastError ?? new Error('Unable to acquire camera stream');
	};

	const formatCameraError = (err: unknown): string => {
		if (typeof window !== 'undefined' && !window.isSecureContext) {
			return 'Live camera requires HTTPS (or localhost). Open this page over HTTPS or import a photo from your gallery.';
		}
		const name = getErrorName(err);
		switch (name) {
			case 'NotAllowedError':
			case 'PermissionDeniedError':
			case 'SecurityError':
				return 'Camera permission was blocked. Allow camera access in your browser site settings, then retry.';
			case 'NotFoundError':
			case 'DevicesNotFoundError':
				return 'No camera was found on this device. Connect a camera and retry, or choose a photo from your gallery.';
			case 'NotReadableError':
			case 'TrackStartError':
				return 'Camera is already in use by another app or tab. Close it and retry, or choose a photo from your gallery.';
			default:
				return name
					? `Could not start live camera (${name}). Retry permission or choose a photo from your gallery.`
					: 'Could not start live camera. Retry permission or choose a photo from your gallery.';
		}
	};

	const waitForVideoReady = (el: HTMLVideoElement): Promise<void> =>
		el.readyState >= 2
			? Promise.resolve()
			: new Promise<void>((resolve) => {
					const done = () => {
						clearTimeout(timer);
						el.removeEventListener('loadedmetadata', done);
						el.removeEventListener('error', done);
						resolve();
					};
					const timer = setTimeout(done, 2000);
					el.addEventListener('loadedmetadata', done, { once: true });
					el.addEventListener('error', done, { once: true });
				});

	const startCamera = async () => {
		const reqId = ++cameraRequestId;
		stopStream();
		cameraError = null;
		cameraStarting = true;

		if (typeof window !== 'undefined' && !window.isSecureContext) {
			cameraStarting = false;
			cameraError =
				'Live camera requires HTTPS (or localhost). Open this page over HTTPS or import a photo from your gallery.';
			return;
		}

		if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
			cameraStarting = false;
			cameraError =
				'Live camera is unavailable in this browser. Retry in a supported browser or choose a photo from your gallery.';
			return;
		}

		let mediaStream: MediaStream | null = null;
		let streamAcquired = false;
		try {
			mediaStream = await acquireCameraStream(facingMode);
			streamAcquired = true;

			if (destroyed || reqId !== cameraRequestId) {
				mediaStream.getTracks().forEach((track) => track.stop());
				return;
			}

			stream = mediaStream;
			const el = videoEl;
			if (!el) {
				throw new Error('Video element unavailable');
			}

			el.muted = true;
			el.playsInline = true;
			el.srcObject = mediaStream;

			try {
				await el.play();
			} catch (playErr) {
				if (destroyed || reqId !== cameraRequestId) {
					return;
				}
				if (getErrorName(playErr) === 'AbortError') {
					await waitForVideoReady(el);
					if (destroyed || reqId !== cameraRequestId) {
						return;
					}
					await el.play();
				} else {
					throw playErr;
				}
			}

			if (destroyed || reqId !== cameraRequestId) {
				return;
			}
			cameraReady = true;
		} catch (err) {
			if (mediaStream) {
				mediaStream.getTracks().forEach((track) => track.stop());
			}
			if (stream === mediaStream) {
				stream = null;
			}
			if (videoEl && videoEl.srcObject === mediaStream) {
				videoEl.srcObject = null;
			}
			cameraReady = false;
			if (destroyed || reqId !== cameraRequestId) {
				return;
			}
			if (streamAcquired) {
				const name = getErrorName(err);
				cameraError = name
					? `Camera connected, but live preview could not start (${name}). Retry or choose a photo from your gallery.`
					: 'Camera connected, but live preview could not start. Retry or choose a photo from your gallery.';
			} else {
				cameraError = formatCameraError(err);
			}
		} finally {
			if (!destroyed && reqId === cameraRequestId) {
				cameraStarting = false;
			}
		}
	};

	const flipCamera = async () => {
		facingMode = facingMode === 'environment' ? 'user' : 'environment';
		await startCamera();
	};

	const cycleGhost = () => {
		if (ghostIndex === -1) {
			ghostIndex = Math.min(
				untrack(() => initialStillIndex),
				ghostStills.length - 1
			);
		} else if (ghostIndex >= ghostMaxIndex) {
			ghostIndex = -1;
		} else {
			ghostIndex += 1;
		}
	};

	const handleSelectLogo = (id: string | null) => {
		selectedLogoId = id;
		const preset = id ? logoFilters.find((f) => f.id === id) : undefined;
		if (preset) {
			selectedGradeId = preset.defaultGrade;
		}
	};

	const captureFrame = () => {
		if (!videoEl || !cameraReady) return;
		const canvas = document.createElement('canvas');
		canvas.width = videoEl.videoWidth || 1080;
		canvas.height = videoEl.videoHeight || 1440;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);

		const img = new Image();
		img.onload = () => {
			capturedMirror = facingMode === 'user';
			capturedImage = img;
		};
		img.src = canvas.toDataURL('image/jpeg', 0.95);
	};

	const handleFilePick = (event: Event) => {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		const url = URL.createObjectURL(file);
		const img = new Image();
		img.onload = () => {
			capturedMirror = false;
			capturedImage = img;
			URL.revokeObjectURL(url);
		};
		img.onerror = () => URL.revokeObjectURL(url);
		img.src = url;
		input.value = '';
	};

	onMount(() => {
		void startCamera();
	});

	onDestroy(() => {
		destroyed = true;
		cameraRequestId += 1;
		stopStream();
	});

	const ghostSrc = $derived(
		ghostIndex === -1
			? null
			: ghostIndex < ghostStills.length
				? `/media/jordan/${ghostStills[ghostIndex].filename}`
				: location.referenceFilename
					? `/media/jordan/${location.referenceFilename}`
					: null
	);

	const ghostLabel = $derived(
		ghostIndex === -1
			? 'Guide'
			: ghostIndex < ghostStills.length
				? `Shot ${ghostIndex + 1}`
				: 'Today'
	);

	const emblemPreviewPosition = $derived(
		layout === 'cinema'
			? corner === 'top-center'
				? 'top-3 left-1/2 -translate-x-1/2'
				: corner === 'bottom-left'
					? 'bottom-3 left-4'
					: 'bottom-3 right-4'
			: layout === 'postcard'
				? 'bottom-4 right-5'
				: corner === 'bottom-left'
					? 'bottom-5 left-4'
					: corner === 'top-center'
						? 'top-5 left-1/2 -translate-x-1/2'
						: 'bottom-5 right-4'
	);
</script>

<div class="absolute inset-0 z-30 flex flex-col bg-black text-white">
	<!-- Hidden file input for photo import -->
	<input
		bind:this={fileInputEl}
		type="file"
		accept="image/*"
		class="hidden"
		onchange={handleFilePick}
	/>

	<!-- Top Controls -->
	<div class="flex items-center justify-between gap-2 px-3 py-2">
		<button
			type="button"
			onclick={onClose}
			aria-label="Close camera studio"
			class="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white"
		>
			<icon class="icon" style="font-size: 20px;">close</icon>
		</button>

		<div class="min-w-0 flex-1 text-center">
			<p class="truncate text-xs font-semibold text-white">{location.location}</p>
			<p class="truncate text-[10px] text-amber-300">
				{location.movieTitle} · {location.fictionalWorld}
			</p>
		</div>

		<div class="flex items-center gap-1">
			<button
				type="button"
				onclick={cycleGhost}
				title="Toggle ghost framing guide"
				class="flex h-9 cursor-pointer items-center gap-1 rounded-full border px-2 text-[10px] font-medium {ghostIndex !==
				-1
					? 'border-amber-400 bg-amber-500/25 text-amber-200'
					: 'border-white/15 bg-white/10 text-stone-200'}"
			>
				<icon class="icon" style="font-size: 16px;">opacity</icon>
				{ghostLabel}
			</button>
			<button
				type="button"
				onclick={() => fileInputEl?.click()}
				aria-label="Import photo from gallery"
				class="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white"
			>
				<icon class="icon" style="font-size: 18px;">photo_library</icon>
			</button>
			<button
				type="button"
				onclick={flipCamera}
				aria-label="Flip front or rear camera"
				class="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white"
			>
				<icon class="icon" style="font-size: 18px;">flip_camera_ios</icon>
			</button>
		</div>
	</div>

	<!-- Viewfinder Area -->
	<div class="relative mx-2 min-h-0 flex-1 overflow-hidden rounded-2xl bg-stone-900">
		<video
			bind:this={videoEl}
			playsinline
			autoplay
			muted
			class="h-full w-full object-cover {facingMode === 'user' ? '-scale-x-100' : ''} {cameraError
				? 'hidden'
				: ''}"
			style="filter: {selectedGrade.cssFilter};"
		></video>

		{#if cameraStarting && !cameraError && !cameraReady}
			<div
				class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-center"
			>
				<icon class="icon text-4xl text-amber-400">photo_camera</icon>
				<p class="text-xs text-stone-300">Starting camera…</p>
			</div>
		{/if}

		{#if !cameraError}
			{#if selectedGrade.tintColor && selectedGrade.tintAlpha}
				<div
					class="pointer-events-none absolute inset-0"
					style="background-color: {selectedGrade.tintColor}; opacity: {selectedGrade.tintAlpha *
						0.8}; mix-blend-mode: soft-light;"
				></div>
			{/if}

			{#if ghostSrc}
				<img
					src={ghostSrc}
					alt="Framing guide"
					class="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
				/>
			{/if}

			{#if layout === 'cinema'}
				<div class="pointer-events-none absolute inset-x-0 top-0 h-[13%] bg-black"></div>
				<div class="pointer-events-none absolute inset-x-0 bottom-0 h-[13%] bg-black"></div>
			{:else if layout === 'postcard'}
				<div
					class="pointer-events-none absolute inset-0 border-[12px] border-b-[64px] border-[#f5efe6]"
				></div>
			{/if}

			<!-- Live Emblem Overlay Preview -->
			{#if selectedLogo}
				<div
					class="pointer-events-none absolute {emblemPreviewPosition} flex items-center justify-center p-1"
				>
					<img
						src={selectedLogo.emblemSrc}
						alt={selectedLogo.organization}
						class="object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)] {selectedLogo.kind ===
						'title'
							? 'max-h-12 max-w-40'
							: 'max-h-14 max-w-28'}"
					/>
				</div>
			{/if}

			{#if showLocationStamp}
				<div
					class="pointer-events-none absolute {layout === 'postcard'
						? 'bottom-3 left-5 text-stone-900'
						: (layout === 'badge' || layout === 'cinema') && corner === 'bottom-left'
							? 'right-4 bottom-5 text-right text-white'
							: 'bottom-5 left-4 text-left text-white'}"
				>
					<p
						class="text-[9px] font-bold tracking-widest uppercase {layout === 'postcard'
							? 'text-orange-800'
							: 'text-amber-400 [text-shadow:0_1px_4px_black]'}"
					>
						{selectedLogo?.stampTagline ?? `${location.fictionalWorld} · ${location.movieTitle}`}
					</p>
					<p
						class="text-xs font-bold {layout === 'postcard'
							? 'text-stone-900'
							: 'text-white [text-shadow:0_1px_4px_black]'}"
					>
						{location.location}
					</p>
					<p
						class="text-[9px] {layout === 'postcard'
							? 'text-stone-600'
							: 'text-stone-200 [text-shadow:0_1px_4px_black]'}"
					>
						{formatCoordinates(location.latitude, location.longitude)}
					</p>
				</div>
			{/if}
		{:else}
			<!-- Universal Fallback when getUserMedia unavailable/denied -->
			<div class="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
				<icon class="icon text-5xl text-amber-400">photo_camera</icon>
				<p class="text-sm text-stone-200">{cameraError}</p>
				<div class="flex w-full max-w-xs flex-col gap-2">
					<button
						type="button"
						disabled={cameraStarting}
						onclick={() => void startCamera()}
						class="cursor-pointer rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-black disabled:opacity-50"
					>
						{cameraStarting ? 'Requesting Camera…' : 'Take Photo (Retry Permission)'}
					</button>
					<button
						type="button"
						onclick={() => fileInputEl?.click()}
						class="cursor-pointer rounded-xl border border-white/25 bg-stone-800 px-4 py-2.5 text-sm font-medium text-white"
					>
						Choose Photo from Gallery
					</button>
				</div>
			</div>
		{/if}
	</div>

	<!-- Bottom Filter Strip + Shutter Button -->
	<div class="flex flex-col gap-3 bg-stone-950 px-2 pt-3 pb-5">
		<FilterCarousel
			{logoFilters}
			colorGrades={COLOR_GRADES}
			{selectedLogoId}
			{selectedGradeId}
			{layout}
			{corner}
			{showLocationStamp}
			locationId={location.id}
			locationFranchiseId={location.franchiseId}
			recommendedIds={location.filterIds ?? []}
			onSelectLogo={handleSelectLogo}
			onSelectGrade={(id) => (selectedGradeId = id)}
			onCycleLayout={() => (layout = layouts[(layouts.indexOf(layout) + 1) % layouts.length])}
			onCycleCorner={() => (corner = corners[(corners.indexOf(corner) + 1) % corners.length])}
			onToggleStamp={() => (showLocationStamp = !showLocationStamp)}
		/>

		<div class="flex items-center justify-center">
			<button
				type="button"
				disabled={!cameraReady}
				onclick={captureFrame}
				aria-label="Capture photo"
				class="flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border-4 border-white bg-white/20 p-1 transition-transform active:scale-90 disabled:opacity-35"
			>
				<span class="h-full w-full rounded-full bg-white"></span>
			</button>
		</div>
	</div>

	{#if capturedImage}
		<PhotoReview
			rawImage={capturedImage}
			mirrorHorizontal={capturedMirror}
			{location}
			{logoFilters}
			initialLogoId={selectedLogoId}
			initialGradeId={selectedGradeId}
			initialLayout={layout}
			initialCorner={corner}
			initialStamp={showLocationStamp}
			onRetake={() => (capturedImage = null)}
			{onClose}
		/>
	{/if}
</div>
