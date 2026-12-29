<script lang="ts">
	import { onDestroy, untrack } from 'svelte';
	import { page } from '$app/state';
	import ShareModal from '$lib/components/shared/ShareModal.svelte';
	import { COLOR_GRADES, getColorGrade } from '$lib/domains/jordan/filters';
	import type {
		BadgeCorner,
		ColorGradeId,
		FilterLayout,
		LogoFilterPreset
	} from '$lib/types/camera';
	import type { JordanFilmLocation } from '$lib/types/location';
	import {
		composeDecoratedPhoto,
		type ComposedPhotoResult
	} from '$lib/utilities/composePhotoCanvas';
	import FilterCarousel from './FilterCarousel.svelte';

	let {
		rawImage,
		mirrorHorizontal,
		location,
		logoFilters,
		initialLogoId,
		initialGradeId,
		initialLayout,
		initialCorner,
		initialStamp,
		onRetake,
		onClose
	}: {
		rawImage: HTMLImageElement;
		mirrorHorizontal: boolean;
		location: JordanFilmLocation;
		logoFilters: LogoFilterPreset[];
		initialLogoId: string | null;
		initialGradeId: ColorGradeId;
		initialLayout: FilterLayout;
		initialCorner: BadgeCorner;
		initialStamp: boolean;
		onRetake: () => void;
		onClose: () => void;
	} = $props();

	let selectedLogoId = $state<string | null>(untrack(() => initialLogoId));
	let selectedGradeId = $state<ColorGradeId>(untrack(() => initialGradeId));
	let layout = $state<FilterLayout>(untrack(() => initialLayout));
	let corner = $state<BadgeCorner>(untrack(() => initialCorner));
	let showLocationStamp = $state(untrack(() => initialStamp));

	let composed = $state<ComposedPhotoResult | null>(null);
	let rendering = $state(false);
	let renderError = $state<string | null>(null);
	let shareOpen = $state(false);
	let prevUrl: string | null = null;
	let renderToken = 0;

	const selectedLogo = $derived(
		selectedLogoId ? (logoFilters.find((f) => f.id === selectedLogoId) ?? null) : null
	);
	const selectedGrade = $derived(getColorGrade(selectedGradeId));

	const layouts: FilterLayout[] = ['badge', 'cinema', 'postcard'];
	const corners: BadgeCorner[] = ['bottom-right', 'bottom-left', 'top-center'];

	const cycleLayout = () => {
		layout = layouts[(layouts.indexOf(layout) + 1) % layouts.length];
	};

	const cycleCorner = () => {
		corner = corners[(corners.indexOf(corner) + 1) % corners.length];
	};

	$effect(() => {
		const token = ++renderToken;
		const grade = selectedGrade;
		const logo = selectedLogo;
		const curLayout = layout;
		const curCorner = corner;
		const curStamp = showLocationStamp;

		rendering = true;
		renderError = null;

		void composeDecoratedPhoto({
			source: rawImage,
			sourceWidth: rawImage.naturalWidth || rawImage.width,
			sourceHeight: rawImage.naturalHeight || rawImage.height,
			mirrorHorizontal,
			grade,
			logoFilter: logo,
			layout: curLayout,
			corner: curCorner,
			showLocationStamp: curStamp,
			location
		})
			.then((res) => {
				if (token !== renderToken) {
					URL.revokeObjectURL(res.dataUrl);
					return;
				}
				if (prevUrl) URL.revokeObjectURL(prevUrl);
				prevUrl = res.dataUrl;
				composed = res;
				rendering = false;
			})
			.catch((err) => {
				if (token !== renderToken) return;
				renderError = err instanceof Error ? err.message : 'Failed to render photo';
				rendering = false;
			});
	});

	onDestroy(() => {
		if (prevUrl) URL.revokeObjectURL(prevUrl);
	});

	const downloadPhoto = () => {
		if (!composed) return;
		const a = document.createElement('a');
		a.href = composed.dataUrl;
		a.download = composed.file.name;
		document.body.appendChild(a);
		a.click();
		a.remove();
	};

	const shareUrl = $derived.by(() => {
		const url = new URL(page.url);
		url.searchParams.set('site', location.id);
		return url.toString();
	});
</script>

<div class="absolute inset-0 z-40 flex flex-col bg-black text-white">
	<!-- Top bar -->
	<div class="flex items-center justify-between px-3 py-2.5">
		<button
			type="button"
			onclick={onRetake}
			class="flex cursor-pointer items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white"
		>
			<icon class="icon" style="font-size: 16px;">arrow_back</icon>
			Retake
		</button>
		<p class="truncate px-2 text-xs font-medium text-amber-200">{location.location}</p>
		<button
			type="button"
			onclick={onClose}
			aria-label="Close camera"
			class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white"
		>
			<icon class="icon" style="font-size: 18px;">close</icon>
		</button>
	</div>

	<!-- Rendered Photo Preview -->
	<div class="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-3">
		{#if composed}
			<img
				src={composed.dataUrl}
				alt={`${location.regionLabel}, Jordan capture with selected emblem and grade`}
				class="max-h-full max-w-full rounded-xl object-contain shadow-2xl"
			/>
		{:else if renderError}
			<p class="rounded-xl bg-red-950/70 px-4 py-2 text-xs text-red-200">{renderError}</p>
		{:else}
			<div class="h-64 w-48 animate-pulse rounded-xl bg-stone-800"></div>
		{/if}

		{#if rendering && composed}
			<div
				class="absolute top-3 right-5 rounded-full bg-black/70 px-2.5 py-1 text-[10px] text-amber-200 backdrop-blur"
			>
				Updating…
			</div>
		{/if}
	</div>

	<!-- Non-destructive Filter Editor + Export Controls -->
	<div class="flex flex-col gap-3 bg-stone-950/95 px-2 pt-3 pb-5 backdrop-blur">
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
			onSelectLogo={(id) => (selectedLogoId = id)}
			onSelectGrade={(id) => (selectedGradeId = id)}
			onCycleLayout={cycleLayout}
			onCycleCorner={cycleCorner}
			onToggleStamp={() => (showLocationStamp = !showLocationStamp)}
		/>

		<div class="grid grid-cols-2 gap-2 px-1">
			<button
				type="button"
				disabled={!composed}
				onclick={downloadPhoto}
				class="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-stone-800 py-2.5 text-sm font-semibold text-white transition-all hover:bg-stone-700 disabled:opacity-40"
			>
				<icon class="icon" style="font-size: 18px;">download</icon>
				Save Photo
			</button>
			<button
				type="button"
				disabled={!composed}
				onclick={() => (shareOpen = true)}
				class="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-black transition-all hover:bg-amber-400 disabled:opacity-40"
			>
				<icon class="icon" style="font-size: 18px;">share</icon>
				Share
			</button>
		</div>
	</div>

	{#if shareOpen && composed}
		<ShareModal
			title={`${location.fictionalWorld} · ${location.location} — Time Portals`}
			subtitle={`${location.location} · ${location.movieTitle} (${location.releaseYear})`}
			shareText={`At ${location.location} in ${location.regionLabel}, Jordan — filmed as ${location.fictionalWorld} in ${location.movieTitle} (${location.releaseYear})!`}
			{shareUrl}
			customFile={composed.file}
			customPreviewUrl={composed.dataUrl}
			autoOpen={true}
			hideTrigger={true}
			onClose={() => (shareOpen = false)}
		/>
	{/if}
</div>
