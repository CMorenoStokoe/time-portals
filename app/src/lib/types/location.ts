import type { DomainId } from './domain';

export type LocationType =
	| 'nature'
	| 'transport'
	| 'civic'
	| 'commercial'
	| 'military'
	| 'other'
	| 'religious'
	| 'medical'
	| 'cultural'
	| 'residential'
	| 'industrial'
	| 'government'
	| 'monument'
	| 'market';

export interface HighlightPoint {
	x: number;
	y: number;
	text: string;
}

export interface BaseLocation {
	id: string;
	domain: DomainId;
	country: string;
	location: string;
	description?: string;
	latitude: number;
	longitude: number;
	heading?: number;
	pitch?: number;
	filename: string;
	referenceFilename?: string;
	thumbnailFilename?: string;
	hasAnimation?: boolean;
	featured?: boolean;
	sponsored?: boolean;
	highlights: HighlightPoint[];
	disabled?: boolean;
}

export interface GibraltarRawMetadata {
	country: string;
	location: string;
	locationType?: LocationType;
	description?: string;
	year: number;
	highlights: HighlightPoint[];
	latitude: number;
	longitude: number;
	heading?: number;
	pitch?: number;
	filename: string;
	referenceFilename?: string;
	thumbnailFilename?: string;
	ai?: true;
	hasAnimation?: boolean;
	disabled?: boolean;
	sponsored?: boolean;
}

export interface GibraltarLandmark extends BaseLocation {
	domain: 'gibraltar';
	year: number;
	locationType?: LocationType;
	ai?: true;
}

export type JordanRegionId = 'wadi-rum' | 'greater-jordan';

export type FranchiseId =
	| 'dune'
	| 'star-wars'
	| 'the-martian'
	| 'alien'
	| 'star-trek'
	| 'mars-classics'
	| 'transformers'
	| 'moon-knight'
	| 'indiana-jones'
	| 'jinn';

export interface FilmStill {
	filename: string;
	thumbnailFilename?: string;
	caption: string;
	highlights?: HighlightPoint[];
}

export interface JordanFilmLocation extends BaseLocation {
	domain: 'jordan';
	region: JordanRegionId;
	regionLabel: string;
	franchiseId: FranchiseId;
	movieTitle: string;
	releaseYear: number;
	format?: 'film' | 'tv';
	episodeInfo?: string;
	fictionalWorld: string;
	sceneTitle: string;
	filmStills?: FilmStill[];
	filmTimestamp?: string;
	filmingNotes?: string;
	referenceHighlights?: HighlightPoint[];
	filterIds?: string[];
	accessNotes?: string;
	credits?: {
		filmStill?: string;
		todayPhoto?: string;
	};
}

export type AnyLocation = GibraltarLandmark | JordanFilmLocation;
