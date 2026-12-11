<script lang="ts">
	import Icon from './Icon.svelte';
	import { dismissToast, getToasts, type ToastTone } from '$lib/toast.svelte';
	import { t } from '$lib/i18n/index.svelte';

	const toasts = $derived(getToasts());

	const toneMap: Record<ToastTone, { icon: string; cls: string }> = {
		ok: { icon: 'lucide:check-circle-2', cls: 'border-ok/35 text-ok' },
		warn: { icon: 'lucide:alert-triangle', cls: 'border-warn/35 text-warn' },
		bad: { icon: 'lucide:alert-circle', cls: 'border-bad/35 text-bad' },
		info: { icon: 'lucide:info', cls: 'border-line text-accent' }
	};
</script>

{#if toasts.length > 0}
	<div
		aria-live="polite"
		class="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2 pb-[env(safe-area-inset-bottom)] max-sm:right-0 max-sm:left-0 max-sm:mx-auto max-sm:px-4"
	>
		{#each toasts as toast (toast.id)}
			{@const meta = toneMap[toast.tone]}
			<div
				role="status"
				class="pointer-events-auto flex items-center gap-2.5 rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-fg-strong shadow-xl shadow-black/20 {meta.cls}"
				style="animation: rb-pop 140ms ease-out;"
			>
				<Icon icon={meta.icon} width="16" class="shrink-0" />
				<span class="min-w-0 flex-1 text-fg-strong">{toast.message}</span>
				<button
					onclick={() => dismissToast(toast.id)}
					title={t('common.close')}
					aria-label={t('common.close')}
					class="btn btn-ghost btn-icon size-6 text-muted"
				>
					<Icon icon="lucide:x" width="13" />
				</button>
			</div>
		{/each}
	</div>
{/if}
