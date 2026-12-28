<script lang="ts">
	import type { CategoryItem } from '$lib/types/domain';

	let {
		categories,
		selectedId,
		allLabel,
		allSublabel,
		onSelect
	}: {
		categories: CategoryItem[];
		selectedId?: string;
		allLabel: string;
		allSublabel: string;
		onSelect: (id?: string) => void;
	} = $props();

	const scrollIntoView = (e: MouseEvent) => {
		(e.currentTarget as HTMLElement).scrollIntoView({
			behavior: 'smooth',
			inline: 'center',
			block: 'nearest'
		});
	};

	const handleClick = (e: MouseEvent, id?: string) => {
		onSelect(id);
		scrollIntoView(e);
	};
</script>

<div class="box-border w-full max-w-full overflow-x-auto" style="scrollbar-width:none;">
	<div class="relative flex flex-row items-start justify-start gap-1">
		<button
			type="button"
			onclick={(e) => handleClick(e)}
			class="cursor-pointer rounded-full border border-white/25 px-3 pt-2 pb-1.5 transition-all {!selectedId
				? 'bg-slate-600 text-white'
				: 'bg-slate-900/60 text-stone-100 backdrop-blur'}"
		>
			<p class="text-xs leading-2 text-nowrap">
				{allLabel}<br /><span class="text-[8px]">{allSublabel}</span>
			</p>
		</button>
		{#each categories as cat (cat.id)}
			{@const isSelected = cat.id === selectedId}
			<button
				type="button"
				onclick={(e) => handleClick(e, cat.id)}
				class="relative flex cursor-pointer flex-row items-center gap-1 rounded-full border border-white/25 px-2 py-1 text-start transition-all {isSelected
					? 'text-white shadow-md'
					: 'text-white/95 backdrop-blur'}"
				style="background-color: {isSelected
					? cat.accentColor
					: `${cat.accentColor}4D`}; {cat.cssFilter ? `filter: ${cat.cssFilter};` : ''}"
			>
				<div
					class="flex h-5 min-h-5 w-5 min-w-5 flex-col items-center justify-center overflow-hidden rounded-full border border-white/80 p-0.5"
					style="background-color: {cat.accentColor};"
				>
					<img
						src={cat.icon}
						class={cat.iconClass ?? 'h-full w-full object-contain'}
						alt={cat.label}
					/>
				</div>
				<p class="pt-0.5 text-xs leading-2.5 text-nowrap">
					{cat.label}<br /><span class="text-[8px] opacity-90">{cat.sublabel}</span>
				</p>
			</button>
		{/each}
	</div>
</div>
