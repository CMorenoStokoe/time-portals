import type { GibraltarLandmark } from '$lib/types/location';
import { manifest as rawManifest } from './manifest';

// Top-level globs only so /static/media/jordan/* is never picked up here
const mediaFiles = import.meta.glob(['/static/media/*.webp', '/static/media/*.mp4']);
const availableMedia = new Set(
	Object.keys(mediaFiles).map((file) =>
		file
			.split('/')
			.at(-1)!
			.replace(/\.mp4$/, '.webp')
	)
);

const thumbnailFiles = import.meta.glob('/static/media/thumbnails/*.webp');
const availableThumbnails = new Set(
	Object.keys(thumbnailFiles).map((file) => file.split('/').at(-1)!)
);

export const toWebp = (filename: string): string => {
	let hash = 0xcbf29ce484222325n;

	for (const character of filename.normalize('NFC').toLowerCase()) {
		hash ^= BigInt(character.codePointAt(0)!);
		hash = BigInt.asUintN(64, hash * 0x100000001b3n);
	}

	return `${hash.toString(16).padStart(16, '0')}.webp`;
};

const mappedManifest: GibraltarLandmark[] = rawManifest
	.filter((item) => !item.disabled)
	.map((item) => {
		const webpFilename = toWebp(item.filename);
		return {
			...item,
			id: webpFilename.replace(/\.webp$/, ''),
			domain: 'gibraltar',
			filename: webpFilename,
			referenceFilename: item.referenceFilename ? toWebp(item.referenceFilename) : undefined,
			thumbnailFilename: availableThumbnails.has(webpFilename) ? webpFilename : undefined,
			featured: Boolean(item.hasAnimation)
		};
	});

export const gibraltarManifest: GibraltarLandmark[] = mappedManifest.filter((item) =>
	availableMedia.has(item.filename)
);
