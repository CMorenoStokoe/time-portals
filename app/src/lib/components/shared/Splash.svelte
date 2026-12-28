<script lang="ts">
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';

	let {
		logoSrc,
		effect = 'colorize',
		title,
		subtitle,
		alt = 'Logo'
	}: {
		logoSrc: string;
		effect?: 'colorize' | 'fade';
		title?: string;
		subtitle?: string;
		alt?: string;
	} = $props();

	let active = $state(false);
	onMount(() => {
		const timeout = setTimeout(() => {
			active = true;
		}, 250);
		return () => clearTimeout(timeout);
	});
</script>

<div
	transition:fade
	class="absolute inset-0 z-50 flex h-full w-full flex-col items-center justify-center gap-4 bg-black px-8 text-center"
>
	{#if effect === 'fade'}
		<div
			class="pointer-events-none absolute h-48 w-48 rounded-full bg-amber-600/20 blur-3xl transition-opacity duration-1000 {active
				? 'opacity-100'
				: 'opacity-0'}"
		></div>
	{/if}
	<img
		src={logoSrc}
		class="relative h-32 w-auto max-w-full transition-all duration-1000 {effect === 'colorize'
			? active
				? 'grayscale-0'
				: 'grayscale-100'
			: active
				? 'scale-100 opacity-100'
				: 'scale-95 opacity-0'}"
		{alt}
	/>
	{#if title}
		<div
			class="relative transition-all delay-150 duration-700 {active
				? 'translate-y-0 opacity-100'
				: 'translate-y-2 opacity-0'}"
		>
			<p class="font-space-title text-xl font-bold text-amber-400">{title}</p>
			{#if subtitle}
				<p class="mt-1 text-xs tracking-[0.22em] text-stone-300 uppercase">{subtitle}</p>
			{/if}
		</div>
	{/if}
</div>
