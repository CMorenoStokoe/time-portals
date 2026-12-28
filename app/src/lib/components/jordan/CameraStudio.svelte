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
	let captureInputEl = $state<HTMLInputElement | null>(null);

	let facingMode = $state<'environment' | 'user'>('environment');
	let stream = $state<MediaStream | null>(null);
	let cameraReady = $state(false);
	let cameraError = $state<string | null>(null);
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
		cameraReady = false;
	};

	const startCamera = async () => {
		stopStream();
		cameraError = null;
		if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
			cameraError = 'Live camera unavailable in this browser. Use device camera or import a photo.';
			return;
		}
		try {
			const mediaStream = await navigator.mediaDevices.getUserMedia({
				video: {
					facingMode: { ideal: facingMode },
					width: { ideal: 1920 },
					height: { ideal: 1080 }
				},
				audio: false
			});
			stream = mediaStream;
			if (videoEl) {
				videoEl.srcObject = mediaStream;
				await videoEl.play();
			}
			cameraReady = true;
		} catch {
			cameraError = 'Camera access was denied or unavailable. Take or import a photo instead.';
		}
	};

	$effect(() => {
		if (videoEl && stream) {
			videoEl.srcObject = stream;
		}
	});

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

	onDestroy(stopStream);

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
	<!-- Hidden file inputs for universal fallback & photo import -->
	<input
		bind:this={fileInputEl}
		type="file"
		accept="image/*"
		class="hidden"
		onchange={handleFilePick}
	/>
	<input
		bind:this={captureInputEl}
		type="file"
		accept="image/*"
		capture="environment"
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
		{#if !cameraError}
			<video
				bind:this={videoEl}
				playsinline
				autoplay
				muted
				class="h-full w-full object-cover {facingMode === 'user' ? '-scale-x-100' : ''}"
				style="filter: {selectedGrade.cssFilter};"
			></video>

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
						onclick={() => captureInputEl?.click()}
						class="cursor-pointer rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-black"
					>
						Take Photo with Device Camera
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
