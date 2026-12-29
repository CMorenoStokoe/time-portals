import type {
	ColorGradeId,
	ColorGradePreset,
	LogoFilterGroupId,
	LogoFilterPreset
} from '$lib/types/camera';
import type { FranchiseId, JordanFilmLocation } from '$lib/types/location';

export const COLOR_GRADES: ColorGradePreset[] = [
	{
		id: 'natural',
		name: 'Natural',
		cssFilter: 'none'
	},
	{
		id: 'arrakis-spice',
		name: 'Arrakis Spice',
		cssFilter: 'contrast(1.08) saturate(1.18) sepia(0.22)',
		tintColor: '#d97706',
		tintAlpha: 0.16,
		vignetteAlpha: 0.34
	},
	{
		id: 'martian-ochre',
		name: 'Martian Ochre',
		cssFilter: 'contrast(1.14) saturate(1.22) sepia(0.28) hue-rotate(-14deg)',
		tintColor: '#c2410c',
		tintAlpha: 0.2,
		vignetteAlpha: 0.38
	},
	{
		id: 'twin-suns',
		name: 'Twin Suns',
		cssFilter: 'contrast(1.06) brightness(1.04) saturate(1.25)',
		tintColor: '#f59e0b',
		tintAlpha: 0.14,
		vignetteAlpha: 0.28
	},
	{
		id: 'deep-space',
		name: 'LV-223',
		cssFilter: 'contrast(1.12) saturate(0.75) brightness(0.95)',
		tintColor: '#0f766e',
		tintAlpha: 0.18,
		vignetteAlpha: 0.42
	}
];

export const getColorGrade = (id: ColorGradeId): ColorGradePreset =>
	COLOR_GRADES.find((g) => g.id === id) ?? COLOR_GRADES[0];

export const LOGO_FILTER_GROUPS: { id: LogoFilterGroupId; label: string }[] = [
	{ id: 'site', label: 'For This Site' },
	{ id: 'all', label: 'All' },
	{ id: 'dune', label: 'Dune' },
	{ id: 'star-wars', label: 'Star Wars' },
	{ id: 'star-trek', label: 'Star Trek' },
	{ id: 'the-martian', label: 'Martian' },
	{ id: 'mars-classics', label: 'Mars Films' },
	{ id: 'alien', label: 'Prometheus' },
	{ id: 'transformers', label: 'Transformers' },
	{ id: 'moon-knight', label: 'Moon Knight' },
	{ id: 'indiana-jones', label: 'Indiana Jones' },
	{ id: 'jinn', label: 'Jinn' },
	{ id: 'jordan', label: 'Jordan' }
];

export const FRANCHISE_PRIMARY_LOGO_ID: Record<FranchiseId, string> = {
	dune: 'dune-logo',
	'star-wars': 'star-wars-logo',
	'the-martian': 'martian-logo',
	alien: 'prometheus-logo',
	'star-trek': 'star-trek-discovery-logo',
	'mars-classics': 'mars-symbol',
	transformers: 'transformers-logo',
	'moon-knight': 'moon-knight-logo',
	'indiana-jones': 'indiana-jones-logo',
	jinn: 'jinn-logo'
};

