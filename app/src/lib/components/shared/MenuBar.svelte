<script lang="ts" generics="T extends BaseLocation">
	import type { Snippet } from 'svelte';
	import type { CategoryItem } from '$lib/types/domain';
	import type { BaseLocation } from '$lib/types/location';
	import SwipeMenu from './SwipeMenu.svelte';

	const {
		selectedItem,
		items,
		category,
		showMenu,
		handleShowMenu,
		selectedPreview,
		previewItem,
		shareActions
	}: {
		selectedItem?: T;
		items: T[];
		category?: CategoryItem;
		showMenu: { state: boolean; ref: number };
		handleShowMenu: (value: boolean) => void;
		selectedPreview?: Snippet<[T]>;
		previewItem: Snippet<[T]>;
		shareActions?: Snippet<[T]>;
	} = $props();
</script>

<SwipeMenu {showMenu} {handleShowMenu}>
	{#if selectedItem && shareActions}
		<nav class="absolute top-8 right-9 flex flex-row gap-2">
			{@render shareActions(selectedItem)}
		</nav>
	{/if}

	{#if selectedItem && selectedPreview}
		{@render selectedPreview(selectedItem)}
	{/if}

	<div class="text-white">
		<p class="font-medium tracking-wide">{category?.label ?? 'Featured'}</p>
		{#if category}
			<p class="mt-0.5 text-xs text-stone-300">{category.description}</p>
		{/if}
	</div>

	<div class="flex max-w-full flex-wrap gap-2">
		{#each items as item (item.id)}
			{@render previewItem(item)}
		{/each}
	</div>
</SwipeMenu>
