<script lang="ts">
	let {
		primarySrc,
		referenceSrc,
		primaryLabel,
		referenceLabel,
		alt,
		title,
		subtitle,
		caption
	}: {
		primarySrc: string;
		referenceSrc: string;
		primaryLabel: string;
		referenceLabel: string;
		alt: string;
		title?: string;
		subtitle?: string;
		caption?: string;
	} = $props();

	let overlayPosition = $state(50);

	function handleSlider(event: Event) {
		overlayPosition = (event.target as HTMLInputElement).valueAsNumber;
	}
</script>

<div
	class="flex h-full w-full flex-col items-center justify-center gap-4 bg-black px-3 pt-14 pb-36 select-none"
>
	{#if title || subtitle}
		<div class="w-full px-1 text-center">
			{#if title}
				<p class="font-body text-base font-semibold text-white">{title}</p>
			{/if}
			{#if subtitle}
				<p class="mt-0.5 text-xs text-amber-300/90">{subtitle}</p>
			{/if}
		</div>
	{/if}

	<div
		class="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-stone-950 shadow-2xl"
	>
		<!-- Labels -->
		<p
			class="pointer-events-none absolute top-2.5 left-2.5 z-10 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-medium tracking-wide text-white backdrop-blur-sm"
		>
			{referenceLabel}
		</p>
		<p
			class="pointer-events-none absolute top-2.5 right-2.5 z-10 rounded-full bg-amber-500/95 px-2.5 py-1 text-[11px] font-bold tracking-wide text-black backdrop-blur-sm"
		>
			{primaryLabel}
		</p>

		<!-- Primary image (film shot / right side) -->
		<img
			src={primarySrc}
			class="absolute inset-0 h-full w-full object-cover"
			alt={`${alt} — ${primaryLabel}`}
		/>

		<!-- Reference image (today / left side clipped by slider) -->
		<img
			src={referenceSrc}
			class="absolute inset-0 h-full w-full object-cover"
			style={`clip-path: inset(0 ${100 - overlayPosition}% 0 0);`}
			alt={`${alt} — ${referenceLabel}`}
		/>

		<!-- Interactive range input -->
		<input
			type="range"
			min="0"
			max="100"
			aria-label="Compare film shot and today's location"
			bind:value={overlayPosition}
			oninput={handleSlider}
			class="slider-hitbox absolute inset-0 z-10 m-0 h-full w-full cursor-ew-resize appearance-none bg-transparent
				[&::-moz-range-thumb]:h-full [&::-moz-range-thumb]:w-10
				[&::-moz-range-thumb]:border-none [&::-moz-range-thumb]:bg-transparent
				[&::-webkit-slider-thumb]:h-full [&::-webkit-slider-thumb]:w-10
				[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-transparent"
		/>

		<!-- Divider bar and handle -->
		<div
			class="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-white/90 shadow-[0_0_8px_rgba(0,0,0,0.8)]"
			style="left: {overlayPosition}%;"
		>
			<div
				class="absolute top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-black/20 bg-white/95 text-black shadow-xl"
			>
				<icon class="icon" style="font-size: 20px;">compare_arrows</icon>
			</div>
		</div>
	</div>

	{#if caption}
		<p class="w-full px-2 text-center text-xs leading-relaxed text-stone-300">{caption}</p>
	{/if}
</div>

<style>
	.slider-hitbox::-webkit-slider-runnable-track {
		width: 100%;
		height: 100%;
		background: transparent;
	}

	.slider-hitbox::-moz-range-track {
		width: 100%;
		height: 100%;
		background: transparent;
		border: 0;
	}
</style>
