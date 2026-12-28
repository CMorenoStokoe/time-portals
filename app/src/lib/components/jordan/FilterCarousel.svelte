<script lang="ts">
	import { untrack } from 'svelte';
	import { LOGO_FILTER_GROUPS } from '$lib/domains/jordan/filters';
	import type {
		BadgeCorner,
		ColorGradeId,
		ColorGradePreset,
		FilterLayout,
		LogoFilterGroupId,
		LogoFilterPreset
	} from '$lib/types/camera';
	import type { FranchiseId } from '$lib/types/location';

	let {
		logoFilters,
		colorGrades,
		selectedLogoId,
		selectedGradeId,
		layout,
		corner,
		showLocationStamp,
		locationId,
		locationFranchiseId,
		recommendedIds = [],
		onSelectLogo,
		onSelectGrade,
		onCycleLayout,
		onCycleCorner,
		onToggleStamp
	}: {
		logoFilters: LogoFilterPreset[];
		colorGrades: ColorGradePreset[];
		selectedLogoId: string | null;
		selectedGradeId: ColorGradeId;
		layout: FilterLayout;
		corner: BadgeCorner;
		showLocationStamp: boolean;
		locationId?: string;
		locationFranchiseId?: FranchiseId;
		recommendedIds?: string[];
		onSelectLogo: (id: string | null) => void;
		onSelectGrade: (id: ColorGradeId) => void;
		onCycleLayout: () => void;
		onCycleCorner: () => void;
		onToggleStamp: () => void;
	} = $props();

	const resolveDefaultGroup = (
		franchiseId?: FranchiseId,
		logoId?: string | null
	): LogoFilterGroupId => {
		if (logoId) {
			const matched = logoFilters.find((f) => f.id === logoId);
			if (matched?.franchiseId && matched.franchiseId !== franchiseId) {
				return matched.franchiseId;
			}
		}
		return franchiseId ?? 'all';
	};

	let activeGroup = $state<LogoFilterGroupId>(
		untrack(() => resolveDefaultGroup(locationFranchiseId, selectedLogoId))
	);
	let lastLocationId = $state<string | undefined>(untrack(() => locationId));
	let tabsEl = $state<HTMLDivElement | null>(null);
	let stripEl = $state<HTMLDivElement | null>(null);

	$effect(() => {
		if (locationId !== lastLocationId) {
			lastLocationId = locationId;
			activeGroup = resolveDefaultGroup(locationFranchiseId, selectedLogoId);
		}
	});

	$effect(() => {
		const group = activeGroup;
		if (!tabsEl) return;
		tabsEl
			.querySelector<HTMLElement>(`[data-group-id="${group}"]`)
			?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
	});

	const visibleFilters = $derived.by(() => {
		if (activeGroup === 'all') return logoFilters;
		if (activeGroup === 'site') {
			return logoFilters.filter(
				(f) =>
					(locationFranchiseId && f.franchiseId === locationFranchiseId) ||
					f.franchiseId === 'jordan' ||
					recommendedIds.includes(f.id)
			);
		}
		return logoFilters.filter(
			(f) =>
				f.franchiseId === activeGroup ||
				(activeGroup === locationFranchiseId && recommendedIds.includes(f.id))
		);
	});

	$effect(() => {
		const id = selectedLogoId;
		void activeGroup;
		if (!id || !stripEl) return;
		const btn = stripEl.querySelector<HTMLElement>(`[data-logo-id="${id}"]`);
		btn?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
	});

	const layoutLabels: Record<FilterLayout, string> = {
		badge: 'Badge',
		cinema: '2.39:1',
		postcard: 'Card'
	};

	const cornerLabels: Record<BadgeCorner, string> = {
		'bottom-right': 'BR',
		'bottom-left': 'BL',
		'top-center': 'Top'
	};
</script>

