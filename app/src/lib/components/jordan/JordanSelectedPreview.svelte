<script lang="ts">
	import { getDefaultFilterForLocation } from '$lib/domains/jordan/filters';
	import { getFranchise } from '$lib/domains/jordan/franchises';
	import type { JordanFilmLocation } from '$lib/types/location';
	import { formatDistance, getExternalMapsUrl, haversineMeters } from '$lib/utilities/distance';

	const {
		location,
		userCoords,
		activeStillIndex = 0,
		coLocatedLocations = [],
		onSelectLocation,
		onSelectStill,
		onOpenPortal,
		onOpenCamera
	}: {
		location: JordanFilmLocation;
		userCoords?: { latitude: number; longitude: number };
		activeStillIndex?: number;
		coLocatedLocations?: JordanFilmLocation[];
		onSelectLocation?: (loc: JordanFilmLocation) => void;
		onSelectStill?: (index: number) => void;
		onOpenPortal: (mode: 'film' | 'today' | 'split') => void;
		onOpenCamera: () => void;
	} = $props();

	const franchise = $derived(getFranchise(location.franchiseId));
	const defaultLogo = $derived(getDefaultFilterForLocation(location));
	const stills = $derived(
		location.filmStills && location.filmStills.length > 0
			? location.filmStills
			: [
					{
						filename: location.filename,
						thumbnailFilename: location.thumbnailFilename,
						caption: location.sceneTitle,
						highlights: location.highlights
					}
				]
	);
	const activeStill = $derived(stills[activeStillIndex] ?? stills[0]);
	const filmSrc = $derived(`/media/jordan/${activeStill.filename}`);
	const todaySrc = $derived(
		location.referenceFilename ? `/media/jordan/${location.referenceFilename}` : null
	);
	const distanceLabel = $derived(
		userCoords
			? formatDistance(
					haversineMeters(
						userCoords.latitude,
						userCoords.longitude,
						location.latitude,
						location.longitude
					)
				)
			: null
	);
	const mapsUrl = $derived(
		getExternalMapsUrl(location.latitude, location.longitude, location.location)
	);
</script>

