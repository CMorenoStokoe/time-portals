<script lang="ts">
	let {
		logoSrc,
		creditText,
		positionClass = 'right-[2%] bottom-[2%]'
	}: {
		logoSrc: string;
		creditText?: string;
		positionClass?: string;
	} = $props();
</script>

<div
	class="pointer-events-none absolute {positionClass} flex items-center gap-1.5 rounded-full bg-black/45 px-2 py-1 backdrop-blur-sm"
>
	<img src={logoSrc} class="h-5 w-auto" alt="Logo" />
	{#if creditText}
		<span class="text-[10px] tracking-wide text-stone-200">{creditText}</span>
	{/if}
</div>