export const JORDAN_LOGO_FILTERS: LogoFilterPreset[] = [
	// ── DUNE (7) ──────────────────────────────────────────────
	{
		id: 'dune-logo',
		name: 'Dune',
		organization: 'Dune (2021 / Part Two)',
		franchiseId: 'dune',
		movieTitle: 'Dune',
		subtitle: 'Arrakis · Official Title',
		emblemSrc: '/svg/jordan/emblems/dune-logo.png',
		accentColor: '#d97706',
		defaultGrade: 'arrakis-spice',
		defaultLayout: 'cinema',
		stampTagline: 'DUNE · ARRAKIS',
		backdrop: 'none',
		kind: 'title'
	},
	{
		id: 'dune-prophecy-logo',
		name: 'Dune: Prophecy',
		organization: 'Dune: Prophecy (2024 TV)',
		franchiseId: 'dune',
		movieTitle: 'Dune: Prophecy',
		subtitle: 'HBO / Max Series',
		emblemSrc: '/svg/jordan/emblems/dune-prophecy-logo.png',
		accentColor: '#d97706',
		defaultGrade: 'arrakis-spice',
		defaultLayout: 'cinema',
		stampTagline: 'DUNE: PROPHECY · ARRAKIS',
		backdrop: 'none',
		kind: 'title'
	},
	{
		id: 'dune-classic-logo',
		name: 'Dune Serif',
		organization: 'Dune Classic Wordmark',
		franchiseId: 'dune',
		movieTitle: 'Dune',
		subtitle: 'Arrakis · Classic Title',
		emblemSrc: '/svg/jordan/emblems/dune-classic-logo.png',
		accentColor: '#d97706',
		defaultGrade: 'arrakis-spice',
		defaultLayout: 'cinema',
		stampTagline: 'DUNE · DESERT PLANET',
		backdrop: 'none',
		kind: 'title'
	},
	{
		id: 'dune-atreides',
		name: 'Atreides',
		organization: 'House Atreides',
		franchiseId: 'dune',
		movieTitle: 'Dune',
		subtitle: 'Arrakis · Dune (2021)',
		emblemSrc: '/svg/jordan/emblems/house-atreides.svg',
		accentColor: '#d97706',
		defaultGrade: 'arrakis-spice',
		defaultLayout: 'cinema',
		stampTagline: 'HOUSE ATREIDES · ARRAKIS',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'dune-harkonnen',
		name: 'Harkonnen',
		organization: 'House Harkonnen',
		franchiseId: 'dune',
		movieTitle: 'Dune: Part Two',
		subtitle: 'Arrakis · Part Two (2024)',
		emblemSrc: '/svg/jordan/emblems/house-harkonnen.svg',
		accentColor: '#ea580c',
		defaultGrade: 'martian-ochre',
		defaultLayout: 'cinema',
		stampTagline: 'HOUSE HARKONNEN · ARRAKIS',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'dune-bene-gesserit',
		name: 'Bene Gesserit',
		organization: 'Bene Gesserit Sisterhood',
		franchiseId: 'dune',
		movieTitle: 'Dune',
		subtitle: 'Arrakis · Sisterhood Seal',
		emblemSrc: '/svg/jordan/emblems/bene-gesserit.png',
		accentColor: '#9333ea',
		defaultGrade: 'arrakis-spice',
		defaultLayout: 'badge',
		stampTagline: 'BENE GESSERIT · ARRAKIS',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'dune-choam',
		name: 'CHOAM',
		organization: 'CHOAM Combine',
		franchiseId: 'dune',
		movieTitle: 'Dune: Part Two',
		subtitle: 'Spice Combine · Arrakis',
		emblemSrc: '/svg/jordan/emblems/choam.png',
		accentColor: '#ca8a04',
		defaultGrade: 'arrakis-spice',
		defaultLayout: 'badge',
		stampTagline: 'CHOAM · SPICE OPERATIONS',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'dune-icon',
		name: 'Dune D',
		organization: 'Dune Monogram',
		franchiseId: 'dune',
		movieTitle: 'Dune',
		subtitle: 'Arrakis · Monogram Badge',
		emblemSrc: '/svg/jordan/emblems/dune-icon.svg',
		accentColor: '#eab308',
		defaultGrade: 'arrakis-spice',
		defaultLayout: 'badge',
		stampTagline: 'DUNE · WADI RUM',
		backdrop: 'none',
		kind: 'emblem'
	},

	// ── STAR WARS (13) ────────────────────────────────────────
	{
		id: 'star-wars-logo',
		name: 'Star Wars',
		organization: 'Star Wars',
		franchiseId: 'star-wars',
		movieTitle: 'Star Wars',
		subtitle: 'Official Franchise Logo',
		emblemSrc: '/svg/jordan/emblems/star-wars-logo.svg',
		accentColor: '#eab308',
		defaultGrade: 'twin-suns',
		defaultLayout: 'cinema',
		stampTagline: 'STAR WARS · WADI RUM',
		backdrop: 'none',
		kind: 'title'
	},
	{
		id: 'star-wars-rogue-one',
		name: 'Rogue One',
		organization: 'Rogue One: A Star Wars Story',
		franchiseId: 'star-wars',
		movieTitle: 'Rogue One',
		subtitle: 'Jedha · Rogue One (2016)',
		emblemSrc: '/svg/jordan/emblems/rogue-one-logo.png',
		accentColor: '#d97706',
		defaultGrade: 'twin-suns',
		defaultLayout: 'cinema',
		stampTagline: 'ROGUE ONE · JEDHA',
		backdrop: 'none',
		kind: 'title'
	},
	{
		id: 'star-wars-rebel',
		name: 'Rebels',
		organization: 'Rebel Alliance',
		franchiseId: 'star-wars',
		movieTitle: 'Rogue One',
		subtitle: 'Jedha · Rogue One (2016)',
		emblemSrc: '/svg/jordan/emblems/rebel-alliance.svg',
		accentColor: '#eab308',
		defaultGrade: 'twin-suns',
		defaultLayout: 'badge',
		stampTagline: 'REBEL ALLIANCE · JEDHA',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'star-wars-partisans',
		name: 'Partisans',
		organization: 'Saw Gerrera’s Partisans',
		franchiseId: 'star-wars',
		movieTitle: 'Rogue One',
		subtitle: 'Jedha · Rogue One (2016)',
		emblemSrc: '/svg/jordan/emblems/partisans.svg',
		accentColor: '#9c3d24',
		defaultGrade: 'arrakis-spice',
		defaultLayout: 'badge',
		stampTagline: 'PARTISANS · JEDHA MOON',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'star-wars-empire',
		name: 'Empire',
		organization: 'Galactic Empire',
		franchiseId: 'star-wars',
		movieTitle: 'Rogue One',
		subtitle: 'Jedha · Rogue One (2016)',
		emblemSrc: '/svg/jordan/emblems/galactic-empire-light.svg',
		accentColor: '#78716c',
		defaultGrade: 'deep-space',
		defaultLayout: 'cinema',
		stampTagline: 'GALACTIC EMPIRE · JEDHA',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'star-wars-resistance',
		name: 'Resistance',
		organization: 'The Resistance',
		franchiseId: 'star-wars',
		movieTitle: 'The Rise of Skywalker',
		subtitle: 'Pasaana · Ep. IX (2019)',
		emblemSrc: '/svg/jordan/emblems/resistance.svg',
		accentColor: '#dc5f13',
		defaultGrade: 'twin-suns',
		defaultLayout: 'postcard',
		stampTagline: 'THE RESISTANCE · PASAANA',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'star-wars-first-order',
		name: 'First Order',
		organization: 'First Order',
		franchiseId: 'star-wars',
		movieTitle: 'The Rise of Skywalker',
		subtitle: 'Pasaana · Ep. IX (2019)',
		emblemSrc: '/svg/jordan/emblems/first-order.svg',
		accentColor: '#ef4444',
		defaultGrade: 'deep-space',
		defaultLayout: 'badge',
		stampTagline: 'FIRST ORDER · PASAANA',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'star-wars-jedi',
		name: 'Jedi Order',
		organization: 'Jedi Order',
		franchiseId: 'star-wars',
		movieTitle: 'Star Wars',
		subtitle: 'Guardians of Peace',
		emblemSrc: '/svg/jordan/emblems/jedi-order.svg',
		accentColor: '#b91c1c',
		defaultGrade: 'twin-suns',
		defaultLayout: 'badge',
		stampTagline: 'JEDI ORDER · JEDHA',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'star-wars-sith-eternal',
		name: 'Sith Eternal',
		organization: 'Sith Eternal',
		franchiseId: 'star-wars',
		movieTitle: 'The Rise of Skywalker',
		subtitle: 'Exegol · Ep. IX (2019)',
		emblemSrc: '/svg/jordan/emblems/sith-eternal.svg',
		accentColor: '#dc2626',
		defaultGrade: 'martian-ochre',
		defaultLayout: 'badge',
		stampTagline: 'SITH ETERNAL · EP. IX',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'star-wars-republic',
		name: 'Republic',
		organization: 'Galactic Republic',
		franchiseId: 'star-wars',
		movieTitle: 'Star Wars',
		subtitle: 'Old Republic Crest',
		emblemSrc: '/svg/jordan/emblems/galactic-republic.svg',
		accentColor: '#bd3f3d',
		defaultGrade: 'twin-suns',
		defaultLayout: 'badge',
		stampTagline: 'GALACTIC REPUBLIC',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'star-wars-crimson-dawn',
		name: 'Crimson Dawn',
		organization: 'Crimson Dawn Syndicate',
		franchiseId: 'star-wars',
		movieTitle: 'Star Wars',
		subtitle: 'Outer Rim Syndicate',
		emblemSrc: '/svg/jordan/emblems/crimson-dawn.svg',
		accentColor: '#8f7038',
		defaultGrade: 'arrakis-spice',
		defaultLayout: 'badge',
		stampTagline: 'CRIMSON DAWN · OUTER RIM',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'star-wars-cis',
		name: 'Separatists',
		organization: 'Confederacy of Independent Systems',
		franchiseId: 'star-wars',
		movieTitle: 'Star Wars',
		subtitle: 'CIS Hex Emblem',
		emblemSrc: '/svg/jordan/emblems/cis-separatists.svg',
		accentColor: '#9ca3af',
		defaultGrade: 'deep-space',
		defaultLayout: 'badge',
		stampTagline: 'SEPARATIST ALLIANCE',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'star-wars-mandalorian',
		name: 'Mythosaur',
		organization: 'Mandalorian Signet',
		franchiseId: 'star-wars',
		movieTitle: 'Star Wars',
		subtitle: 'Mythosaur Skull Crest',
		emblemSrc: '/svg/jordan/emblems/mandalorian.png',
		accentColor: '#78716c',
		defaultGrade: 'twin-suns',
		defaultLayout: 'badge',
		stampTagline: 'THIS IS THE WAY',
		backdrop: 'none',
		kind: 'emblem'
	},

	// ── THE MARTIAN (6) ───────────────────────────────────────
	{
		id: 'martian-logo',
		name: 'The Martian',
		organization: 'The Martian (2015)',
		franchiseId: 'the-martian',
		movieTitle: 'The Martian',
		subtitle: 'Mars · Official Title',
		emblemSrc: '/svg/jordan/emblems/the-martian-logo.svg',
		accentColor: '#ea580c',
		defaultGrade: 'martian-ochre',
		defaultLayout: 'cinema',
		stampTagline: 'THE MARTIAN · MARS',
		backdrop: 'none',
		kind: 'title'
	},
	{
		id: 'martian-ares-iii',
		name: 'Ares III',
		organization: 'Ares III Mission',
		franchiseId: 'the-martian',
		movieTitle: 'The Martian',
		subtitle: 'Mars · Ares III (2015)',
		emblemSrc: '/svg/jordan/emblems/ares-iii.png',
		accentColor: '#ea580c',
		defaultGrade: 'martian-ochre',
		defaultLayout: 'badge',
		stampTagline: 'ARES III · ACIDALIA PLANITIA',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'martian-nasa-meatball',
		name: 'NASA Seal',
		organization: 'NASA Insignia',
		franchiseId: 'the-martian',
		movieTitle: 'The Martian',
		subtitle: 'Mars · Mission Agency',
		emblemSrc: '/svg/jordan/emblems/nasa-meatball.svg',
		accentColor: '#1d4ed8',
		defaultGrade: 'martian-ochre',
		defaultLayout: 'badge',
		stampTagline: 'NASA · MARS MISSION',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'martian-nasa',
		name: 'NASA Worm',
		organization: 'NASA Wordmark',
		franchiseId: 'the-martian',
		movieTitle: 'The Martian',
		subtitle: 'Mars · The Martian (2015)',
		emblemSrc: '/svg/jordan/emblems/nasa-worm.svg',
		accentColor: '#db362d',
		defaultGrade: 'martian-ochre',
		defaultLayout: 'cinema',
		stampTagline: 'NASA · MARS SURFACE',
		backdrop: 'none',
		kind: 'title'
	},
	{
		id: 'martian-jpl',
		name: 'NASA JPL',
		organization: 'Jet Propulsion Laboratory',
		franchiseId: 'the-martian',
		movieTitle: 'The Martian',
		subtitle: 'Pasadena · Mars Ops',
		emblemSrc: '/svg/jordan/emblems/jpl-logo.svg',
		accentColor: '#dc2626',
		defaultGrade: 'martian-ochre',
		defaultLayout: 'cinema',
		stampTagline: 'JPL · MARS OPERATIONS',
		backdrop: 'none',
		kind: 'title'
	},
	{
		id: 'martian-cnsa',
		name: 'CNSA',
		organization: 'China National Space Administration',
		franchiseId: 'the-martian',
		movieTitle: 'The Martian',
		subtitle: 'Taiyang Shen Rescue',
		emblemSrc: '/svg/jordan/emblems/cnsa-logo.svg',
		accentColor: '#0284c7',
		defaultGrade: 'martian-ochre',
		defaultLayout: 'badge',
		stampTagline: 'CNSA · TAIYANG SHEN',
		backdrop: 'none',
		kind: 'emblem'
	},

	// ── ALIEN / PROMETHEUS (5) ────────────────────────────────
	{
		id: 'prometheus-logo',
		name: 'Prometheus',
		organization: 'Prometheus (2012)',
		franchiseId: 'alien',
		movieTitle: 'Prometheus',
		subtitle: 'LV-223 · Official Title',
		emblemSrc: '/svg/jordan/emblems/prometheus-logo.svg',
		accentColor: '#0d9488',
		defaultGrade: 'deep-space',
		defaultLayout: 'cinema',
		stampTagline: 'PROMETHEUS · LV-223',
		backdrop: 'none',
		kind: 'title'
	},
	{
		id: 'alien-uscss-prometheus',
		name: 'USCSS Prom.',
		organization: 'USCSS Prometheus Crew Patch',
		franchiseId: 'alien',
		movieTitle: 'Prometheus',
		subtitle: 'LV-223 · Expedition Patch',
		emblemSrc: '/svg/jordan/emblems/uscss-prometheus-patch.png',
		accentColor: '#0d9488',
		defaultGrade: 'deep-space',
		defaultLayout: 'badge',
		stampTagline: 'USCSS PROMETHEUS · LV-223',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'alien-weyland',
		name: 'Weyland',
		organization: 'Weyland Corp',
		franchiseId: 'alien',
		movieTitle: 'Prometheus',
		subtitle: 'LV-223 · Prometheus (2012)',
		emblemSrc: '/svg/jordan/emblems/weyland-corp.png',
		accentColor: '#0d9488',
		defaultGrade: 'deep-space',
		defaultLayout: 'cinema',
		stampTagline: 'WEYLAND CORP · LV-223',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'alien-weyland-yutani',
		name: 'W-Y Corp',
		organization: 'Weyland-Yutani Corp',
		franchiseId: 'alien',
		movieTitle: 'Prometheus',
		subtitle: 'LV-223 · Alien Universe',
		emblemSrc: '/svg/jordan/emblems/weyland-yutani.svg',
		accentColor: '#eab308',
		defaultGrade: 'deep-space',
		defaultLayout: 'badge',
		stampTagline: 'WEYLAND-YUTANI · LV-223',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'alien-uscss-nostromo',
		name: 'Nostromo',
		organization: 'USCSS Nostromo Patch',
		franchiseId: 'alien',
		movieTitle: 'Alien Universe',
		subtitle: 'Commercial Towing Vessel',
		emblemSrc: '/svg/jordan/emblems/uscss-nostromo-patch.png',
		accentColor: '#d97706',
		defaultGrade: 'deep-space',
		defaultLayout: 'badge',
		stampTagline: 'USCSS NOSTROMO · 180286',
		backdrop: 'none',
		kind: 'emblem'
	},

	// ── STAR TREK (4) ─────────────────────────────────────────
	{
		id: 'star-trek-discovery-logo',
		name: 'Discovery',
		organization: 'Star Trek: Discovery',
		franchiseId: 'star-trek',
		movieTitle: 'Star Trek: Discovery',
		subtitle: 'S1E1 · The Vulcan Hello',
		emblemSrc: '/svg/jordan/emblems/star-trek-discovery-logo.svg',
		accentColor: '#0284c7',
		defaultGrade: 'twin-suns',
		defaultLayout: 'cinema',
		stampTagline: 'STAR TREK: DISCOVERY',
		backdrop: 'none',
		kind: 'title'
	},
	{
		id: 'star-trek-delta',
		name: 'Starfleet Delta',
		organization: 'Starfleet Command Delta',
		franchiseId: 'star-trek',
		movieTitle: 'Star Trek: Discovery',
		subtitle: 'Crepusculan World · 2256',
		emblemSrc: '/svg/jordan/emblems/star-trek-delta.svg',
		accentColor: '#38bdf8',
		defaultGrade: 'twin-suns',
		defaultLayout: 'badge',
		stampTagline: 'STARFLEET · CREPUSCULAN WORLD',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'starfleet-command',
		name: 'Starfleet Cmd',
		organization: 'Starfleet Command',
		franchiseId: 'star-trek',
		movieTitle: 'Star Trek',
		subtitle: 'Command Seal',
		emblemSrc: '/svg/jordan/emblems/starfleet-command.svg',
		accentColor: '#0284c7',
		defaultGrade: 'twin-suns',
		defaultLayout: 'cinema',
		stampTagline: 'STARFLEET COMMAND',
		backdrop: 'none',
		kind: 'title'
	},
	{
		id: 'star-trek-ufp',
		name: 'Federation',
		organization: 'United Federation of Planets',
		franchiseId: 'star-trek',
		movieTitle: 'Star Trek',
		subtitle: 'Federation Emblem',
		emblemSrc: '/svg/jordan/emblems/ufp-emblem.svg',
		accentColor: '#1d4ed8',
		defaultGrade: 'twin-suns',
		defaultLayout: 'badge',
		stampTagline: 'UNITED FEDERATION OF PLANETS',
		backdrop: 'none',
		kind: 'emblem'
	},

	// ── MARS CLASSICS (1 dedicated + shared space agency badges)
	{
		id: 'mars-symbol',
		name: 'Mars Seal',
		organization: 'Planet Mars Astronomical Symbol',
		franchiseId: 'mars-classics',
		subtitle: 'Mission to Mars · Red Planet · Last Days',
		emblemSrc: '/svg/jordan/emblems/mars-symbol.svg',
		accentColor: '#f97316',
		defaultGrade: 'martian-ochre',
		defaultLayout: 'badge',
		stampTagline: 'MARS SURFACE EXPEDITION',
		backdrop: 'none',
		kind: 'emblem'
	},

	// ── TRANSFORMERS (3) ──────────────────────────────────────
	{
		id: 'transformers-logo',
		name: 'Transformers',
		organization: 'Transformers: Revenge of the Fallen',
		franchiseId: 'transformers',
		movieTitle: 'Transformers: Revenge of the Fallen',
		subtitle: 'Tomb of the Primes (2009)',
		emblemSrc: '/svg/jordan/emblems/transformers-logo.png',
		accentColor: '#2563eb',
		defaultGrade: 'arrakis-spice',
		defaultLayout: 'cinema',
		stampTagline: 'TRANSFORMERS · ROTF',
		backdrop: 'none',
		kind: 'title'
	},
	{
		id: 'transformers-autobot',
		name: 'Autobots',
		organization: 'Autobots',
		franchiseId: 'transformers',
		movieTitle: 'Transformers: Revenge of the Fallen',
		subtitle: 'Autobot Insignia',
		emblemSrc: '/svg/jordan/emblems/autobot-logo.svg',
		accentColor: '#dc2626',
		defaultGrade: 'arrakis-spice',
		defaultLayout: 'badge',
		stampTagline: 'AUTOBOTS · ROLL OUT',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'transformers-decepticon',
		name: 'Decepticons',
		organization: 'Decepticons',
		franchiseId: 'transformers',
		movieTitle: 'Transformers: Revenge of the Fallen',
		subtitle: 'Decepticon Insignia',
		emblemSrc: '/svg/jordan/emblems/decepticon-logo.svg',
		accentColor: '#7c3aed',
		defaultGrade: 'deep-space',
		defaultLayout: 'badge',
		stampTagline: 'DECEPTICONS · WADI RUM',
		backdrop: 'none',
		kind: 'emblem'
	},

	// ── MOON KNIGHT (1) ───────────────────────────────────────
	{
		id: 'moon-knight-logo',
		name: 'Moon Knight',
		organization: 'Moon Knight (Marvel Studios)',
		franchiseId: 'moon-knight',
		movieTitle: 'Moon Knight',
		subtitle: 'Disney+ · S1E3–E4 (2022)',
		emblemSrc: '/svg/jordan/emblems/moon-knight-logo.png',
		accentColor: '#6d28d9',
		defaultGrade: 'arrakis-spice',
		defaultLayout: 'cinema',
		stampTagline: 'MOON KNIGHT · WADI RUM',
		backdrop: 'none',
		kind: 'title'
	},

	// ── INDIANA JONES (2) ─────────────────────────────────────
	{
		id: 'indiana-jones-logo',
		name: 'Indiana Jones',
		organization: 'Indiana Jones and the Last Crusade',
		franchiseId: 'indiana-jones',
		movieTitle: 'Indiana Jones and the Last Crusade',
		subtitle: 'Petra · Official Title (1989)',
		emblemSrc: '/svg/jordan/emblems/indiana-jones-logo.svg',
		accentColor: '#b45309',
		defaultGrade: 'arrakis-spice',
		defaultLayout: 'cinema',
		stampTagline: 'INDIANA JONES · PETRA',
		backdrop: 'none',
		kind: 'title'
	},
	{
		id: 'indiana-jones-grail',
		name: 'Holy Grail',
		organization: 'Grail Temple Crest',
		franchiseId: 'indiana-jones',
		movieTitle: 'Indiana Jones and the Last Crusade',
		subtitle: 'Canyon of the Crescent Moon',
		emblemSrc: '/svg/jordan/emblems/indiana-jones-grail.svg',
		accentColor: '#f59e0b',
		defaultGrade: 'arrakis-spice',
		defaultLayout: 'badge',
		stampTagline: 'CANYON OF THE CRESCENT MOON',
		backdrop: 'none',
		kind: 'emblem'
	},

	// ── JINN (2) ──────────────────────────────────────────────
	{
		id: 'jinn-logo',
		name: 'Jinn',
		organization: 'Jinn (Netflix Series)',
		franchiseId: 'jinn',
		movieTitle: 'Jinn',
		subtitle: 'Petra · Supernatural TV (2019)',
		emblemSrc: '/svg/jordan/emblems/jinn-logo.png',
		accentColor: '#991b1b',
		defaultGrade: 'deep-space',
		defaultLayout: 'cinema',
		stampTagline: 'JINN · ANCIENT PETRA',
		backdrop: 'none',
		kind: 'title'
	},
	{
		id: 'jinn-sigil',
		name: 'Jinn Flame',
		organization: 'Petra Jinn Sigil',
		franchiseId: 'jinn',
		movieTitle: 'Jinn',
		subtitle: 'Smokeless Fire Crest',
		emblemSrc: '/svg/jordan/emblems/jinn-sigil.svg',
		accentColor: '#dc2626',
		defaultGrade: 'deep-space',
		defaultLayout: 'badge',
		stampTagline: 'JINN · PETRA & AMMAN',
		backdrop: 'none',
		kind: 'emblem'
	},

	// ── WADI RUM / JORDAN HERITAGE (3) ────────────────────────
	{
		id: 'jordan-unesco',
		name: 'UNESCO',
		organization: 'UNESCO World Heritage',
		franchiseId: 'jordan',
		subtitle: 'Wadi Rum & Petra · UNESCO',
		emblemSrc: '/svg/jordan/emblems/unesco-world-heritage.svg',
		accentColor: '#78716c',
		defaultGrade: 'natural',
		defaultLayout: 'postcard',
		stampTagline: 'UNESCO WORLD HERITAGE',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'jordan-coat-of-arms',
		name: 'Jordan Arms',
		organization: 'Coat of Arms of Jordan',
		franchiseId: 'jordan',
		subtitle: 'Hashemite Kingdom of Jordan',
		emblemSrc: '/svg/jordan/emblems/jordan-coat-of-arms.png',
		accentColor: '#b91c1c',
		defaultGrade: 'natural',
		defaultLayout: 'postcard',
		stampTagline: 'KINGDOM OF JORDAN',
		backdrop: 'none',
		kind: 'emblem'
	},
	{
		id: 'jordan-flag',
		name: 'Jordan Flag',
		organization: 'Flag of Jordan',
		franchiseId: 'jordan',
		subtitle: 'Wadi Rum · Petra · Jordan',
		emblemSrc: '/svg/jordan/emblems/jordan-flag.svg',
		accentColor: '#15803d',
		defaultGrade: 'natural',
		defaultLayout: 'postcard',
		stampTagline: 'JORDAN · WADI RUM & PETRA',
		backdrop: 'none',
		kind: 'emblem'
	}
];

