<script lang="ts" generics="T extends BaseLocation">
	import type { Snippet } from 'svelte';
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import mapboxgl from 'mapbox-gl';
	import 'mapbox-gl/dist/mapbox-gl.css';
	import { CONFIG } from '$lib/config/CONFIG';
	import type { CategoryItem, DomainConfig } from '$lib/types/domain';
	import type { BaseLocation } from '$lib/types/location';
	import { applyOverlappingMarkerJitter } from '$lib/utilities/applyOverlappingMarkerJitter';
	import CategoryFilterBar from './CategoryFilterBar.svelte';
	import { createLandmarkMarker, type MapPinStyle } from './MapPin';
	import MenuBar from './MenuBar.svelte';

	let {
		config,
		items,
		categories,
		getItemCategory,
		getItemPinStyle,
		sortItems,
		selectedItem,
		showMenu,
		onSelectItem,
		onSelectCategory,
		onShowMenu,
		onUserLocation,
		selectedPreview,
		previewItem,
		shareActions,
		mapOverlayActions
	}: {
		config: DomainConfig;
		items: T[];
		categories: CategoryItem[];
		getItemCategory: (item: T) => CategoryItem;
		getItemPinStyle: (item: T) => MapPinStyle;
		sortItems?: (a: T, b: T) => number;
		selectedItem?: T;
		showMenu: { state: boolean; ref: number };
		onSelectItem: (item?: T) => void;
		onSelectCategory?: (categoryId?: string) => void;
		onShowMenu: (value: boolean) => void;
		onUserLocation?: (coords: { latitude: number; longitude: number }) => void;
		selectedPreview: Snippet<[T]>;
		previewItem: Snippet<[T]>;
		shareActions?: Snippet<[T]>;
		mapOverlayActions?: Snippet;
	} = $props();

	let container: HTMLDivElement;
	let map: mapboxgl.Map | undefined;
	let mapMarkers: mapboxgl.Marker[] = [];
	let mapClickMarker: mapboxgl.Marker | undefined;
	let locationControls: mapboxgl.GeolocateControl | undefined;
	let offset: Record<string, [number, number]> = {};
	let mapReady = $state(false);
	let lastFocusedId: string | undefined;

	let selectedCategoryId = $state<string | undefined>(undefined);
	let usingAlternateStyle = $state(false);
	let activeCategory = $derived(categories.find((c) => c.id === selectedCategoryId));
	let previewItems = $state<T[]>([]);

	const computePreviews = (catId?: string): T[] => {
		const sorted = sortItems ? [...items].sort(sortItems) : [...items];
		if (catId) {
			return sorted.filter((item) => getItemCategory(item).id === catId).slice(0, 24);
		}
		const featured = sorted.filter((item) => item.featured);
		return featured.length > 0 ? featured : sorted.slice(0, 24);
	};

	const placeClickMarker = (point: T) => {
		if (!map) return;
		const jitter = offset[point.id] ?? [0, 0];
		mapClickMarker?.remove();
		mapClickMarker = new mapboxgl.Marker({
			color: config.map.markerColor,
			className: 'z-[3] cursor-pointer',
			offset: [jitter[0], jitter[1] - 12]
		})
			.setLngLat([point.longitude, point.latitude])
			.addTo(map);
		mapClickMarker.getElement().style.zIndex = '3';
	};

	const focusPoint = (point: T) => {
		lastFocusedId = point.id;
		map?.easeTo({
			center: [point.longitude, point.latitude],
			padding: { top: 0, bottom: 300, left: 0, right: 0 }
		});
		onSelectItem(point);
		onShowMenu(true);
		placeClickMarker(point);
	};

	const renderMarkers = () => {
		if (!map) return;
		mapMarkers.forEach((marker) => marker.remove());
		mapMarkers = [];
		offset = {};
		const filteredPoints = selectedCategoryId
			? items.filter((point) => getItemCategory(point).id === selectedCategoryId)
			: items;
		const jitteredPoints = applyOverlappingMarkerJitter(filteredPoints);
		for (const jittered of jitteredPoints) {
			offset[jittered.point.id] = jittered.offset;
			const marker = createLandmarkMarker(jittered, getItemPinStyle(jittered.point), focusPoint);
			mapMarkers.push(marker);
			marker.addTo(map);
		}
	};

	const handleSelectCategory = (catId?: string) => {
		selectedCategoryId = catId;
		onSelectCategory?.(catId);
		renderMarkers();
		previewItems = computePreviews(catId);
		lastFocusedId = undefined;
		onSelectItem(undefined);
		mapClickMarker?.remove();
		mapClickMarker = undefined;
	};

	const toggleMapStyle = () => {
		if (!map || !config.map.alternateStyle) return;
		usingAlternateStyle = !usingAlternateStyle;
		const nextStyle = usingAlternateStyle ? config.map.alternateStyle.style : config.map.style;
		map.setStyle(nextStyle);
	};

	onMount(() => {
		map = new mapboxgl.Map({
			container,
			accessToken: CONFIG.MAPBOX_PUBLIC_TOKEN,
			style: config.map.style,
			center: config.map.center,
			zoom: config.map.zoom
		});

		renderMarkers();
		previewItems = computePreviews(selectedCategoryId);

		locationControls = new mapboxgl.GeolocateControl({
			positionOptions: {
				enableHighAccuracy: true
			},
			trackUserLocation: true,
			showUserHeading: true
		});
		locationControls.on('geolocate', (event) => {
			onUserLocation?.({
				latitude: event.coords.latitude,
				longitude: event.coords.longitude
			});
		});
		map.addControl(locationControls, 'right');

		const resizeObserver = new ResizeObserver(() => map?.resize());
		resizeObserver.observe(container);
		mapReady = true;

		return () => {
			mapReady = false;
			mapMarkers.forEach((marker) => marker.remove());
			mapClickMarker?.remove();
			map?.remove();
			resizeObserver.disconnect();
		};
	});

	$effect(() => {
		const ready = mapReady;
		const item = selectedItem;
		if (!ready || !map) return;

		if (!item) {
			mapClickMarker?.remove();
			mapClickMarker = undefined;
			lastFocusedId = undefined;
			return;
		}

		if (item.id !== lastFocusedId) {
			lastFocusedId = item.id;
			map.easeTo({
				center: [item.longitude, item.latitude],
				padding: { top: 0, bottom: 300, left: 0, right: 0 }
			});
			placeClickMarker(item);
		}
	});
