<script lang="ts">
	import { onDestroy } from 'svelte';
	import { fade } from 'svelte/transition';

	let {
		x,
		y,
		text,
		delay
	}: {
		x: number;
		y: number;
		text: string;
		delay: number;
	} = $props();

	let isOpen = $state(false);
	let timeout: ReturnType<typeof setTimeout> | null = null;

	const handleOpen = () => {
		isOpen = !isOpen;
		if (timeout) clearTimeout(timeout);
		timeout = setTimeout(() => {
			isOpen = false;
		}, 3500);
	};

	onDestroy(() => {
		if (timeout) clearTimeout(timeout);
	});
</script>

<div
	in:fade={{ delay, duration: 500 }}
	class="group absolute"
	style={`left: ${Math.min(Math.max(x, 0.1), 0.9) * 100}%; top: ${Math.min(Math.max(y, 0.1), 0.9) * 100}%;`}
>
	<p
		class:opacity-100={isOpen}
		class:opacity-0={!isOpen}
		class="pointer-events-none absolute z-10 w-44 -translate-x-1/2 -translate-y-full rounded bg-black/70 px-2 py-1 text-center font-body text-xs font-medium text-white backdrop-blur-sm transition-opacity group-hover:opacity-100"
	>
		{text}
	</p>

	<button
		type="button"
		aria-label={`Show highlight: ${text}`}
		aria-expanded={isOpen}
		onclick={handleOpen}
		class="icon h-10 w-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer touch-manipulation rounded-full border border-white/40 bg-black/55 p-1 text-white backdrop-blur-sm transition-all group-hover:opacity-0"
	>
		touch_app
	</button>
</div>
