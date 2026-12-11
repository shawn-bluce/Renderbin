<script lang="ts">
	// The mark is the favicon, inlined so the sidebar/auth pages need no request.
	let { size = 28, compact = false }: { size?: number; compact?: boolean } = $props();
</script>

<span class="inline-flex items-center gap-2.5">
	<svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" class="shrink-0">
		<rect width="32" height="32" rx="8" fill="var(--inverse)" />
		<path
			d="M12 10l-6 6 6 6M20 10l6 6-6 6"
			fill="none"
			stroke="var(--on-inverse)"
			stroke-width="2.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg>
	{#if !compact}
		<span class="text-base font-semibold tracking-tight text-fg-strong">Renderbin</span>
	{/if}
</span>