</script>

<div class="absolute inset-0 box-border h-full w-full overflow-hidden">
	<div bind:this={container} class="h-full w-full"></div>

	<!-- Top navigation: domain switcher logo + category filter bar -->
	<a
		href={resolve('/')}
		aria-label="Switch portal domain"
		title="All Portals"
		class="absolute top-2 left-2 z-20 flex h-9 items-center justify-center rounded-full bg-black/50 px-2 backdrop-blur transition-transform hover:scale-105 active:scale-95"
	>
		<img src={config.logoXs} class="h-6 w-auto" alt="{config.name} home" />
	</a>

	<div class="absolute top-2 right-2 left-18 z-20 overflow-hidden">
		<CategoryFilterBar
			{categories}
			selectedId={selectedCategoryId}
			allLabel={config.allCategoriesLabel}
			allSublabel={config.allCategoriesSublabel}
			onSelect={handleSelectCategory}
		/>
	</div>

	{#if config.map.alternateStyle}
		<button
			type="button"
			onclick={toggleMapStyle}
			class="absolute top-14 right-2 z-20 flex cursor-pointer items-center gap-1 rounded-full border border-white/25 bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur transition-all hover:bg-black/80"
		>
			<icon class="icon" style="font-size: 14px;">layers</icon>
			{usingAlternateStyle ? 'Satellite' : config.map.alternateStyle.label}
		</button>
	{/if}

	{#if mapOverlayActions}
		{@render mapOverlayActions()}
	{/if}

	<MenuBar
		items={previewItems}
		{selectedItem}
		category={activeCategory}
		handleShowMenu={onShowMenu}
		{showMenu}
		{selectedPreview}
		{previewItem}
		{shareActions}
	/>
</div>

<style>
	:global(.mapboxgl-popup-content) {
		padding: 0px 3px;
	}
</style>
