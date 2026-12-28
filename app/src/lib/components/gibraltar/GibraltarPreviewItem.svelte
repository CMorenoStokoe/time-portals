<script lang="ts">
	import { fade } from 'svelte/transition';
	import type { GibraltarLandmark } from '$lib/types/location';

	const {
		landmark,
		isSponsored = false
	}: {
		landmark: GibraltarLandmark;
		isSponsored?: boolean;
	} = $props();

	const src = $derived(
		landmark.thumbnailFilename
			? `/media/thumbnails/${landmark.thumbnailFilename}`
			: `/media/${landmark.filename}`
	);

	const loadImage = () =>
		new Promise<string>((resolve, reject) => {
			const img = new Image();
			img.src = src;
			img.onload = () => resolve(src);
			img.onerror = reject;
		});
</script>

<div class="relative flex cursor-pointer flex-col" transition:fade>
	{#await loadImage()}
		<div
			class="h-20 max-h-20 min-h-20 w-16 max-w-16 min-w-16 animate-pulse rounded bg-slate-500 object-cover"
		></div>
	{:then}
		<img
			class="h-20 max-h-20 min-h-20 w-16 max-w-16 min-w-16 rounded object-cover shadow-inner {isSponsored
				? 'border border-gibraltar-accent/75'
				: ''}"
			{src}
			alt={landmark.location}
		/>
	{/await}
	<div
		class="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 rounded bg-linear-to-t from-black/90 via-black/60 to-transparent"
	></div>
	<p class="absolute top-1 right-1 font-greek text-xs text-white text-shadow-black text-shadow-lg">
		{landmark.year}
	</p>
	<p
		class="absolute inset-x-1 bottom-1 line-clamp-2 text-xs leading-tight text-white text-shadow-black text-shadow-lg"
	>
		{landmark.location}
	</p>
</div>
