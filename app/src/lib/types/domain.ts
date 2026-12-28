export type DomainId = 'gibraltar' | 'jordan';

export interface CategoryItem {
	id: string;
	label: string;
	sublabel: string;
	icon: string;
	description: string;
	accentColor: string;
	cssFilter?: string;
	iconClass?: string;
}

export interface DomainMapConfig {
	center: [number, number];
	zoom: number;
	style: string;
	alternateStyle?: {
		label: string;
		style: string;
	};
	markerColor: string;
}

export interface DomainConfig {
	id: DomainId;
	name: string;
	subtitle: string;
	description: string;
	route: '/gibraltar' | '/jordan';
	mediaBasePath: string;
	logoSplash: string;
	logoXs: string;
	splashEffect: 'colorize' | 'fade';
	map: DomainMapConfig;
	shareAppName: string;
	sharePrimaryLabel: string;
	shareReferenceLabel: string;
	allCategoriesLabel: string;
	allCategoriesSublabel: string;
}
