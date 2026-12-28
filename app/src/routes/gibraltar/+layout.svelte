<script lang="ts">
	import { onMount } from 'svelte';
	import Splash from '$lib/components/shared/Splash.svelte';
	import { gibraltarConfig } from '$lib/domains/gibraltar/config';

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
	<title>Gibraltar — Time Portals</title>
</svelte:head>

<div class="relative h-full w-full" data-domain="gibraltar">
	{@render children()}

	{#if showSplash}
		<Splash logoSrc={gibraltarConfig.logoSplash} effect="colorize" alt="Gibraltar Time Portals" />
	{/if}
</div>
