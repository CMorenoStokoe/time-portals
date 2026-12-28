<script lang="ts">
	import { browser } from '$app/environment';

	const {
		title,
		subtitle,
		shareText,
		shareUrl,
		primarySrc,
		primaryFilename,
		primaryLabel = 'Primary',
		referenceSrc,
		referenceFilename,
		referenceLabel = 'Original',
		customFile,
		customPreviewUrl,
		triggerLabel = 'Share',
		autoOpen = false,
		hideTrigger = false,
		onClose
	}: {
		title: string;
		subtitle: string;
		shareText: string;
		shareUrl: string;
		primarySrc?: string;
		primaryFilename?: string;
		primaryLabel?: string;
		referenceSrc?: string;
		referenceFilename?: string;
		referenceLabel?: string;
		customFile?: File;
		customPreviewUrl?: string;
		triggerLabel?: string;
		autoOpen?: boolean;
		hideTrigger?: boolean;
		onClose?: () => void;
	} = $props();

	let open = $state(false);
	let copied = $state(false);
	let imageChoice = $state<'primary' | 'reference'>('primary');

	$effect(() => {
		if (autoOpen) open = true;
	});

	const hasReference = $derived(Boolean(referenceSrc && !customPreviewUrl));
	const previewSrc = $derived(
		customPreviewUrl
			? customPreviewUrl
			: imageChoice === 'reference' && referenceSrc
				? referenceSrc
				: primarySrc
	);
	const previewFilename = $derived(
		customFile
			? customFile.name
			: imageChoice === 'reference' && referenceFilename
				? referenceFilename
				: (primaryFilename ?? 'time-portals-image.webp')
	);

	const loadImage = (src: string) =>
		new Promise<string>((resolve, reject) => {
			const img = new Image();
			img.src = src;
			img.onload = () => resolve(src);
			img.onerror = reject;
		});

	const socials = $derived([
		{
			name: 'X',
			glyph: 'X',
			className: 'bg-black text-white',
			href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`
		},
		{
			name: 'Facebook',
			glyph: 'f',
			className: 'bg-blue-600 text-white',
			href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`
		},
		{
			name: 'WhatsApp',
			glyph: 'chat',
			className: 'bg-green-500 text-white',
			href: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`
		},
		{
			name: 'Email',
			glyph: 'mail',
			className: 'bg-slate-600 text-white',
			href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${shareText}\n\n${shareUrl}`)}`
		}
	]);

	const canNativeShare = $derived(browser && typeof navigator !== 'undefined' && !!navigator.share);

	async function nativeShare() {
		const shareData: ShareData = { title, text: shareText, url: shareUrl };

		try {
			const fileToShare = customFile
				? customFile
				: previewSrc
					? await fetch(previewSrc)
							.then((r) => r.blob())
							.then((blob) => new File([blob], previewFilename, { type: blob.type }))
					: null;
			if (fileToShare && navigator.canShare?.({ files: [fileToShare] })) {
				shareData.files = [fileToShare];
			}
		} catch {
			// Fall back to link-only share
		}

		try {
			await navigator.share(shareData);
		} catch {
			// User dismissed native share sheet
		}
	}

	async function copyLink() {
		await navigator.clipboard.writeText(shareUrl);
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}

	function close() {
		open = false;
		onClose?.();
	}

	function handleBackdropKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') close();
	}

	function portal(node: HTMLElement) {
		document.body.appendChild(node);
		return () => node.remove();
	}
</script>

{#if !hideTrigger}
	<button
		type="button"
		class="flex h-8 w-8 cursor-pointer flex-col items-center justify-center rounded-full bg-stone-700/90 text-xl text-stone-200 transition-transform hover:scale-105"
		onclick={() => (open = true)}
		aria-label={triggerLabel}
	>
		<icon class="icon" style="font-size: 18px;">share</icon>
	</button>
{/if}

{#if open}
	<div
		{@attach portal}
		class="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center"
		onclick={close}
		onkeydown={handleBackdropKeydown}
		role="button"
		tabindex="0"
		aria-label="Close share sheet"
	>
		<div
			class="w-full max-w-sm rounded-t-3xl bg-stone-900 p-4 sm:rounded-3xl"
			onclick={(event) => event.stopPropagation()}
			onkeydown={(event) => event.stopPropagation()}
			role="dialog"
			aria-modal="true"
			aria-label={title}
			tabindex="-1"
		>
			<header class="flex items-center justify-between pb-4">
				<p class="font-space-title text-sm font-bold text-stone-100">Share</p>
				<button
					type="button"
					class="flex h-8 w-8 cursor-pointer flex-col items-center justify-center rounded-full bg-stone-700 text-stone-200"
					onclick={close}
					aria-label="Close share sheet"
				>
					<icon class="icon" style="font-size: 18px;">close</icon>
				</button>
			</header>

			{#if previewSrc}
				<div class="mb-4 flex flex-col gap-2">
					{#key previewSrc}
						{#await loadImage(previewSrc)}
							<div class="h-44 w-full animate-pulse rounded-xl bg-stone-700"></div>
						{:then src}
							<img {src} alt={subtitle} class="h-44 w-full rounded-xl bg-black/40 object-contain" />
						{:catch}
							<div
								class="flex h-44 w-full items-center justify-center rounded-xl bg-stone-800 text-xs text-stone-400"
							>
								Preview unavailable
							</div>
						{/await}
					{/key}

					{#if hasReference}
						<div class="flex gap-2 self-center rounded-full bg-stone-800 p-1 text-xs">
							<button
								type="button"
								class="cursor-pointer rounded-full px-3 py-1 {imageChoice === 'primary'
									? 'bg-stone-600 text-white'
									: 'text-stone-400'}"
								onclick={() => (imageChoice = 'primary')}
							>
								{primaryLabel}
							</button>
							<button
								type="button"
								class="cursor-pointer rounded-full px-3 py-1 {imageChoice === 'reference'
									? 'bg-stone-600 text-white'
									: 'text-stone-400'}"
								onclick={() => (imageChoice = 'reference')}
							>
								{referenceLabel}
							</button>
						</div>
					{/if}
				</div>
			{/if}

			<p class="pb-4 text-sm text-stone-300">{subtitle}</p>

			<div class="grid grid-cols-4 gap-3 pb-4">
				{#each socials as social (social.name)}
					<a
						href={social.href}
						target="_blank"
						rel="noopener noreferrer external"
						class="flex flex-col items-center gap-1 text-xs text-stone-300"
					>
						<span
							class="flex h-12 w-12 items-center justify-center rounded-full text-lg font-medium {social.className}"
						>
							{#if social.glyph === 'chat' || social.glyph === 'mail'}
								<icon class="icon">{social.glyph}</icon>
							{:else}
								{social.glyph}
							{/if}
						</span>
						{social.name}
					</a>
				{/each}
			</div>

			<button
				type="button"
				class="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-stone-700 py-2 text-sm text-stone-100"
				onclick={copyLink}
			>
				<icon class="icon" style="font-size: 18px;">{copied ? 'check' : 'content_copy'}</icon>
				{copied ? 'Copied!' : 'Copy link'}
			</button>

			{#if canNativeShare}
				<button
					type="button"
					class="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-domain-accent py-2 text-sm font-semibold text-black"
					onclick={nativeShare}
				>
					<icon class="icon" style="font-size: 18px;">ios_share</icon>
					{customFile ? 'Share Photo' : 'More options'}
				</button>
			{/if}
		</div>
	</div>
{/if}
