<script lang="ts">
	import { onMount } from 'svelte';
	import Splash from '$lib/components/shared/Splash.svelte';

	let { children } = $props();
	let showSplash = $state(true);

	onMount(() => {
		const timeout = setTimeout(() => {
			showSplash = false;
		}, 1800);
		return () => clearTimeout(timeout);
	});
</script>

<svelte:head>
	<title>Jordan (Wadi Rum) — Space Film Portals</title>
</svelte:head>

<div class="relative h-full w-full" data-domain="jordan">
	{@render children()}

	{#if showSplash}
		<Splash
			logoSrc="/svg/logo.svg"
			effect="fade"
			title="WADI RUM · JORDAN"
			subtitle="Space Film Portals"
			alt="Wadi Rum Space Film Portals"
		/>
	{/if}
</div>
