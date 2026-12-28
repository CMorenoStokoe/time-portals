import type { CategoryItem } from '$lib/types/domain';

export interface GibraltarEraDefinition {
	era: string;
	years: string;
	from: number;
	to: number;
	icon: string;
	description: string;
}

export interface GibraltarEraClassification extends GibraltarEraDefinition {
	historicalness: number;
}

// Eras in history for filtering and differentiation on the map
// Each era has an icon in static/svg/eras/Gibraltar/*.svg
export const gibraltarEras: GibraltarEraDefinition[] = [
	{
		era: 'Islamic Rule',
		years: '711-1461',
		from: 711,
		to: 1461,
		icon: '/svg/eras/Gibraltar/Moorish.svg',
		description:
			'Gibraltar takes its name from "Jabal Tariq", meaning "The Mountain of General Tariq", and was originally named to commemorate the victory of the Umayaad Caliphate, who had one of the largest empires in known history, spanning from modern day Turkey, to North Africa, and finally into Southern Europe via Gibraltar'
	},
	{
		era: 'Spanish Rule',
		years: '1462-1703',
		from: 1462,
		to: 1703,
		icon: '/svg/eras/Gibraltar/Castilian.svg',
		description:
			'The recapture of Gibraltar in 1462 marked a final chapter in the Reconquista, and was incorporated into the Crown of Castille, and then Spain following unification'
	},
	{
		era: 'Early British Rule',
		years: '1713-1829',
		from: 1713,
		to: 1829,
		icon: '/svg/eras/Gibraltar/The Sieges.svg',
		description:
			'Gibraltar was ceeded to Britain in 1713, following the War of the Spanish Succession, and subsequently endured multiple sieges as a military garrison including the "Great Siege" of 1779'
	},
	{
		era: 'Imperial British Rule',
		icon: '/svg/eras/Gibraltar/Victorian & Edwardian.svg',
		years: '1830-1913',
		from: 1830,
		to: 1913,
		description: 'The late British Rule during the Victorian and Edwardian reigns'
	},
	{
		era: 'World Wars',
		icon: '/svg/eras/Gibraltar/World Wars.svg',
		years: '1914-1944',
		from: 1914,
		to: 1944,
		description:
			'Gibraltar played a critical role as a gatekeeper between the Mediterranean and Atlantic Seas during both world wars and the inter-war period'
	},
	{
		era: 'Post-War',
		icon: '/svg/eras/Gibraltar/Post-War.svg',
		years: '1945-1984',
		from: 1945,
		to: 1984,
		description:
			'Following the end of the Second World War, tensions with neighbouring Spain boiled over during the reign of "el Caudillo" Francisco Franco, including closing the frontier border'
	}
];

export const eras = {
	Gibraltar: gibraltarEras
};

export const getEraCssFilter = (historicalness: number): string =>
	`${historicalness > 50 ? 'grayscale' : 'sepia'}(${historicalness}%)`;

export const getEra = (year: number): GibraltarEraClassification => {
	const totalEraCount = gibraltarEras.length;
	for (let eraIndex = 0; eraIndex < totalEraCount; eraIndex++) {
		const entry = gibraltarEras[eraIndex];
		if (year >= entry.from && year <= entry.to) {
			const historicalness = Number((100 - (100 / totalEraCount) * eraIndex - 1).toFixed(0));
			return {
				...entry,
				historicalness
			};
		}
	}

	return {
		era: 'Other',
		years: String(year),
		from: year,
		to: year,
		icon: '/svg/eras/Other.svg',
		description: 'Landmarks from other eras.',
		historicalness: 100
	};
};

export const getGibraltarCategories = (): CategoryItem[] =>
	gibraltarEras.map((entry) => {
		const { historicalness } = getEra(entry.from);
		return {
			id: entry.era,
			label: entry.era,
			sublabel: `${entry.years} AD`,
			icon: entry.icon,
			description: entry.description,
			accentColor: '#ef4444',
			cssFilter: getEraCssFilter(historicalness)
		};
	});

export const toGibraltarCategory = (year: number): CategoryItem => {
	const info = getEra(year);
	return {
		id: info.era,
		label: info.era,
		sublabel: `${info.years} AD`,
		icon: info.icon,
		description: info.description,
		accentColor: '#ef4444',
		cssFilter: getEraCssFilter(info.historicalness)
	};
};
