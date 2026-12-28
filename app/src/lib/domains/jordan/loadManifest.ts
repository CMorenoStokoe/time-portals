import type { JordanFilmLocation } from '$lib/types/location';
import { jordanRawManifest } from './manifest';

const mediaFiles = import.meta.glob([
	'/static/media/jordan/*.webp',
	'/static/media/jordan/*.jpg',
	'/static/media/jordan/*.png',
	'/static/media/jordan/*.mp4'
]);
const availableMedia = new Set(Object.keys(mediaFiles).map((file) => file.split('/').at(-1)!));

const thumbnailFiles = import.meta.glob('/static/media/jordan/thumbnails/*.webp');
const availableThumbnails = new Set(
	Object.keys(thumbnailFiles).map((file) => file.split('/').at(-1)!)
);

export const jordanManifest: JordanFilmLocation[] = jordanRawManifest
	.filter((item) => !item.disabled && availableMedia.has(item.filename))
	.map((item) => {
		const filmStills = item.filmStills
			?.filter((still) => availableMedia.has(still.filename))
			.map((still) => ({
				...still,
				thumbnailFilename: availableThumbnails.has(still.filename) ? still.filename : undefined
			}));
		return {
			...item,
			thumbnailFilename: availableThumbnails.has(item.filename) ? item.filename : undefined,
			filmStills: filmStills && filmStills.length > 0 ? filmStills : undefined
		};
	});
