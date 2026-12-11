<script lang="ts">
	import { resolve } from '$app/paths';
	import Icon from '$lib/components/Icon.svelte';
	import type { FileItem } from '$lib/api/files';
	import { formatDeadline, formatTime, fullDate } from '$lib/dates';
	import { downloadName, kindIcon, kindLabel, resUrl } from '$lib/files-ui';
	import { formatSize } from '$lib/format';
	import { t } from '$lib/i18n/index.svelte';

	let {
		file,
		copied = false,
		onclose,
		onCopy,
		onToggleVisibility,
		onEdit,
		onExpiry,
		onRefreshCode,
		onDelete
	}: {
		file: FileItem;
		copied?: boolean;
		onclose: () => void;
		onCopy: (file: FileItem) => void;
		onToggleVisibility: (file: FileItem) => void;
		onEdit: (file: FileItem) => void;
		onExpiry: (file: FileItem) => void;
		onRefreshCode: (file: FileItem) => void;
		onDelete: (file: FileItem) => void;
	} = $props();

	const shareLink = $derived(resUrl(file));
	const previewSrc = $derived(`/res/${encodeURIComponent(file.slug)}`);
	const tags = $derived(
		file.tags
			? file.tags
					.split(',')
					.map((s) => s.trim())
					.filter(Boolean)
			: []
	);
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape') onclose();
	}}
/>

<!-- Backdrop -->
<div
	class="fixed inset-0 z-30 bg-black/40 backdrop-blur-[1px]"
	style="animation: rb-fade 140ms ease-out;"
	onclick={onclose}
	aria-hidden="true"
></div>

<div
	role="dialog"
	aria-modal="true"
	aria-label={file.name}
	class="fixed inset-y-0 right-0 z-40 flex w-full max-w-2xl flex-col border-l border-line bg-surface shadow-2xl shadow-black/30"
	style="animation: rb-pop 160ms ease-out;"
>
	<header class="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
		<div class="flex min-w-0 items-center gap-3">
			<span
				class="flex size-9 shrink-0 items-center justify-center rounded-lg {file.is_public
					? 'bg-ok/12 text-ok'
					: 'bg-raised text-muted'}"
			>
				<Icon icon={kindIcon(file.kind)} width="18" />
			</span>
			<div class="min-w-0">
				<h2 class="truncate text-base font-semibold text-fg-strong">{file.name}</h2>
				<p class="flex items-center gap-2 text-xs text-muted">
					<span class="font-mono">{kindLabel(file.kind)}</span>
					<span>·</span>
					<span class="font-mono">{formatSize(file.size)}</span>
					<span>·</span>
					<span title={fullDate(file.created_at)}>{formatTime(file.created_at)}</span>
				</p>
			</div>
		</div>
		<div class="flex shrink-0 items-center gap-1.5">
			<a
				href={resolve(`/view/${encodeURIComponent(file.slug)}`)}
				target="_blank"
				rel="noopener"
				class="btn btn-soft btn-sm"
			>
				<Icon icon="lucide:external-link" width="13" />
				<span class="max-sm:hidden">{t('drawer.openInView')}</span>
			</a>
			<button
				onclick={onclose}
				title={t('common.close')}
				aria-label={t('common.close')}
				class="btn btn-ghost btn-icon"
			>
				<Icon icon="lucide:x" width="18" />
			</button>
		</div>
	</header>

	<div class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
		<!-- Live sandboxed preview -->
		<div class="flex min-h-[22rem] flex-1 flex-col overflow-hidden rounded-xl border border-line">
			<div
				class="flex items-center justify-between border-b border-line bg-page px-3 py-1.5 text-xs text-muted"
			>
				<span class="font-medium">{t('drawer.previewTitle')}</span>
				<span class="truncate font-mono text-[11px]">{previewSrc}</span>
			</div>
			<iframe
				src={previewSrc}
				title={file.name}
				class="min-h-[19rem] w-full flex-1 border-0 bg-white"
			></iframe>
		</div>

		<!-- Share link & quick controls -->
		<div class="panel flex flex-col gap-3 p-4">
			<div class="flex flex-col gap-1.5">
				<span class="label">{t('drawer.shareLink')}</span>
				<div class="flex items-center gap-2">
					<input
						type="text"
						readonly
						value={shareLink}
						onfocus={(e) => e.currentTarget.select()}
						class="input h-8 min-w-0 flex-1 font-mono text-xs"
					/>
					<button onclick={() => onCopy(file)} class="btn btn-soft btn-sm shrink-0">
						<Icon icon={copied ? 'lucide:check' : 'lucide:copy'} width="13" />
						{copied ? t('settings.copied') : t('settings.copy')}
					</button>
				</div>
			</div>

			<div class="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
				<div class="flex flex-wrap items-center gap-2">
					<button
						role="switch"
						aria-checked={file.is_public}
						onclick={() => onToggleVisibility(file)}
						class="inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors {file.is_public
							? 'border-ok/35 bg-ok/12 text-ok hover:bg-ok/20'
							: 'border-line bg-raised text-muted hover:text-fg'}"
					>
						<span class="size-1.5 rounded-full bg-current"></span>
						{file.is_public ? t('row.public') : t('row.private')}
					</button>
					{#if file.expires_at}
						<span class="chip chip-warn">
							<Icon icon="lucide:clock" width="12" />
							{t('row.expires', { datetime: formatDeadline(file.expires_at) })}
						</span>
					{/if}
					{#each tags as tag (tag)}
						<span class="chip chip-neutral rounded-full px-2">{tag}</span>
					{/each}
				</div>

				<div class="flex items-center gap-3 text-xs text-muted tabular-nums">
					<span
						class="inline-flex items-center gap-1 {file.success_count > 0 ? 'text-ok' : ''}"
						title={t('row.successfulViews')}
					>
						<Icon icon="lucide:check-circle-2" width="13" />{file.success_count}
					</span>
					<span
						class="inline-flex items-center gap-1 {file.code_success_count > 0 ? 'text-warn' : ''}"
						title={t('row.codeViews')}
					>
						<Icon icon="lucide:key-round" width="13" />{file.code_success_count}
					</span>
					<span
						class="inline-flex items-center gap-1 {file.failure_count > 0 ? 'text-bad' : ''}"
						title={t('row.failedViews')}
					>
						<Icon icon="lucide:x-circle" width="13" />{file.failure_count}
					</span>
				</div>
			</div>
		</div>
	</div>

	<footer
		class="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
	>
		<div class="flex items-center gap-1.5">
			<button onclick={() => onEdit(file)} class="btn btn-primary btn-sm">
				<Icon icon="lucide:file-pen" width="14" />
				{t('row.edit')}
			</button>
			<button onclick={() => onExpiry(file)} class="btn btn-soft btn-sm">
				<Icon icon="lucide:clock" width="14" />
				{t('row.setExpiry')}
			</button>
			<button onclick={() => onRefreshCode(file)} class="btn btn-soft btn-sm">
				<Icon icon="lucide:refresh-cw" width="14" />
				{t('row.refreshCode')}
			</button>
			<!-- eslint-disable svelte/no-navigation-without-resolve -- /api/files/[slug]/download is served by the Go backend -->
			<a
				href={`/api/files/${file.slug}/download`}
				download={downloadName(file)}
				class="btn btn-soft btn-sm"
			>
				<Icon icon="lucide:download" width="14" />
				{t('row.downloadSource')}
			</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</div>
		<button onclick={() => onDelete(file)} class="btn btn-ghost btn-sm text-bad hover-bad">
			<Icon icon="lucide:trash-2" width="14" />
			{t('row.delete')}
		</button>
	</footer>
</div>
