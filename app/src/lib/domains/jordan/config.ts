import type { DomainConfig } from '$lib/types/domain';

export const jordanConfig: DomainConfig = {
	id: 'jordan',
	name: 'Jordan · Wadi Rum & Petra',
	subtitle: 'Space, Sci-Fi & Fantasy Film Portals',
	description:
		'Explore iconic alien worlds and fantasy landmarks filmed across Wadi Rum, Wadi Araba, and Petra, compare shots with today, and snap photos with in-universe emblems.',
	route: '/jordan',
	mediaBasePath: '/media/jordan',
	logoSplash: '/svg/logo.svg',
	logoXs: '/svg/logo.svg',
	splashEffect: 'fade',
	map: {
		center: [35.42, 29.9],
		zoom: 8.15,
		style: 'mapbox://styles/mapbox/satellite-streets-v12',
		alternateStyle: {
			label: 'Terrain',
			style: 'mapbox://styles/mapbox/outdoors-v12'
		},
		markerColor: '#f59e0b'
	},
	shareAppName: 'Time Portals — Jordan',
	sharePrimaryLabel: 'Film Shot',
	shareReferenceLabel: 'Today in Jordan',
	allCategoriesLabel: 'All',
	allCategoriesSublabel: 'movies'
};
