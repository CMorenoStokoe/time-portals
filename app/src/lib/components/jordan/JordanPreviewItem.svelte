<script lang="ts">
	import { fade } from 'svelte/transition';
	import { getFranchise } from '$lib/domains/jordan/franchises';
	import type { JordanFilmLocation } from '$lib/types/location';

	const { location }: { location: JordanFilmLocation } = $props();

	const franchise = $derived(getFranchise(location.franchiseId));
	const src = $derived(
		location.thumbnailFilename
			? `/media/jordan/thumbnails/${location.thumbnailFilename}`
			: `/media/jordan/${location.filename}`
	);

	const loadImage = () =>
		new Promise<string>((resolve, reject) => {
			const img = new Image();
			img.src = src;
			img.onload = () => resolve(src);
			img.onerror = reject;
		});
</script>

<div
	class="relative flex h-20 w-28 shrink-0 cursor-pointer flex-col overflow-hidden rounded"
	transition:fade
>
	{#await loadImage()}
		<div class="h-full w-full animate-pulse rounded bg-stone-700"></div>
	{:then}
		<img
			class="h-full w-full rounded object-cover shadow-inner {location.sponsored
				? 'border border-amber-400/80'
				: ''}"
			{src}
			alt={`${location.location} — ${location.movieTitle}`}
		/>
	{/await}
	<div
		class="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 rounded-b bg-linear-to-t from-black/95 via-black/55 to-transparent"
	></div>
	{#if location.region === 'greater-jordan'}
		<div
			class="absolute top-1 left-1 rounded-full bg-emerald-950/85 px-1.5 py-0.5 text-[8px] font-semibold text-emerald-200 backdrop-blur-xs"
		>
			{location.regionLabel}
		</div>
	{/if}
	<div
		class="absolute top-1 right-1 flex items-center gap-1 rounded-full bg-black/70 px-1.5 py-0.5 text-[9px] font-semibold text-white backdrop-blur-xs"
	>
		<span class="h-1.5 w-1.5 rounded-full" style="background-color: {franchise.accentColor};"
		></span>
		{location.format === 'tv' ? `TV · ${location.releaseYear}` : location.releaseYear}
	</div>
	<p
		class="absolute inset-x-1.5 bottom-1 line-clamp-1 text-left text-[10px] font-medium text-white text-shadow-black text-shadow-md"
	>
		{location.location}
	</p>
</div>
