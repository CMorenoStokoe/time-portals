<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { gibraltarManifest } from '$lib/domains/gibraltar/loadManifest';
	import { jordanManifest } from '$lib/domains/jordan/loadManifest';

	let isColored = $state(false);
	let showContent = $state(false);

	onMount(() => {
		const colorTimer = setTimeout(() => {
			isColored = true;
		}, 250);
		const contentTimer = setTimeout(() => {
			showContent = true;
		}, 650);
		return () => {
			clearTimeout(colorTimer);
			clearTimeout(contentTimer);
		};
	});
</script>

<svelte:head>
	<title>Time Portals — Choose a Destination</title>
</svelte:head>

<div
	class="relative flex h-full w-full flex-col items-center justify-between overflow-y-auto bg-linear-to-b from-stone-950 via-black to-stone-950 px-5 py-8 text-white"
>
	<!-- Subtle ambient glow behind the generic Time Portals logo -->
	<div
		class="pointer-events-none absolute top-14 left-1/2 h-52 w-72 -translate-x-1/2 rounded-full bg-orange-900/30 blur-3xl transition-opacity duration-1000 {isColored
			? 'opacity-100'
			: 'opacity-20'}"
	></div>

	<!-- Generic Time Portals splash logo at top -->
	<header class="relative z-10 flex w-full flex-col items-center pt-6 text-center">
		<img
			src="/svg/logo.svg"
			alt="Time Portals"
			class="h-36 w-auto max-w-full drop-shadow-[0_12px_32px_rgba(254,215,170,0.2)] transition-all duration-1000 {isColored
				? 'scale-100 grayscale-0'
				: 'scale-95 grayscale-100'}"
		/>
		<p
			class="mt-3 text-xs tracking-[0.26em] text-orange-200/80 uppercase transition-all duration-700 {showContent
				? 'translate-y-0 opacity-100'
				: 'translate-y-2 opacity-0'}"
		>
			Choose your portal
		</p>
	</header>

	<!-- Destination selection cards -->
	<main
		class="relative z-10 my-6 flex w-full flex-col gap-4 transition-all duration-700 {showContent
			? 'translate-y-0 opacity-100'
			: 'translate-y-4 opacity-0'}"
	>
		<!-- Gibraltar Card -->
		<a
			href={resolve('/gibraltar')}
			class="group relative flex h-44 w-full flex-col justify-end overflow-hidden rounded-2xl border border-red-500/40 bg-stone-900 p-4 text-left shadow-xl transition-all hover:scale-[1.015] hover:border-red-400 active:scale-[0.985]"
		>
			<img
				src="/media/cc5ab63e94c4c2d4.webp"
				alt="Gibraltar historical scene"
				class="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-500 group-hover:scale-105"
			/>
			<div class="absolute inset-0 bg-linear-to-t from-black via-black/60 to-red-950/30"></div>

			<div class="relative z-10 flex items-start justify-between gap-2">
				<div>
					<div class="mb-1 flex items-center gap-1.5">
						<img src="/svg/logo-gibraltar-xs.svg" alt="Gibraltar" class="h-5 w-auto" />
						<span
							class="rounded-full border border-red-400/50 bg-red-500/25 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-yellow-300 uppercase"
						>
							{gibraltarManifest.length} sites
						</span>
					</div>
					<h2 class="font-display text-2xl font-bold text-white">Gibraltar</h2>
					<p class="mt-0.5 text-xs text-stone-200">
						Historical Time Portals · AI-enhanced views across centuries
					</p>
				</div>
				<span
					class="mt-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-500/90 text-white transition-transform group-hover:translate-x-0.5"
				>
					<icon class="icon" style="font-size: 20px;">arrow_forward</icon>
				</span>
			</div>
		</a>

		<!-- Jordan / Wadi Rum Card -->
		<a
			href={resolve('/jordan')}
			class="group relative flex h-44 w-full flex-col justify-end overflow-hidden rounded-2xl border border-amber-500/40 bg-stone-900 p-4 text-left shadow-xl transition-all hover:scale-[1.015] hover:border-amber-400 active:scale-[0.985]"
		>
			<img
				src="/media/jordan/star-wars-pasaana-valley-film.webp"
				alt="Wadi Rum, Jordan filming location"
				class="absolute inset-0 h-full w-full object-cover opacity-65 transition-transform duration-500 group-hover:scale-105"
			/>
			<div class="absolute inset-0 bg-linear-to-t from-black via-black/60 to-amber-950/25"></div>

			<div class="relative z-10 flex items-start justify-between gap-2">
				<div>
					<div class="mb-1 flex items-center gap-1.5">
						<span
							class="flex h-5 w-5 items-center justify-center rounded-full border border-amber-300/60 bg-amber-600/80 p-0.5"
						>
							<img
								src="/svg/jordan/emblems/house-atreides.svg"
								alt="Arrakis emblem"
								class="h-full w-full object-contain brightness-0 invert"
							/>
						</span>
						<span
							class="rounded-full border border-amber-400/50 bg-amber-500/25 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-amber-200 uppercase"
						>
							{jordanManifest.length} filming spots
						</span>
					</div>
					<h2 class="font-space-title text-xl font-bold text-white">Jordan · Wadi Rum & Petra</h2>
					<p class="mt-0.5 text-xs text-stone-200">
						Space, Sci-Fi & Fantasy Portals · Dune, Star Wars, The Martian, Indiana Jones, Jinn,
						Star Trek, Moon Knight & more
					</p>
				</div>
				<span
					class="mt-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-500 text-black transition-transform group-hover:translate-x-0.5"
				>
					<icon class="icon" style="font-size: 20px;">arrow_forward</icon>
				</span>
			</div>
		</a>
	</main>

	<footer class="relative z-10 pb-2 text-center text-[11px] text-stone-500">
		Tap a destination to explore the map
	</footer>
</div>
