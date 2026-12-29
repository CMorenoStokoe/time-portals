import type {
	BadgeCorner,
	ColorGradePreset,
	FilterLayout,
	LogoFilterPreset
} from '$lib/types/camera';
import type { JordanFilmLocation } from '$lib/types/location';
import { formatCoordinates } from './distance';

const imageCache = new Map<string, Promise<HTMLImageElement>>();

const loadCachedImage = (src: string): Promise<HTMLImageElement> => {
	const existing = imageCache.get(src);
	if (existing) return existing;
	const promise = new Promise<HTMLImageElement>((resolve, reject) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.onerror = (err) => {
			imageCache.delete(src);
			reject(err);
		};
		img.src = src;
	});
	imageCache.set(src, promise);
	return promise;
};

export interface ComposePhotoOptions {
	source: HTMLVideoElement | HTMLImageElement;
	sourceWidth: number;
	sourceHeight: number;
	targetWidth?: number;
	targetHeight?: number;
	mirrorHorizontal?: boolean;
	grade: ColorGradePreset;
	logoFilter: LogoFilterPreset | null;
	layout: FilterLayout;
	corner: BadgeCorner;
	showLocationStamp: boolean;
	location?: JordanFilmLocation;
}

export interface ComposedPhotoResult {
	blob: Blob;
	file: File;
	dataUrl: string;
}

