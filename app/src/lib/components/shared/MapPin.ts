import mapboxgl from 'mapbox-gl';
import type { BaseLocation } from '$lib/types/location';

export interface MapPinStyle {
	icon: string;
	bgColor: string;
	ringColor?: string;
	cssFilter?: string;
	showSpinner?: boolean;
	iconClass?: string;
}

export const createMapPin = <T extends BaseLocation>(
	landmark: T,
	style: MapPinStyle,
	onClick: (landmark: T) => void
): HTMLDivElement => {
	const wrapper = document.createElement('div');
	wrapper.className = 'relative flex items-center justify-center cursor-pointer';

	if (style.showSpinner) {
		const spinner = document.createElement('div');
		spinner.className =
			'pointer-events-none absolute -inset-[2px] rounded-full border-2 border-dashed';
		spinner.style.borderColor = style.ringColor ?? style.bgColor;
		spinner.style.animation = 'spin 6s linear infinite';
		wrapper.appendChild(spinner);
	}

	const pinContainer = document.createElement('div');
	pinContainer.className =
		'flex flex-col items-center justify-center w-7 h-7 p-1 border border-white rounded-full shadow-md overflow-hidden';
	pinContainer.style.backgroundColor = style.bgColor;
	if (style.cssFilter) {
		pinContainer.style.filter = style.cssFilter;
	}

	const pin = document.createElement('img');
	pin.setAttribute('src', style.icon);
	pin.setAttribute('alt', landmark.location);
	pin.className = style.iconClass ?? 'w-full h-full object-contain';
	pinContainer.appendChild(pin);

	wrapper.appendChild(pinContainer);
	wrapper.addEventListener('click', () => onClick(landmark));

	return wrapper;
};

export const createLandmarkMarker = <T extends BaseLocation>(
	{ point, offset }: { point: T; offset: [number, number]; isOverlapping: boolean },
	style: MapPinStyle,
	onClick: (landmark: T) => void
): mapboxgl.Marker => {
	const marker = new mapboxgl.Marker({
		color: style.bgColor,
		className: style.showSpinner
			? 'landmark-marker-animated z-[2] cursor-pointer'
			: 'landmark-marker z-0 cursor-pointer',
		element: createMapPin(point, style, onClick),
		offset: offset ?? [0, 0]
	}).setLngLat([point.longitude, point.latitude]);

	marker.getElement().style.zIndex = style.showSpinner ? '2' : '0';

	return marker;
};
