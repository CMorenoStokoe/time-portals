<script lang="ts">
	import type { FilmStill } from '$lib/types/location';

	let {
		mode,
		hasReference,
		stills = [],
		activeStillIndex = 0,
		onSelectStill,
		onChangeMode,
		onTakePhoto
	}: {
		mode: 'film' | 'today' | 'split';
		hasReference: boolean;
		stills?: FilmStill[];
		activeStillIndex?: number;
		onSelectStill?: (index: number) => void;
		onChangeMode: (next: 'film' | 'today' | 'split') => void;
		onTakePhoto: () => void;
	} = $props();

	const activeStill = $derived(stills[activeStillIndex] ?? stills[0]);
</script>

<div class="absolute right-3 bottom-5 left-3 z-20 flex flex-col gap-2">
	{#if mode !== 'today' && stills.length > 1}
		<div
			class="flex items-center gap-2 rounded-2xl border border-white/15 bg-black/75 px-2 py-1.5 backdrop-blur-md"
		>
			<div class="flex shrink-0 items-center gap-1.5">
				{#each stills as still, idx (still.filename)}
					{@const isActive = idx === activeStillIndex}
					<button
						type="button"
						onclick={() => onSelectStill?.(idx)}
						aria-label={`View film still ${idx + 1}: ${still.caption}`}
						class="relative h-8 w-12 shrink-0 cursor-pointer overflow-hidden rounded-md border transition-all {isActive
							? 'border-amber-400 ring-1 ring-amber-400/80'
							: 'border-white/20 opacity-70 hover:opacity-100'}"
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
			</div>
			{#if activeStill}
				<p class="min-w-0 flex-1 truncate text-[10px] text-stone-200">
					<span class="font-semibold text-amber-300">{activeStillIndex + 1}/{stills.length}</span>
					· {activeStill.caption}
				</p>
			{/if}
		</div>
	{/if}

	<div
		class="flex items-center justify-between gap-2 rounded-2xl border border-white/15 bg-black/75 p-1.5 backdrop-blur-md"
	>
		<div class="flex flex-1 items-center gap-1 rounded-xl bg-white/5 p-0.5">
			<button
				type="button"
				onclick={() => onChangeMode('film')}
				class="flex-1 cursor-pointer rounded-lg px-2 py-1.5 text-xs font-semibold whitespace-nowrap transition-all {mode ===
				'film'
					? 'bg-amber-500 text-black'
					: 'text-stone-200 hover:bg-white/10'}"
			>
				Film Shot
			</button>
			{#if hasReference}
				<button
					type="button"
					onclick={() => onChangeMode('today')}
					class="flex-1 cursor-pointer rounded-lg px-2 py-1.5 text-xs font-semibold whitespace-nowrap transition-all {mode ===
					'today'
						? 'bg-amber-500 text-black'
						: 'text-stone-200 hover:bg-white/10'}"
				>
					Today
				</button>
				<button
					type="button"
					onclick={() => onChangeMode('split')}
					class="flex-1 cursor-pointer rounded-lg px-2 py-1.5 text-xs font-semibold whitespace-nowrap transition-all {mode ===
					'split'
						? 'bg-amber-500 text-black'
						: 'text-stone-200 hover:bg-white/10'}"
				>
					Split
				</button>
			{/if}
		</div>

		<button
			type="button"
			onclick={onTakePhoto}
			class="flex shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-black transition-transform hover:scale-105 active:scale-95"
			aria-label="Take photo with movie emblem filter"
		>
			<icon class="icon" style="font-size: 16px;">photo_camera</icon>
			Photo
		</button>
	</div>
</div>
