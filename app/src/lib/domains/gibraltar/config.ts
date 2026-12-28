import type { DomainConfig } from '$lib/types/domain';

export const gibraltarConfig: DomainConfig = {
	id: 'gibraltar',
	name: 'Gibraltar',
	subtitle: 'Time Portals',
	description:
		'Step back through centuries of Mediterranean & British history via AI-enhanced scenes.',
	route: '/gibraltar',
	mediaBasePath: '/media',
	logoSplash: '/svg/logo-gibraltar-alt.svg',
	logoXs: '/svg/logo-gibraltar-xs.svg',
	splashEffect: 'colorize',
	map: {
		center: [-5.3538, 36.1415],
		zoom: 14,
		style: 'mapbox://styles/mapbox/streets-v12',
		markerColor: '#ef4444'
	},
	shareAppName: 'Time Portals',
	sharePrimaryLabel: 'Illustrated',
	shareReferenceLabel: 'Original',
	allCategoriesLabel: 'All',
	allCategoriesSublabel: 'eras'
};
