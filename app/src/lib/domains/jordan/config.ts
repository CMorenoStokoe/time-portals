import type { DomainConfig } from '$lib/types/domain';

export const jordanConfig: DomainConfig = {
	id: 'jordan',
	name: 'Jordan · Wadi Rum',
	subtitle: 'Space Film Portals',
	description:
		'Explore iconic alien worlds filmed in Wadi Rum, compare shots with today, and snap photos with in-universe emblems.',
	route: '/jordan',
	mediaBasePath: '/media/jordan',
	logoSplash: '/svg/logo.svg',
	logoXs: '/svg/logo.svg',
	splashEffect: 'fade',
	map: {
		center: [35.44, 29.58],
		zoom: 10.6,
		style: 'mapbox://styles/mapbox/satellite-streets-v12',
		alternateStyle: {
			label: 'Terrain',
			style: 'mapbox://styles/mapbox/outdoors-v12'
		},
		markerColor: '#f59e0b'
	},
	shareAppName: 'Time Portals — Jordan',
	sharePrimaryLabel: 'Film Shot',
	shareReferenceLabel: 'Today in Wadi Rum',
	allCategoriesLabel: 'All',
	allCategoriesSublabel: 'movies'
};
