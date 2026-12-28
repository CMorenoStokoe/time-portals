const EARTH_RADIUS_METERS = 6371000;

const toRadians = (deg: number): number => (deg * Math.PI) / 180;

export const haversineMeters = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
	const dLat = toRadians(lat2 - lat1);
	const dLng = toRadians(lng2 - lng1);
	const a =
		Math.sin(dLat / 2) ** 2 +
		Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) ** 2;
	const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
	return EARTH_RADIUS_METERS * c;
};

export const formatDistance = (meters: number): string => {
	if (!Number.isFinite(meters) || meters < 0) return '';
	if (meters < 1000) return `${Math.round(meters)} m`;
	if (meters < 10000) return `${(meters / 1000).toFixed(1)} km`;
	return `${Math.round(meters / 1000)} km`;
};

export const formatCoordinates = (lat: number, lng: number): string => {
	const latDir = lat >= 0 ? 'N' : 'S';
	const lngDir = lng >= 0 ? 'E' : 'W';
	return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
};

export const getExternalMapsUrl = (lat: number, lng: number, label: string): string => {
	const query = encodeURIComponent(`${lat},${lng} (${label})`);
	return `https://www.google.com/maps/search/?api=1&query=${query}`;
};
