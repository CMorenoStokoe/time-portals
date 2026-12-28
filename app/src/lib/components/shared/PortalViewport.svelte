<script lang="ts">
	import type { Snippet } from 'svelte';
	import { onDestroy, onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import type { HighlightPoint } from '$lib/types/location';
	import {
		requestGyroPermission,
		stopGyroScroll,
		useGyroScroll
	} from '$lib/utilities/useGyroScroll';
	import Highlight from './Highlight.svelte';

	const {
		mediaSrc,
		mediaType = 'image',
		alt,
		highlights = [],
		onBack,
		enableGyroToggle = false,
		titleOverlay,
		bottomControls,
		watermark
	}: {
		mediaSrc: string;
		mediaType?: 'image' | 'video';
		alt: string;
		highlights?: HighlightPoint[];
		onBack: () => void;
		enableGyroToggle?: boolean;
		titleOverlay?: Snippet;
		bottomControls?: Snippet;
		watermark?: Snippet;
	} = $props();

	let viewport = $state<HTMLDivElement>();
	let gyroEnabled = $state(false);

	const centerViewport = () => {
		requestAnimationFrame(() => {
			if (!viewport) return;
			viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
			viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2;
		});
	};

	const handleOrientation = (event: DeviceOrientationEvent) => {
		if (!gyroEnabled || !viewport) return;
		useGyroScroll(event, viewport);
	};

	const toggleGyro = async () => {
		if (gyroEnabled) {
			gyroEnabled = false;
			window.removeEventListener('deviceorientation', handleOrientation);
			stopGyroScroll();
			return;
		}
		const granted = await requestGyroPermission();
		if (granted) {
			gyroEnabled = true;
			window.addEventListener('deviceorientation', handleOrientation);
		}
	};

	onMount(centerViewport);
	onDestroy(() => {
		if (typeof window !== 'undefined') {
			window.removeEventListener('deviceorientation', handleOrientation);
		}
		stopGyroScroll();
	});
</script>

<div class="absolute inset-0 z-0 overflow-hidden bg-black bg-domain-surface">
	<!-- Back button -->
	<button
		type="button"
		aria-label="Back to map"
		class="absolute top-2 left-2 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/65 text-2xl text-stone-100 backdrop-blur-sm transition-transform hover:scale-105 active:scale-95"
		onclick={onBack}
	>
		<icon class="icon">arrow_back</icon>
	</button>

	{#if enableGyroToggle}
		<button
			type="button"
			aria-label={gyroEnabled ? 'Disable motion pan' : 'Enable motion pan'}
			class="absolute top-2 right-2 z-20 flex h-9 items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium backdrop-blur-sm transition-all {gyroEnabled
				? 'border-amber-400 bg-amber-500/90 text-black'
				: 'border-white/25 bg-black/60 text-stone-100'}"
			onclick={toggleGyro}
		>
			<icon class="icon" style="font-size: 16px;">screen_rotation</icon>
			{gyroEnabled ? 'Motion On' : 'Motion Pan'}
		</button>
	{/if}

	<div bind:this={viewport} class="h-full w-full overflow-auto" style="scrollbar-width: thin;">
		<div
			class="relative mx-auto h-dvh w-max"
			style="scrollbar-width: thin; scrollbar-color: rgba(0, 0, 0, 0.3) transparent;"
		>
			{#key mediaSrc}
				{#if mediaType === 'video'}
					<video
						in:fade
						class="block h-dvh w-auto max-w-none"
						preload="metadata"
						autoplay
						muted
						loop
						playsinline
						src={mediaSrc}
						onloadedmetadata={centerViewport}
					></video>
					{#if watermark}
						{@render watermark()}
					{/if}
				{:else}
					<img
						in:fade
						class="block h-dvh w-auto max-w-none"
						src={mediaSrc}
						{alt}
						onload={centerViewport}
					/>
				{/if}
			{/key}

			{#each highlights as highlight, i (i)}
				<Highlight x={highlight.x} y={highlight.y} text={highlight.text} delay={1600 + i * 350} />
			{/each}
		</div>
	</div>

	{#if bottomControls}
		{@render bottomControls()}
	{/if}

	{#if titleOverlay}
		{@render titleOverlay()}
	{/if}
</div>