<div class="mt-2 flex flex-col gap-2.5 text-start">
	<!-- Title & exact movie metadata -->
	<div class="pr-10">
		<p class="font-body text-base font-semibold tracking-wide text-white">{location.location}</p>
		<div class="mt-1 flex flex-wrap items-center gap-1.5">
			<span
				class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-white"
				style="background-color: {franchise.accentColor};"
			>
				<span class="flex h-3.5 w-3.5 shrink-0 items-center justify-center">
					<img
						src={franchise.icon}
						alt={franchise.title}
						class={franchise.iconClass ?? 'h-full w-full object-contain'}
					/>
				</span>
				{location.movieTitle} ({location.releaseYear})
			</span>
			{#if location.format === 'tv'}
				<span
					class="rounded-full border border-sky-400/50 bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-sky-200 uppercase"
				>
					TV
				</span>
			{/if}
			<span
				class="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-200"
			>
				{location.regionLabel}
			</span>
			<span
				class="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] tracking-wider text-amber-200 uppercase"
			>
				as {location.fictionalWorld}
			</span>
			{#if location.episodeInfo}
				<span class="text-[10px] text-stone-300">{location.episodeInfo}</span>
			{/if}
		</div>
	</div>

	{#if coLocatedLocations.length > 0}
		<div class="flex flex-wrap items-center gap-1.5 text-[10px] text-stone-300">
			<span>Also filmed here:</span>
			{#each coLocatedLocations as other (other.id)}
				<button
					type="button"
					onclick={() => onSelectLocation?.(other)}
					class="cursor-pointer rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-amber-200 transition-colors hover:border-amber-400/60 hover:bg-white/20"
				>
					{other.movieTitle} ({other.releaseYear})
				</button>
			{/each}
		</div>
	{/if}

	<!-- GPS Distance & External Directions -->
	<div class="flex flex-wrap items-center gap-2 text-[11px] text-stone-300">
		{#if distanceLabel}
			<span
				class="inline-flex items-center gap-1 rounded-full bg-stone-800 px-2 py-0.5 text-amber-300"
			>
				<icon class="icon" style="font-size: 13px;">near_me</icon>
				{distanceLabel} away
			</span>
		{/if}
		{#if location.accessNotes}
			<span class="truncate text-stone-300">{location.accessNotes}</span>
		{/if}
		<a
			href={mapsUrl}
			target="_blank"
			rel="noopener noreferrer external"
			class="ml-auto inline-flex items-center gap-0.5 rounded-full border border-white/20 bg-stone-800/90 px-2 py-0.5 text-stone-100 hover:bg-stone-700"
		>
			<icon class="icon" style="font-size: 13px;">directions</icon>
			Maps
		</a>
	</div>

	<!-- Dual Film Shot vs Real-Life Today Previews -->
	<div class="grid grid-cols-2 gap-2">
		<button
			type="button"
			onclick={() => onOpenPortal('film')}
			class="group relative h-28 w-full cursor-pointer overflow-hidden rounded-lg border border-amber-400/40 bg-stone-900"
			aria-label={`View film shot of ${location.location}`}
		>
			<img
				src={filmSrc}
				alt={`${location.movieTitle} — ${activeStill.caption}`}
				class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
			/>
			<div
				class="pointer-events-none absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent"
			></div>
			<span
				class="absolute top-1.5 left-1.5 rounded bg-amber-500/95 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-black uppercase"
			>
				In the Film
			</span>
			{#if stills.length > 1}
				<span
					class="absolute top-1.5 right-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-semibold text-amber-200 backdrop-blur-xs"
				>
					{activeStillIndex + 1} / {stills.length}
				</span>
			{/if}
			<span
				class="absolute right-1.5 bottom-1.5 left-1.5 line-clamp-1 text-left text-[10px] text-white"
			>
				{activeStill.caption}
			</span>
		</button>

		{#if todaySrc}
			<button
				type="button"
				onclick={() => onOpenPortal('split')}
				class="group relative h-28 w-full cursor-pointer overflow-hidden rounded-lg border border-white/20 bg-stone-900"
				aria-label={`Compare ${location.location} today with film`}
			>
				<img
					src={todaySrc}
					alt={`${location.location} in ${location.regionLabel} today`}
					class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
				/>
				<div
					class="pointer-events-none absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent"
				></div>
				<span
					class="absolute top-1.5 left-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-white uppercase backdrop-blur-xs"
				>
					Today
				</span>
				<span
					class="absolute right-1.5 bottom-1.5 flex items-center justify-end gap-0.5 text-[10px] text-stone-100"
				>
					<icon class="icon" style="font-size: 13px;">compare</icon>
					Compare
				</span>
			</button>
		{/if}
	</div>

	{#if stills.length > 1}
		<div class="flex items-center gap-1.5 overflow-x-auto" style="scrollbar-width: none;">
			{#each stills as still, idx (still.filename)}
				{@const isCurrent = idx === activeStillIndex}
				<button
					type="button"
					onclick={() => onSelectStill?.(idx)}
					aria-label={`Select film still ${idx + 1}: ${still.caption}`}
					class="relative h-10 w-16 shrink-0 cursor-pointer overflow-hidden rounded-md border transition-all {isCurrent
						? 'border-amber-400 ring-1 ring-amber-400/70'
						: 'border-white/15 opacity-75 hover:opacity-100'}"
				>
					<img
						src={still.thumbnailFilename
							? `/media/jordan/thumbnails/${still.thumbnailFilename}`
							: `/media/jordan/${still.filename}`}
						alt={still.caption}
						class="h-full w-full object-cover"
					/>
					<span
						class="absolute bottom-0.5 left-0.5 rounded bg-black/80 px-1 text-[8px] font-bold text-white"
					>
						{idx + 1}
					</span>
				</button>
			{/each}
			<p class="min-w-0 flex-1 truncate pl-1 text-[10px] text-stone-300">
				{activeStill.caption}
			</p>
		</div>
	{/if}

	<!-- Dual CTAs: Explore Shot & Take Photo with Auto-matched Logo Filter -->
	<div class="flex flex-col gap-1.5">
		<div class="grid grid-cols-2 gap-2">
			<button
				type="button"
				onclick={() => onOpenPortal('film')}
				class="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/25 bg-stone-800 px-3 py-2 text-xs font-semibold text-white transition-all hover:bg-stone-700 active:scale-95"
			>
				<icon class="icon" style="font-size: 17px;">fullscreen</icon>
				Explore Shot
			</button>
			<button
				type="button"
				onclick={onOpenCamera}
				class="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-bold text-black transition-all hover:bg-amber-400 active:scale-95"
			>
				<icon class="icon" style="font-size: 17px;">photo_camera</icon>
				Take Photo
			</button>
		</div>
		<div class="flex items-center justify-end gap-1.5 text-[10px] text-stone-300">
			<span>Auto filter:</span>
			<span
				class="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/50 px-2 py-0.5 text-stone-100"
			>
				<img
					src={defaultLogo.emblemSrc}
					alt={defaultLogo.organization}
					class="h-3 w-auto max-w-8 object-contain"
				/>
				{defaultLogo.name}
			</span>
		</div>
	</div>

	{#if location.description}
		<p class="text-xs leading-relaxed text-stone-200">{location.description}</p>
	{/if}

	{#if location.filmingNotes}
		<div class="flex items-start gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 py-2">
			<icon class="icon mt-0.5 shrink-0 text-amber-400" style="font-size: 15px;">movie</icon>
			<p class="text-[11px] leading-relaxed text-stone-300">{location.filmingNotes}</p>
		</div>
	{/if}

	{#if location.credits && (location.credits.filmStill || location.credits.todayPhoto)}
		<div class="flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-stone-400">
			{#if location.credits.filmStill}
				<span>Film: {location.credits.filmStill}</span>
			{/if}
			{#if location.credits.todayPhoto}
				<span>Today: {location.credits.todayPhoto}</span>
			{/if}
		</div>
	{/if}
</div>
