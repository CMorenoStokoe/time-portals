import type { FranchiseId } from './location';

export type ColorGradeId =
	| 'natural'
	| 'arrakis-spice'
	| 'martian-ochre'
	| 'twin-suns'
	| 'deep-space';

export type FilterLayout = 'badge' | 'cinema' | 'postcard';

export type BadgeCorner = 'bottom-right' | 'bottom-left' | 'top-center';

export type LogoFilterGroupId = 'site' | 'all' | FranchiseId | 'jordan';

export interface LogoFilterPreset {
	id: string;
	name: string;
	organization: string;
	franchiseId?: FranchiseId | 'jordan';
	movieTitle?: string;
	subtitle: string;
	emblemSrc: string;
	accentColor: string;
	defaultGrade: ColorGradeId;
	defaultLayout: FilterLayout;
	stampTagline: string;
	backdrop?: 'none' | 'glass-dark' | 'glass-light';
	kind?: 'title' | 'emblem';
}

export interface ColorGradePreset {
	id: ColorGradeId;
	name: string;
	cssFilter: string;
	tintColor?: string;
	tintAlpha?: number;
	vignetteAlpha?: number;
}
