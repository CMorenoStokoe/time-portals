<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import { dev } from '$app/environment';
	import { injectAnalytics } from '@vercel/analytics/sveltekit';
	import { injectSpeedInsights } from '@vercel/speed-insights/sveltekit';
	import { onMount } from 'svelte';

	let { children } = $props();

	injectSpeedInsights();
	injectAnalytics({ mode: dev ? 'development' : 'production' });

	onMount(() => {
		void import('mapbox-gl').then(({ default: mapboxgl }) => {
			mapboxgl.prewarm();
		});
	});
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>

<!-- Outer centered wrapper -->
<div class="flex h-dvh w-full justify-center overflow-hidden bg-stone-950 font-body">
	<!-- Mobile frame -->
	<div
		class="relative h-dvh w-full max-w-md overflow-hidden bg-black shadow-2xl sm:border-x sm:border-stone-800"
	>
		{@render children()}
	</div>
</div>