export const composeDecoratedPhoto = async ({
	source,
	sourceWidth,
	sourceHeight,
	targetWidth = 1080,
	targetHeight = 1440,
	mirrorHorizontal = false,
	grade,
	logoFilter,
	layout,
	corner,
	showLocationStamp,
	location
}: ComposePhotoOptions): Promise<ComposedPhotoResult> => {
	const canvas = document.createElement('canvas');
	canvas.width = targetWidth;
	canvas.height = targetHeight;
	const ctx = canvas.getContext('2d');
	if (!ctx) {
		throw new Error('Could not acquire 2D canvas context');
	}

	// Base fill
	ctx.fillStyle = layout === 'postcard' ? '#f5efe6' : '#000000';
	ctx.fillRect(0, 0, targetWidth, targetHeight);

	// Compute destination photo box
	const sidePad = layout === 'postcard' ? Math.round(targetWidth * 0.045) : 0;
	const topPad = layout === 'postcard' ? Math.round(targetWidth * 0.045) : 0;
	const bottomPad = layout === 'postcard' ? Math.round(targetHeight * 0.14) : 0;
	const destX = sidePad;
	const destY = topPad;
	const destW = targetWidth - sidePad * 2;
	const destH = targetHeight - topPad - bottomPad;

	// Compute exact object-fit: cover crop rectangle
	const srcRatio = sourceWidth / Math.max(1, sourceHeight);
	const dstRatio = destW / Math.max(1, destH);
	let sx = 0;
	let sy = 0;
	let sWidth = sourceWidth;
	let sHeight = sourceHeight;

	if (srcRatio > dstRatio) {
		sWidth = sourceHeight * dstRatio;
		sx = (sourceWidth - sWidth) / 2;
	} else {
		sHeight = sourceWidth / dstRatio;
		sy = (sourceHeight - sHeight) / 2;
	}

	// Draw photo with color filter and optional selfie mirror (emblems remain un-mirrored!)
	ctx.save();
	ctx.beginPath();
	ctx.rect(destX, destY, destW, destH);
	ctx.clip();

	if (grade.cssFilter && grade.cssFilter !== 'none' && 'filter' in ctx) {
		ctx.filter = grade.cssFilter;
	}

	if (mirrorHorizontal) {
		ctx.translate(destX + destW, destY);
		ctx.scale(-1, 1);
		ctx.drawImage(source, sx, sy, sWidth, sHeight, 0, 0, destW, destH);
	} else {
		ctx.drawImage(source, sx, sy, sWidth, sHeight, destX, destY, destW, destH);
	}
	ctx.filter = 'none';

	// Cross-browser atmospheric tint (consistent across Safari/iOS/Chrome)
	if (grade.tintColor && grade.tintAlpha) {
		ctx.save();
		ctx.globalCompositeOperation = 'soft-light';
		ctx.globalAlpha = grade.tintAlpha * 1.4;
		ctx.fillStyle = grade.tintColor;
		ctx.fillRect(destX, destY, destW, destH);
		ctx.restore();

		ctx.save();
		ctx.globalAlpha = grade.tintAlpha * 0.45;
		ctx.fillStyle = grade.tintColor;
		ctx.fillRect(destX, destY, destW, destH);
		ctx.restore();
	}

	// Subtle radial vignette
	if (grade.vignetteAlpha && grade.vignetteAlpha > 0) {
		const cx = destX + destW / 2;
		const cy = destY + destH / 2;
		const grad = ctx.createRadialGradient(
			cx,
			cy,
			Math.min(destW, destH) * 0.28,
			cx,
			cy,
			Math.max(destW, destH) * 0.72
		);
		grad.addColorStop(0, 'rgba(0,0,0,0)');
		grad.addColorStop(1, `rgba(0,0,0,${grade.vignetteAlpha})`);
		ctx.fillStyle = grad;
		ctx.fillRect(destX, destY, destW, destH);
	}

	ctx.restore();

	// Cinema 2.39:1 matte letterbox bars
	const letterboxH = layout === 'cinema' ? Math.round(targetHeight * 0.13) : 0;
	if (layout === 'cinema') {
		ctx.fillStyle = '#050505';
		ctx.fillRect(0, 0, targetWidth, letterboxH);
		ctx.fillRect(0, targetHeight - letterboxH, targetWidth, letterboxH);
	}

	// Draw real in-universe organization emblem overlay (un-mirrored)
	if (logoFilter) {
		try {
			const emblem = await loadCachedImage(logoFilter.emblemSrc);
			const natW = emblem.naturalWidth || emblem.width || 300;
			const natH = emblem.naturalHeight || emblem.height || 300;
			const aspect = natW / Math.max(1, natH);

			const maxW =
				logoFilter.kind === 'title'
					? layout === 'postcard'
						? targetWidth * 0.28
						: targetWidth * 0.36
					: layout === 'postcard'
						? targetWidth * 0.2
						: targetWidth * 0.26;
			const maxH = layout === 'cinema' ? letterboxH * 0.62 : targetHeight * 0.13;

			let drawW = maxW;
			let drawH = drawW / aspect;
			if (drawH > maxH) {
				drawH = maxH;
				drawW = drawH * aspect;
			}

			const padX = Math.round(targetWidth * 0.045);
			const margin = Math.round(targetWidth * 0.04);
			let bx = padX;
			let by = targetHeight - drawH - margin;

			if (layout === 'cinema') {
				bx = corner === 'top-center' ? (targetWidth - drawW) / 2 : targetWidth - drawW - padX;
				by =
					corner === 'top-center'
						? (letterboxH - drawH) / 2
						: targetHeight - letterboxH + (letterboxH - drawH) / 2;
				if (corner === 'bottom-left') bx = padX;
			} else if (layout === 'postcard') {
				bx = targetWidth - sidePad - drawW - 12;
				by = targetHeight - bottomPad + (bottomPad - drawH) / 2;
			} else {
				if (corner === 'bottom-right') {
					bx = targetWidth - drawW - padX;
					by = targetHeight - drawH - margin;
				} else if (corner === 'bottom-left') {
					bx = padX;
					by = targetHeight - drawH - margin;
				} else {
					bx = (targetWidth - drawW) / 2;
					by = margin + 12;
				}
			}

			ctx.save();
			ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
			ctx.shadowBlur = 14;
			ctx.shadowOffsetY = 2;
			ctx.drawImage(emblem, bx, by, drawW, drawH);
			ctx.restore();
		} catch {
			// Skip emblem if image fails to load
		}
	}

	// Draw location / movie / GPS stamp
	if (showLocationStamp && location) {
		ctx.save();
		const textX =
			layout === 'postcard'
				? sidePad + 8
				: (layout === 'badge' || layout === 'cinema') && corner === 'bottom-left'
					? targetWidth - 48
					: 48;
		const alignRight = (layout === 'badge' || layout === 'cinema') && corner === 'bottom-left';
		ctx.textAlign = alignRight ? 'right' : 'left';

		const baseY =
			layout === 'cinema'
				? targetHeight - Math.round(letterboxH * 0.56)
				: layout === 'postcard'
					? targetHeight - Math.round(bottomPad * 0.56)
					: targetHeight - 92;

		const isLightBg = layout === 'postcard';
		const primaryTextColor = isLightBg ? '#1c1917' : '#ffffff';
		const accentTextColor = isLightBg ? '#9a3412' : '#fbbf24';
		const subTextColor = isLightBg ? '#57534e' : 'rgba(255,255,255,0.82)';

		if (!isLightBg) {
			ctx.shadowColor = 'rgba(0,0,0,0.8)';
			ctx.shadowBlur = 10;
		}

		const topLine = logoFilter
			? logoFilter.stampTagline
			: `${location.fictionalWorld.toUpperCase()} · ${location.movieTitle.toUpperCase()}`;
		ctx.font = '700 22px Roboto, system-ui, sans-serif';
		ctx.fillStyle = accentTextColor;
		ctx.fillText(topLine, textX, baseY);

		ctx.font = '700 30px Roboto, system-ui, sans-serif';
		ctx.fillStyle = primaryTextColor;
		ctx.fillText(location.location, textX, baseY + 34);

		ctx.font = '500 19px Roboto, system-ui, sans-serif';
		ctx.fillStyle = subTextColor;
		const coords = formatCoordinates(location.latitude, location.longitude);
		ctx.fillText(`${location.regionLabel}, Jordan · ${coords}`, textX, baseY + 60);

		ctx.restore();
	}

	const blob = await new Promise<Blob>((resolve, reject) => {
		canvas.toBlob(
			(result) => {
				if (result) resolve(result);
				else reject(new Error('Failed to export photo blob'));
			},
			'image/jpeg',
			0.92
		);
	});

	const safeName = `jordan-${location?.id ?? 'portal'}-${logoFilter?.id ?? 'raw'}.jpg`;
	const file = new File([blob], safeName, { type: 'image/jpeg' });
	const dataUrl = URL.createObjectURL(blob);

	return { blob, file, dataUrl };
};