export const getDefaultFilterForLocation = (location?: JordanFilmLocation): LogoFilterPreset => {
	if (location?.filterIds?.[0]) {
		const explicit = JORDAN_LOGO_FILTERS.find((f) => f.id === location.filterIds![0]);
		if (explicit) return explicit;
	}
	if (location?.franchiseId) {
		const primaryId = FRANCHISE_PRIMARY_LOGO_ID[location.franchiseId];
		const primary = JORDAN_LOGO_FILTERS.find((f) => f.id === primaryId);
		if (primary) return primary;
	}
	return JORDAN_LOGO_FILTERS[0];
};

export const getFiltersForLocation = (location?: JordanFilmLocation): LogoFilterPreset[] => {
	if (!location) return JORDAN_LOGO_FILTERS;
	const explicitIds = location.filterIds ?? [];
	return [...JORDAN_LOGO_FILTERS].sort((a, b) => {
		const aExplicit = explicitIds.indexOf(a.id);
		const bExplicit = explicitIds.indexOf(b.id);
		if (aExplicit !== -1 || bExplicit !== -1) {
			if (aExplicit === -1) return 1;
			if (bExplicit === -1) return -1;
			return aExplicit - bExplicit;
		}
		const rank = (f: LogoFilterPreset) =>
			f.franchiseId === location.franchiseId ? 0 : f.franchiseId === 'jordan' ? 1 : 2;
		return rank(a) - rank(b);
	});
};
