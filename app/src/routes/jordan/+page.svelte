<script lang="ts">
	import { onMount } from 'svelte';
	import { replaceState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import CameraStudio from '$lib/components/jordan/CameraStudio.svelte';
	import JordanPortalControls from '$lib/components/jordan/JordanPortalControls.svelte';
	import JordanPortalTitle from '$lib/components/jordan/JordanPortalTitle.svelte';
	import JordanPreviewItem from '$lib/components/jordan/JordanPreviewItem.svelte';
	import JordanSelectedPreview from '$lib/components/jordan/JordanSelectedPreview.svelte';
	import DomainMap from '$lib/components/shared/DomainMap.svelte';
	import PortalViewport from '$lib/components/shared/PortalViewport.svelte';
	import ShareModal from '$lib/components/shared/ShareModal.svelte';
	import SplitCompareSlider from '$lib/components/shared/SplitCompareSlider.svelte';
	import { jordanConfig } from '$lib/domains/jordan/config';
	import {
		getFranchise,
		getJordanCategories,
		toJordanCategory
	} from '$lib/domains/jordan/franchises';
	import { jordanManifest } from '$lib/domains/jordan/loadManifest';
	import type { FranchiseId, JordanFilmLocation, JordanRegionId } from '$lib/types/location';
	import { haversineMeters } from '$lib/utilities/distance';

	const allCategories = getJordanCategories();

	const REGION_CAMERA: Record<'all' | JordanRegionId, { center: [number, number]; zoom: number }> =
		{
			all: { center: [35.42, 29.9], zoom: 8.15 },
			'wadi-rum': { center: [35.44, 29.55], zoom: 10.5 },
			'greater-jordan': { center: [35.38, 30.29], zoom: 10.3 }
		};

	const wadiRumCount = jordanManifest.filter((item) => item.region === 'wadi-rum').length;
	const greaterJordanCount = jordanManifest.filter(
		(item) => item.region === 'greater-jordan'
	).length;

	let activeRegion = $state<'all' | JordanRegionId>('all');
	let cameraFocus = $state<{ center: [number, number]; zoom: number; key: number } | undefined>(
		undefined
	);
	let selectedLocation = $state<JordanFilmLocation | undefined>(undefined);
	let activeFranchiseId = $state<FranchiseId | undefined>(undefined);
	let activeStillIndex = $state(0);
	let view = $state<'map' | 'portal' | 'camera'>('map');
	let portalMode = $state<'film' | 'today' | 'split'>('film');
	let showMenu = $state({ state: false, ref: 1 });
	let userCoords = $state<{ latitude: number; longitude: number } | undefined>(undefined);
	let hydrated = $state(false);

	const filteredManifest = $derived(
		activeRegion === 'all'
			? jordanManifest
			: jordanManifest.filter((item) => item.region === activeRegion)
	);

	const visibleCategories = $derived.by(() => {
		const present = new Set(filteredManifest.map((item) => item.franchiseId));
		return allCategories.filter((cat) => present.has(cat.id as FranchiseId));
	});

	const handleShowMenu = (value: boolean) => {
		showMenu = { state: value, ref: showMenu.ref + 1 };
	};

	const selectRegion = (next: 'all' | JordanRegionId) => {
		activeRegion = next;
		const target = REGION_CAMERA[next];
		cameraFocus = { ...target, key: (cameraFocus?.key ?? 0) + 1 };
		if (selectedLocation && next !== 'all' && selectedLocation.region !== next) {
			selectedLocation = undefined;
			syncSiteUrl(undefined);
		}
	};

	const syncSiteUrl = (item?: JordanFilmLocation) => {
		if (!hydrated) return;
		const url = new URL(page.url);
		if (item) {
			url.searchParams.set('site', item.id);
		} else {
			url.searchParams.delete('site');
		}
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		replaceState(`${resolve('/jordan')}${url.search}`, page.state);
	};

	const handleSelectLocation = (item?: JordanFilmLocation) => {
		if (item?.id !== selectedLocation?.id) {
			activeStillIndex = 0;
		}
		selectedLocation = item;
		syncSiteUrl(item);
	};

	const openPortal = (mode: 'film' | 'today' | 'split') => {
		if (!selectedLocation) return;
		portalMode = mode;
		view = 'portal';
	};

	const pickClosestOrFirst = (): JordanFilmLocation | undefined => {
		if (selectedLocation) return selectedLocation;
		const pool = activeFranchiseId
			? filteredManifest.filter((item) => item.franchiseId === activeFranchiseId)
			: filteredManifest;
		const candidates = pool.length > 0 ? pool : jordanManifest;
		if (!userCoords) return candidates[0];
		return candidates.reduce((closest, item) => {
			const distItem = haversineMeters(
				userCoords!.latitude,
				userCoords!.longitude,
				item.latitude,
				item.longitude
			);
			const distClosest = haversineMeters(
				userCoords!.latitude,
				userCoords!.longitude,
				closest.latitude,
				closest.longitude
			);
			return distItem < distClosest ? item : closest;
		}, candidates[0]);
	};

	const openQuickCamera = () => {
		const target = pickClosestOrFirst();
		if (!target) return;
		if (target.id !== selectedLocation?.id) {
			activeStillIndex = 0;
		}
		selectedLocation = target;
		syncSiteUrl(target);
		view = 'camera';
	};

	const shareUrlFor = (item: JordanFilmLocation) => {
		const url = new URL(page.url);
		url.searchParams.set('site', item.id);
		return url.toString();
	};

	const coLocatedFor = (item: JordanFilmLocation): JordanFilmLocation[] =>
		jordanManifest.filter(
			(other) =>
				other.id !== item.id &&
				haversineMeters(item.latitude, item.longitude, other.latitude, other.longitude) <= 50
		);

	onMount(() => {
		const siteId = page.url.searchParams.get('site');
		if (siteId) {
			const match = jordanManifest.find((item) => item.id === siteId);
			if (match) {
				selectedLocation = match;
				showMenu = { state: true, ref: showMenu.ref + 1 };
			}
		}
		hydrated = true;
	});

	const activeStills = $derived(
		!selectedLocation
			? []
			: selectedLocation.filmStills && selectedLocation.filmStills.length > 0
				? selectedLocation.filmStills
				: [
						{
							filename: selectedLocation.filename,
							thumbnailFilename: selectedLocation.thumbnailFilename,
							caption: selectedLocation.sceneTitle,
							highlights: selectedLocation.highlights
						}
					]
	);

	const activeStill = $derived(activeStills[activeStillIndex] ?? activeStills[0]);

	const activeMediaSrc = $derived(
		!selectedLocation
			? ''
			: portalMode === 'today' && selectedLocation.referenceFilename
				? `/media/jordan/${selectedLocation.referenceFilename}`
				: `/media/jordan/${activeStill?.filename ?? selectedLocation.filename}`
	);

	const activeHighlights = $derived(
		!selectedLocation
			? []
			: portalMode === 'today'
				? (selectedLocation.referenceHighlights ?? [])
				: (activeStill?.highlights ?? selectedLocation.highlights)
	);
</script>

{#if view === 'map' || !selectedLocation}
	<DomainMap
		config={jordanConfig}
		items={filteredManifest}
		categories={visibleCategories}
		{cameraFocus}
		fitFilteredBounds={true}
		showAllInPreview={true}
		getItemCategory={(item) => toJordanCategory(item.franchiseId)}
		getItemPinStyle={(item) => {
			const franchise = getFranchise(item.franchiseId);
			return {
				icon: franchise.icon,
				bgColor: franchise.accentColor,
				ringColor: '#fbbf24',
				iconClass: franchise.iconClass,
				showSpinner: Boolean(item.featured)
			};
		}}
		sortItems={(a, b) =>
			Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || b.releaseYear - a.releaseYear}
		selectedItem={selectedLocation}
		{showMenu}
		onSelectItem={handleSelectLocation}
		onSelectCategory={(catId) => (activeFranchiseId = catId as FranchiseId | undefined)}
		onShowMenu={handleShowMenu}
		onUserLocation={(coords) => (userCoords = coords)}
	>
		{#snippet mapOverlayActions()}
			<div
				class="absolute top-14 left-2 z-20 flex items-center gap-0.5 rounded-full border border-white/25 bg-black/65 p-0.5 text-[10px] font-medium text-white backdrop-blur"
				role="tablist"
				aria-label="Filter Jordan region"
			>
				<button
					type="button"
					role="tab"
					aria-selected={activeRegion === 'all'}
					onclick={() => selectRegion('all')}
					class="cursor-pointer rounded-full px-2 py-0.5 whitespace-nowrap transition-colors {activeRegion ===
					'all'
						? 'bg-amber-500 font-semibold text-black'
						: 'text-stone-200 hover:bg-white/10'}"
				>
					All ({jordanManifest.length})
				</button>
				<button
					type="button"
					role="tab"
					aria-selected={activeRegion === 'wadi-rum'}
					onclick={() => selectRegion('wadi-rum')}
					class="cursor-pointer rounded-full px-2 py-0.5 whitespace-nowrap transition-colors {activeRegion ===
					'wadi-rum'
						? 'bg-amber-500 font-semibold text-black'
						: 'text-stone-200 hover:bg-white/10'}"
				>
					Wadi Rum ({wadiRumCount})
				</button>
				<button
					type="button"
					role="tab"
					aria-selected={activeRegion === 'greater-jordan'}
					onclick={() => selectRegion('greater-jordan')}
					class="cursor-pointer rounded-full px-2 py-0.5 whitespace-nowrap transition-colors {activeRegion ===
					'greater-jordan'
						? 'bg-amber-500 font-semibold text-black'
						: 'text-stone-200 hover:bg-white/10'}"
				>
					Greater Jordan ({greaterJordanCount})
				</button>
			</div>

			{#if !showMenu.state}
				<button
					type="button"
					onclick={openQuickCamera}
					aria-label="Open Jordan camera filter studio"
					class="absolute right-3 bottom-44 z-20 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-amber-300/60 bg-amber-500 text-black shadow-xl transition-transform hover:scale-105 active:scale-95"
				>
					<icon class="icon" style="font-size: 24px;">photo_camera</icon>
				</button>
			{/if}
		{/snippet}

		{#snippet shareActions(item)}
			<ShareModal
				title={`${item.location} (${item.movieTitle}) — ${jordanConfig.shareAppName}`}
				subtitle={`${item.location} — ${item.movieTitle} (${item.releaseYear})`}
				shareText={`Explore ${item.location} in ${item.regionLabel}, Jordan, filmed as ${item.fictionalWorld} in ${item.movieTitle} (${item.releaseYear}).`}
				shareUrl={shareUrlFor(item)}
				primarySrc={`/media/jordan/${selectedLocation?.id === item.id && activeStill ? activeStill.filename : item.filename}`}
				primaryFilename={selectedLocation?.id === item.id && activeStill
					? activeStill.filename
					: item.filename}
				primaryLabel={jordanConfig.sharePrimaryLabel}
				referenceSrc={item.referenceFilename
					? `/media/jordan/${item.referenceFilename}`
					: undefined}
				referenceFilename={item.referenceFilename}
				referenceLabel={`${item.regionLabel} Today`}
				triggerLabel="Share this filming location"
			/>
		{/snippet}

		{#snippet selectedPreview(item)}
			<JordanSelectedPreview
				location={item}
				{userCoords}
				{activeStillIndex}
				coLocatedLocations={coLocatedFor(item)}
				onSelectLocation={handleSelectLocation}
				onSelectStill={(idx) => (activeStillIndex = idx)}
				onOpenPortal={openPortal}
				onOpenCamera={() => (view = 'camera')}
			/>
		{/snippet}

		{#snippet previewItem(item)}
			<button
				type="button"
				class="cursor-pointer"
				onclick={() => {
					handleSelectLocation(item);
					handleShowMenu(true);
				}}
			>
				<JordanPreviewItem location={item} />
			</button>
		{/snippet}
	</DomainMap>
{:else if view === 'portal'}
	{#if portalMode === 'split' && selectedLocation.referenceFilename}
		<div class="absolute inset-0 z-0 overflow-hidden bg-black bg-domain-surface">
			<button
				type="button"
				aria-label="Back to map"
				class="absolute top-2 left-2 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/65 text-2xl text-stone-100 backdrop-blur-sm transition-transform hover:scale-105 active:scale-95"
				onclick={() => (view = 'map')}
			>
				<icon class="icon">arrow_back</icon>
			</button>

			<SplitCompareSlider
				primarySrc={`/media/jordan/${activeStill?.filename ?? selectedLocation.filename}`}
				referenceSrc={`/media/jordan/${selectedLocation.referenceFilename}`}
				primaryLabel={`${selectedLocation.movieTitle} (${selectedLocation.releaseYear})`}
				referenceLabel={`${selectedLocation.regionLabel} Today`}
				alt={selectedLocation.location}
				title={selectedLocation.location}
				subtitle={`${selectedLocation.movieTitle} (${selectedLocation.releaseYear}) · as ${selectedLocation.fictionalWorld}`}
				caption={activeStill?.caption ?? selectedLocation.filmingNotes}
			/>

			<JordanPortalControls
				mode={portalMode}
				hasReference={true}
				stills={activeStills}
				{activeStillIndex}
				onSelectStill={(idx) => (activeStillIndex = idx)}
				onChangeMode={(next) => (portalMode = next)}
				onTakePhoto={() => (view = 'camera')}
			/>
		</div>
	{:else}
		<PortalViewport
			mediaSrc={activeMediaSrc}
			mediaType="image"
			alt={selectedLocation.location}
			highlights={activeHighlights}
			enableGyroToggle={true}
			onBack={() => (view = 'map')}
		>
			{#snippet titleOverlay()}
				{#if selectedLocation}
					<JordanPortalTitle location={selectedLocation} activeCaption={activeStill?.caption} />
				{/if}
			{/snippet}

			{#snippet bottomControls()}
				<JordanPortalControls
					mode={portalMode}
					hasReference={Boolean(selectedLocation?.referenceFilename)}
					stills={activeStills}
					{activeStillIndex}
					onSelectStill={(idx) => (activeStillIndex = idx)}
					onChangeMode={(next) => (portalMode = next)}
					onTakePhoto={() => (view = 'camera')}
				/>
			{/snippet}
		</PortalViewport>
	{/if}
{:else if view === 'camera'}
	<CameraStudio
		location={selectedLocation}
		initialStillIndex={activeStillIndex}
		onClose={() => (view = 'map')}
	/>
{/if}
