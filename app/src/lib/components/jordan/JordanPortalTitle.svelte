<script lang="ts">
	import { onDestroy } from 'svelte';
	import { fade } from 'svelte/transition';
	import { getFranchise } from '$lib/domains/jordan/franchises';
	import type { JordanFilmLocation } from '$lib/types/location';

	let {
		location,
		activeCaption
	}: {
		location: JordanFilmLocation;
		activeCaption?: string;
	} = $props();

	const franchise = $derived(getFranchise(location.franchiseId));
	let timeout: ReturnType<typeof setTimeout> | null = null;
	let showSplash = $state(false);

	$effect(() => {
		void location.id;
		showSplash = true;
		if (timeout) clearTimeout(timeout);
		timeout = setTimeout(() => {
			showSplash = false;
		}, 2800);
	});

	onDestroy(() => {
		if (timeout) clearTimeout(timeout);
	});
</script>

<div
	transition:fade
	class="pointer-events-none absolute z-10 flex flex-col transition-all duration-700 ease-out {showSplash
		? 'top-1/2 left-1/2 max-w-xs -translate-x-1/2 -translate-y-1/2 items-center rounded-2xl border border-white/15 bg-black/75 px-6 py-4 text-center backdrop-blur-md'
		: 'top-13 right-3 max-w-56 items-end text-right'}"
>
	<p
		class="font-space-title font-bold transition-all {showSplash ? 'text-xs' : 'text-[9px]'}"
		style="color: {franchise.accentColor};"
	>
		{location.fictionalWorld}
	</p>
	<p
		class="font-body font-semibold text-white transition-all {showSplash
			? 'mt-1 text-xl'
			: 'text-xs [text-shadow:0_1px_4px_black]'}"
	>
		{location.location}
	</p>
	{#if showSplash}
		<p class="mt-1 text-xs text-stone-300">
			{location.movieTitle} ({location.releaseYear})
		</p>
		<p class="mt-0.5 text-[11px] text-amber-200/85">{activeCaption ?? location.sceneTitle}</p>
	{/if}
</div>
