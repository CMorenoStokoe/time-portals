import type { CategoryItem } from '$lib/types/domain';
import type { FranchiseId } from '$lib/types/location';

export interface JordanFranchise {
	id: FranchiseId;
	title: string;
	shortTitle: string;
	movies: string[];
	worlds: string;
	accentColor: string;
	icon: string;
	iconClass?: string;
	description: string;
	defaultFilterIds: string[];
}

export const jordanFranchises: Record<FranchiseId, JordanFranchise> = {
	dune: {
		id: 'dune',
		title: 'Dune',
		shortTitle: 'Dune',
		movies: ['Dune (2021)', 'Dune: Part Two (2024)', 'Dune: Prophecy (2024 TV)'],
		worlds: 'Arrakis',
		accentColor: '#d97706',
		icon: '/svg/jordan/emblems/house-atreides.svg',
		iconClass: 'h-full w-full object-contain brightness-0 invert',
		description:
			'Denis Villeneuve filmed across Wadi Rum’s towering sandstone massifs, sweeping red dunes, and the neighboring Wadi Araba rift valley to bring Frank Herbert’s desert planet Arrakis to life in both Dune (2021) and Dune: Part Two (2024).',
		defaultFilterIds: [
			'dune-logo',
			'dune-prophecy-logo',
			'dune-classic-logo',
			'dune-atreides',
			'dune-harkonnen',
			'dune-bene-gesserit',
			'dune-choam',
			'dune-icon'
		]
	},
	'star-wars': {
		id: 'star-wars',
		title: 'Star Wars',
		shortTitle: 'Star Wars',
		movies: ['Rogue One: A Star Wars Story (2016)', 'Star Wars: The Rise of Skywalker (2019)'],
		worlds: 'Jedha & Pasaana',
		accentColor: '#ca8a04',
		icon: '/svg/jordan/emblems/rebel-alliance.svg',
		iconClass: 'h-full w-full object-contain brightness-0 invert',
		description:
			'Lucasfilm returned twice to Wadi Rum — portraying the holy desert moon Jedha in Rogue One (2016) and the festival world Pasaana in The Rise of Skywalker (2019).',
		defaultFilterIds: [
			'star-wars-logo',
			'star-wars-rogue-one',
			'star-wars-rebel',
			'star-wars-partisans',
			'star-wars-empire',
			'star-wars-resistance',
			'star-wars-first-order',
			'star-wars-jedi',
			'star-wars-sith-eternal',
			'star-wars-republic',
			'star-wars-crimson-dawn',
			'star-wars-cis',
			'star-wars-mandalorian'
		]
	},
	'the-martian': {
		id: 'the-martian',
		title: 'The Martian',
		shortTitle: 'The Martian',
		movies: ['The Martian (2015)'],
		worlds: 'Mars',
		accentColor: '#ea580c',
		icon: '/svg/jordan/emblems/ares-iii.png',
		iconClass: 'h-full w-full object-cover',
		description:
			'Ridley Scott used Wadi Rum’s iron-rich red sand plains and dramatic escarpments for the exterior surface of Acidalia Planitia on Mars where Mark Watney fights to survive.',
		defaultFilterIds: [
			'martian-logo',
			'martian-ares-iii',
			'martian-nasa-meatball',
			'martian-nasa',
			'martian-jpl',
			'martian-cnsa'
		]
	},
	alien: {
		id: 'alien',
		title: 'Alien / Prometheus',
		shortTitle: 'Prometheus',
		movies: ['Prometheus (2012)'],
		worlds: 'LV-223',
		accentColor: '#0d9488',
		icon: '/svg/jordan/emblems/weyland-yutani.svg',
		iconClass: 'h-full w-full object-contain',
		description:
			'The barren valleys and sheer canyon walls of Wadi Rum stood in for the primordial moon LV-223 in Ridley Scott’s Prometheus (2012).',
		defaultFilterIds: [
			'prometheus-logo',
			'alien-uscss-prometheus',
			'alien-weyland',
			'alien-weyland-yutani',
			'alien-uscss-nostromo'
		]
	},
	'star-trek': {
		id: 'star-trek',
		title: 'Star Trek',
		shortTitle: 'Star Trek',
		movies: ['Star Trek: Discovery (2017 TV · S1E1)'],
		worlds: 'Crepusculan World',
		accentColor: '#0284c7',
		icon: '/svg/jordan/emblems/star-trek-delta.svg',
		iconClass: 'h-full w-full object-contain',
		description:
			'Star Trek: Discovery opened its series premiere "The Vulcan Hello" on location in Wadi Rum, standing in for the arid Crepusculan homeworld where Burnham and Georgiou trace a Starfleet delta in the sand.',
		defaultFilterIds: [
			'star-trek-discovery-logo',
			'star-trek-delta',
			'starfleet-command',
			'star-trek-ufp'
		]
	},
	'mars-classics': {
		id: 'mars-classics',
		title: 'Mars Classics',
		shortTitle: 'Mars Films',
		movies: ['Mission to Mars (2000)', 'Red Planet (2000)', 'The Last Days on Mars (2013)'],
		worlds: 'Mars',
		accentColor: '#c2410c',
		icon: '/svg/jordan/emblems/mars-symbol.svg',
		iconClass: 'h-full w-full object-contain brightness-0 invert',
		description:
			'Before The Martian, three sci-fi features — Mission to Mars (2000), Red Planet (2000), and The Last Days on Mars (2013) — turned Wadi Rum’s iron-oxide valleys into Hollywood’s quintessential Mars.',
		defaultFilterIds: [
			'mars-symbol',
			'martian-nasa-meatball',
			'martian-nasa',
			'martian-jpl',
			'martian-cnsa'
		]
	},
	transformers: {
		id: 'transformers',
		title: 'Transformers',
		shortTitle: 'Transformers',
		movies: ['Transformers: Revenge of the Fallen (2009)'],
		worlds: 'Tomb of the Primes',
		accentColor: '#2563eb',
		icon: '/svg/jordan/emblems/autobot-logo.svg',
		iconClass: 'h-full w-full object-contain brightness-0 invert',
		description:
			'Supported by the Royal Jordanian Air Force, Michael Bay filmed desert canyon and ancient Primes sequences across Jordan’s sandstone peaks including Wadi Rum and Petra.',
		defaultFilterIds: ['transformers-logo', 'transformers-autobot', 'transformers-decepticon']
	},
	'moon-knight': {
		id: 'moon-knight',
		title: 'Moon Knight',
		shortTitle: 'Moon Knight',
		movies: ['Moon Knight (2022 TV · S1E3–E4)'],
		worlds: 'Ammit’s Tomb Desert',
		accentColor: '#6d28d9',
		icon: '/svg/jordan/emblems/moon-knight-logo.png',
		iconClass: 'h-full w-full object-contain',
		description:
			'Marvel Studios filmed a week in Wadi Rum for Moon Knight Episodes 3 and 4, using Jordan’s dramatic escarpments and vast sand flats for Marc Spector and Layla’s desert search for Ammit’s tomb.',
		defaultFilterIds: ['moon-knight-logo', 'jordan-unesco', 'jordan-flag']
	},
	'indiana-jones': {
		id: 'indiana-jones',
		title: 'Indiana Jones',
		shortTitle: 'Indiana Jones',
		movies: ['Indiana Jones and the Last Crusade (1989)'],
		worlds: 'Canyon of the Crescent Moon',
		accentColor: '#b45309',
		icon: '/svg/jordan/emblems/indiana-jones-grail.svg',
		iconClass: 'h-full w-full object-contain',
		description:
			'Steven Spielberg filmed the iconic climax of Indiana Jones and the Last Crusade in Petra, riding through The Siq gorge straight up to Al-Khazneh (The Treasury) as the entrance to the Holy Grail temple.',
		defaultFilterIds: ['indiana-jones-logo', 'indiana-jones-grail']
	},
	jinn: {
		id: 'jinn',
		title: 'Jinn',
		shortTitle: 'Jinn',
		movies: ['Jinn (2019 TV · Netflix)'],
		worlds: 'Ancient Petra',
		accentColor: '#991b1b',
		icon: '/svg/jordan/emblems/jinn-sigil.svg',
		iconClass: 'h-full w-full object-contain',
		description:
			'Netflix’s first Arabic-language original series is a supernatural fantasy filmed across Petra’s ancient monuments, The Siq, desert plateaus, and Amman — where a school trip awakens spirits hidden among the rose-red cliffs.',
		defaultFilterIds: ['jinn-logo', 'jinn-sigil']
	}
};

export const jordanFranchiseList: JordanFranchise[] = Object.values(jordanFranchises);

export const getFranchise = (id: FranchiseId): JordanFranchise => jordanFranchises[id];

export const getJordanCategories = (): CategoryItem[] =>
	jordanFranchiseList.map((franchise) => ({
		id: franchise.id,
		label: franchise.shortTitle,
		sublabel: franchise.worlds,
		icon: franchise.icon,
		iconClass: franchise.iconClass,
		description: `${franchise.movies.join(' · ')} — ${franchise.description}`,
		accentColor: franchise.accentColor
	}));

export const toJordanCategory = (id: FranchiseId): CategoryItem => {
	const franchise = jordanFranchises[id];
	return {
		id: franchise.id,
		label: franchise.shortTitle,
		sublabel: franchise.worlds,
		icon: franchise.icon,
		iconClass: franchise.iconClass,
		description: `${franchise.movies.join(' · ')} — ${franchise.description}`,
		accentColor: franchise.accentColor
	};
};
