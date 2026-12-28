<script lang="ts">
	import { onMount } from 'svelte';
	import { replaceState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import GibraltarMistyTitle from '$lib/components/gibraltar/GibraltarMistyTitle.svelte';
	import GibraltarPreviewItem from '$lib/components/gibraltar/GibraltarPreviewItem.svelte';
	import GibraltarSelectedPreview from '$lib/components/gibraltar/GibraltarSelectedPreview.svelte';
	import DomainMap from '$lib/components/shared/DomainMap.svelte';
	import PortalViewport from '$lib/components/shared/PortalViewport.svelte';
	import ShareModal from '$lib/components/shared/ShareModal.svelte';
	import { gibraltarConfig } from '$lib/domains/gibraltar/config';
	import { getGibraltarCategories, toGibraltarCategory } from '$lib/domains/gibraltar/eras';
	import { gibraltarManifest } from '$lib/domains/gibraltar/loadManifest';
	import type { GibraltarLandmark } from '$lib/types/location';

	const categories = getGibraltarCategories();

	let selectedLandmark = $state<GibraltarLandmark | undefined>(undefined);
	let view = $state<'map' | 'portal'>('map');
	let showOriginalImage = $state(false);
	let showMenu = $state({ state: false, ref: 1 });
	let hydrated = $state(false);

	const handleShowMenu = (value: boolean) => {
		showMenu = { state: value, ref: showMenu.ref + 1 };
	};

	const syncSiteUrl = (item?: GibraltarLandmark) => {
		if (!hydrated) return;
		const url = new URL(page.url);
		if (item) {
			url.searchParams.set('site', item.id);
		} else {
			url.searchParams.delete('site');
		}
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		replaceState(`${resolve('/gibraltar')}${url.search}`, page.state);
	};

	const handleSelectLandmark = (item?: GibraltarLandmark) => {
		selectedLandmark = item;
		showOriginalImage = false;
		syncSiteUrl(item);
	};

	const openPortal = () => {
		if (!selectedLandmark) return;
		showOriginalImage = false;
		view = 'portal';
	};

	const shareUrlFor = (item: GibraltarLandmark) => {
		const url = new URL(page.url);
		url.searchParams.set('site', item.id);
		return url.toString();
	};

	onMount(() => {
		const siteId = page.url.searchParams.get('site');
		if (siteId) {
			const match = gibraltarManifest.find((item) => item.id === siteId);
			if (match) {
				selectedLandmark = match;
				showMenu = { state: true, ref: showMenu.ref + 1 };
			}
		}
		hydrated = true;
	});

	const activeMediaSrc = $derived(
		!selectedLandmark
			? ''
			: showOriginalImage && selectedLandmark.referenceFilename
				? `/media/${selectedLandmark.referenceFilename}`
				: selectedLandmark.hasAnimation
					? `/media/${selectedLandmark.filename.replace(/\.[^.]+$/, '.mp4')}`
					: `/media/${selectedLandmark.filename}`
	);

	const activeMediaType = $derived<'image' | 'video'>(
		!showOriginalImage && selectedLandmark?.hasAnimation ? 'video' : 'image'
	);
</script>

{#if view === 'map' || !selectedLandmark}
	<DomainMap
		config={gibraltarConfig}
		items={gibraltarManifest}
		{categories}
		getItemCategory={(item) => toGibraltarCategory(item.year)}
		getItemPinStyle={(item) => {
			const cat = toGibraltarCategory(item.year);
			return {
				icon: cat.icon,
				bgColor: cat.accentColor,
				ringColor: cat.accentColor,
				cssFilter: cat.cssFilter,
				showSpinner: Boolean(item.hasAnimation)
			};
		}}
		sortItems={(a, b) => a.year - b.year}
		selectedItem={selectedLandmark}
		{showMenu}
		onSelectItem={handleSelectLandmark}
		onShowMenu={handleShowMenu}
	>
		{#snippet shareActions(item)}
			<ShareModal
				title={`${item.location}, ${item.year} — ${gibraltarConfig.shareAppName}`}
				subtitle={`${item.location} — ${item.year}`}
				shareText={`Take a look back in time at ${item.location} (${item.year}) on Time Portals.`}
				shareUrl={shareUrlFor(item)}
				primarySrc={`/media/${item.filename}`}
				primaryFilename={item.filename}
				primaryLabel={gibraltarConfig.sharePrimaryLabel}
				referenceSrc={item.referenceFilename ? `/media/${item.referenceFilename}` : undefined}
				referenceFilename={item.referenceFilename}
				referenceLabel={gibraltarConfig.shareReferenceLabel}
				triggerLabel="Share this landmark"
			/>
		{/snippet}

		{#snippet selectedPreview(item)}
			<GibraltarSelectedPreview selectedLandmark={item} onOpenPortal={openPortal} />
		{/snippet}

		{#snippet previewItem(item)}
			<button
				type="button"
				class="cursor-pointer"
				onclick={() => {
					handleSelectLandmark(item);
					handleShowMenu(true);
				}}
			>
				<GibraltarPreviewItem landmark={item} isSponsored={Boolean(item.sponsored)} />
			</button>
		{/snippet}
	</DomainMap>
{:else}
	<PortalViewport
		mediaSrc={activeMediaSrc}
		mediaType={activeMediaType}
		alt={selectedLandmark.location}
		highlights={selectedLandmark.highlights}
		enableGyroToggle={true}
		onBack={() => (view = 'map')}
	>
		{#snippet titleOverlay()}
			{#if selectedLandmark}
				<GibraltarMistyTitle {selectedLandmark} />
			{/if}
		{/snippet}

		{#snippet bottomControls()}
			{#if selectedLandmark?.referenceFilename}
				<button
					type="button"
					onclick={() => (showOriginalImage = !showOriginalImage)}
					class="absolute bottom-14 left-1/2 z-20 flex -translate-x-1/2 cursor-pointer flex-row items-center justify-center gap-1 rounded bg-red-700 p-1 px-2.5 opacity-95 transition-all hover:scale-105 hover:opacity-100"
					style="background-image: linear-gradient(rgb(0 0 0 / 45%), rgb(0 0 0 / 45%)),
						url(/media/{showOriginalImage
						? selectedLandmark.filename
						: selectedLandmark.referenceFilename}); background-size: cover; background-position: center;"
				>
					<p
						class="flex flex-row items-center justify-center gap-1 font-display text-sm font-bold text-white drop-shadow-[0_4px_10px_black]"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							viewBox="0 -960 960 960"
							class="h-7 w-7 fill-yellow-400 transition-all {showOriginalImage
								? '-scale-x-100'
								: ''}"
						>
							<path
								d="M360-200h240l-79-103-58 69-39-52-64 86ZM320-80q-33 0-56.5-23.5T240-160v-320q0-33 23.5-56.5T320-560h320q33 0 56.5 23.5T720-480v320q0 33-23.5 56.5T640-80H320Zm0-80h320v-320H320v320ZM140-640q38-109 131.5-174.5T480-880q82 0 155.5 35T760-746v-134h80v240H600v-80h76q-39-39-90-59.5T480-800q-81 0-149.5 43T227-640h-87Zm180 480v-320 320Z"
							/>
						</svg>
						Show<br />{showOriginalImage
							? selectedLandmark.hasAnimation
								? 'animated'
								: 'illustrated'
							: 'original'}
					</p>
				</button>
			{/if}
		{/snippet}
	</PortalViewport>
{/if}