<div class="flex flex-col gap-2">
	<!-- Row 0: Franchise / Group Filter Tabs -->
	<div
		bind:this={tabsEl}
		class="flex flex-row items-center gap-1 overflow-x-auto px-1"
		style="scrollbar-width: none;"
	>
		{#each LOGO_FILTER_GROUPS as group (group.id)}
			{@const isSelected = activeGroup === group.id}
			{@const count =
				group.id === 'all'
					? logoFilters.length
					: group.id === 'site'
						? logoFilters.filter(
								(f) =>
									(locationFranchiseId && f.franchiseId === locationFranchiseId) ||
									f.franchiseId === 'jordan' ||
									recommendedIds.includes(f.id)
							).length
						: logoFilters.filter((f) => f.franchiseId === group.id).length}
			{#if group.id !== 'site' || locationFranchiseId}
				<button
					type="button"
					data-group-id={group.id}
					onclick={() => (activeGroup = group.id)}
					class="shrink-0 cursor-pointer rounded-full border px-2.5 py-0.5 text-[10px] font-medium whitespace-nowrap transition-all {isSelected
						? 'border-amber-400/80 bg-amber-500/25 text-amber-200'
						: 'border-white/10 bg-white/5 text-stone-400 hover:text-stone-200'}"
				>
					{group.label}
					{#if group.id === 'all'}
						<span class="opacity-75">({count})</span>
					{/if}
				</button>
			{/if}
		{/each}
	</div>

	<!-- Row 1: Real Official Movie Wordmarks & In-Universe Organization Emblems -->
	<div
		bind:this={stripEl}
		class="flex flex-row items-center gap-1.5 overflow-x-auto px-1"
		style="scrollbar-width: none;"
	>
		<button
			type="button"
			onclick={() => onSelectLogo(null)}
			class="flex shrink-0 cursor-pointer flex-col items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[10px] transition-all {!selectedLogoId
				? 'border-amber-400 bg-amber-500/20 text-amber-200'
				: 'border-white/15 bg-white/5 text-stone-300'}"
		>
			<div class="flex h-7 w-7 items-center justify-center rounded-full bg-white/10">
				<icon class="icon" style="font-size: 16px;">block</icon>
			</div>
			<span class="whitespace-nowrap">None</span>
		</button>

		{#each visibleFilters as filter (filter.id)}
			{@const isActive = selectedLogoId === filter.id}
			{@const isRecommended = recommendedIds.includes(filter.id)}
			<button
				type="button"
				data-logo-id={filter.id}
				onclick={() => onSelectLogo(filter.id)}
				class="relative flex shrink-0 cursor-pointer flex-col items-center gap-1 rounded-xl border px-2 py-1.5 text-[10px] transition-all {isActive
					? 'border-amber-400 bg-amber-500/25 text-white shadow-sm'
					: isRecommended
						? 'border-amber-400/35 bg-white/8 text-stone-200'
						: 'border-white/15 bg-white/5 text-stone-300'}"
				title={`${filter.organization} — ${filter.subtitle}`}
			>
				{#if isRecommended && !isActive}
					<span
						class="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-amber-400/90"
						aria-hidden="true"
					></span>
				{/if}
				<div
					class="flex h-7 items-center justify-center overflow-hidden rounded-md bg-white/5 p-0.5 {filter.kind ===
					'title'
						? 'w-16'
						: 'w-10'}"
				>
					<img
						src={filter.emblemSrc}
						alt={filter.organization}
						class="h-full w-full object-contain"
					/>
				</div>
				<span class="max-w-20 truncate whitespace-nowrap">{filter.name}</span>
			</button>
		{/each}
	</div>

	<!-- Row 2: Color Grades + Frame/Position/Stamp Toggles -->
	<div class="flex flex-row items-center justify-between gap-2 px-1">
		<div class="flex flex-row items-center gap-1 overflow-x-auto" style="scrollbar-width: none;">
			{#each colorGrades as grade (grade.id)}
				<button
					type="button"
					onclick={() => onSelectGrade(grade.id)}
					class="shrink-0 cursor-pointer rounded-full border px-2.5 py-1 text-[10px] font-medium whitespace-nowrap transition-all {selectedGradeId ===
					grade.id
						? 'border-amber-400 bg-amber-500 text-black'
						: 'border-white/20 bg-white/10 text-stone-200'}"
				>
					{grade.name}
				</button>
			{/each}
		</div>

		<div class="flex shrink-0 items-center gap-1">
			<button
				type="button"
				onclick={onCycleLayout}
				class="cursor-pointer rounded-full border border-white/20 bg-white/10 px-2 py-1 text-[10px] font-medium text-white"
				title="Cycle photo frame layout"
			>
				{layoutLabels[layout]}
			</button>
			<button
				type="button"
				disabled={layout === 'postcard'}
				onclick={onCycleCorner}
				class="cursor-pointer rounded-full border border-white/20 bg-white/10 px-2 py-1 text-[10px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-35"
				title="Move emblem position"
			>
				{cornerLabels[corner]}
			</button>
			<button
				type="button"
				onclick={onToggleStamp}
				class="cursor-pointer rounded-full border px-2 py-1 text-[10px] font-medium {showLocationStamp
					? 'border-amber-400 bg-amber-500/25 text-amber-200'
					: 'border-white/20 bg-white/10 text-stone-300'}"
				title="Toggle location & GPS stamp"
			>
				GPS
			</button>
		</div>
	</div>
</div>
