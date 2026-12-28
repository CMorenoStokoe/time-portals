<script lang="ts">
	import { getEra, getEraCssFilter } from '$lib/domains/gibraltar/eras';
	import type { GibraltarLandmark } from '$lib/types/location';

	const {
		selectedLandmark,
		onOpenPortal
	}: {
		selectedLandmark: GibraltarLandmark;
		onOpenPortal: () => void;
	} = $props();

	const src = $derived(`/media/${selectedLandmark.filename}`);
	const srcOriginal = $derived(
		selectedLandmark.referenceFilename ? `/media/${selectedLandmark.referenceFilename}` : null
	);

	const eraInfo = $derived(getEra(selectedLandmark.year));
	const eraFilter = $derived(getEraCssFilter(eraInfo.historicalness));

	const loadImage = (url: string) =>
		new Promise<string>((resolve, reject) => {
			const img = new Image();
			img.src = url;
			img.onload = () => resolve(url);
			img.onerror = reject;
		});
</script>

<div class="mt-2 flex flex-col gap-2 text-start">
	<p class="pr-20 font-body font-medium tracking-wide text-white">
		{selectedLandmark.location}, {selectedLandmark.year}
	</p>

	<div class="flex flex-row items-center gap-1">
		<img
			class="h-4 w-4 rounded-xl border border-white bg-gibraltar-primary p-px"
			style="filter: {eraFilter};"
			src={eraInfo.icon}
			alt={eraInfo.era}
		/>
		<p class="text-xs text-white">{eraInfo.era} ({eraInfo.years})</p>
	</div>

	{#if selectedLandmark.hasAnimation}
		<div class="flex flex-row items-center gap-1 text-white">
			<span
				class="flex h-4 w-4 items-center justify-center rounded-full border border-white bg-gibraltar-accent text-black"
			>
				<icon class="icon" style="font-size: 12px; font-variation-settings:'FILL' 1;"
					>play_arrow</icon
				>
			</span>
			<p class="text-xs">This site is animated</p>
		</div>
	{/if}

	<div class="flex flex-row gap-2">
		<button
			type="button"
			class="relative shrink-0 cursor-pointer"
			onclick={onOpenPortal}
			aria-label={`View ${selectedLandmark.location} fullscreen`}
		>
			{#await loadImage(src)}
				<div
					class="h-40 max-h-40 min-h-40 w-40 max-w-40 min-w-40 animate-pulse rounded bg-slate-500"
				></div>
			{:then}
				<img
					class="h-40 max-h-40 min-h-40 w-40 max-w-40 min-w-40 rounded object-cover shadow-inner"
					{src}
					alt={selectedLandmark.location}
				/>
				<div class="absolute top-1 right-1 text-2xl text-white text-shadow-black text-shadow-md">
					<icon class="icon">fullscreen</icon>
				</div>
			{/await}
		</button>

		<div class="flex flex-col gap-2">
			{#if srcOriginal}
				<img
					class="h-20 max-h-20 min-h-20 w-20 max-w-20 min-w-20 rounded object-cover shadow-inner"
					src={srcOriginal}
					alt={`${selectedLandmark.location} original reference`}
				/>
			{/if}
			{#if selectedLandmark.hasAnimation}
				<button
					type="button"
					class="relative flex cursor-pointer items-center justify-center"
					onclick={onOpenPortal}
					aria-label={`Play ${selectedLandmark.location} animation`}
				>
					<img
						class="h-20 max-h-20 min-h-20 w-20 max-w-20 min-w-20 rounded object-cover shadow-inner"
						{src}
						alt={selectedLandmark.location}
					/>
					<icon
						class="icon absolute text-4xl text-white text-shadow-md"
						style="font-variation-settings:'FILL' 1;">play_arrow</icon
					>
				</button>
			{/if}
			<button
				type="button"
				onclick={onOpenPortal}
				class="flex cursor-pointer flex-row items-center justify-center gap-1 rounded bg-gibraltar-accent px-2 py-1 font-display font-bold text-black transition-transform hover:scale-105 active:scale-95"
			>
				View <icon class="icon" style="font-size: 18px;">fullscreen</icon>
			</button>
		</div>

		{#if selectedLandmark.description}
			<div class="min-w-0">
				<p class="text-xs text-stone-200">{selectedLandmark.description}</p>
			</div>
		{/if}
	</div>
</div>
