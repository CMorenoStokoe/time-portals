import type { BaseLocation } from '$lib/types/location';

export interface JitterPointResult<T extends BaseLocation> {
	point: T;
	offset: [number, number];
	isOverlapping: boolean;
}

// Calculates and applies a fixed spatial jitter to space out overlapping markers on the map
export const applyOverlappingMarkerJitter = <T extends BaseLocation>(
	points: T[]
): JitterPointResult<T>[] => {
	const memory = new Map<string, number>();
	const jitteredPoints: JitterPointResult<T>[] = [];

	points.forEach((point) => {
		const key = `${point.longitude},${point.latitude}`;
		const overlapIndex = memory.get(key) ?? 0;
		memory.set(key, overlapIndex + 1);
		const angle = overlapIndex * 2.4;
		const radius = overlapIndex === 0 ? 0 : 14;
		const offsetX = Math.cos(angle) * radius * 2;
		const offsetY = Math.sin(angle) * radius * 2;
		const isOverlapping = overlapIndex !== 0;
		jitteredPoints.push({ offset: [offsetX, offsetY], isOverlapping, point });
	});

	return jitteredPoints;
};
