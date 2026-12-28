<script lang="ts">
	import { onDestroy } from 'svelte';
	import { fade } from 'svelte/transition';
	import type { GibraltarLandmark } from '$lib/types/location';

	let { selectedLandmark }: { selectedLandmark: GibraltarLandmark } = $props();

	let timeout: ReturnType<typeof setTimeout> | null = null;
	let showTitleSplash = $state(false);

	$effect(() => {
		void selectedLandmark.id;
		showTitleSplash = true;
		if (timeout) clearTimeout(timeout);
		timeout = setTimeout(() => {
			showTitleSplash = false;
		}, 3000);
	});

	onDestroy(() => {
		if (timeout) clearTimeout(timeout);
	});
</script>

<div
	transition:fade
	class="pointer-events-none absolute z-10 flex flex-col items-center text-stone-900 transition-all duration-700 ease-out {showTitleSplash
		? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center'
		: 'top-13 right-3 max-w-56 text-end'}"
>
	<div
		class="absolute -z-10 rounded-full transition-all {showTitleSplash
			? '-inset-12 bg-white/90 blur-2xl'
			: ''}"
	></div>
	<p class="transition-all {showTitleSplash ? 'max-w-xs' : '[text-shadow:0_0_2px_white]'}">
		<span class="font-body font-bold transition-all {showTitleSplash ? 'text-2xl' : 'text-base'}">
			{selectedLandmark.location},
		</span>
		{#if showTitleSplash}
			<br />
		{/if}
		<span
			class="my-1 font-greek transition-all {showTitleSplash
				? 'text-5xl font-bold'
				: 'text-base font-normal'}"
		>
			{selectedLandmark.year}
		</span>
	</p>
</div>
