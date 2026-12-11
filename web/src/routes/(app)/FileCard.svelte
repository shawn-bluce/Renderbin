<script lang="ts">
	// Grid card representation of a file, matching FileRow's callback contract.
	import { resolve } from '$app/paths';
	import Icon from '$lib/components/Icon.svelte';
	import { t } from '$lib/i18n/index.svelte';
	import { formatSize } from '$lib/format';
	import type { FileItem } from '$lib/api/files';
	import { formatTime, fullDate } from '$lib/dates';
	import { downloadName, kindIcon, kindLabel } from '$lib/files-ui';

	let {
		file,
		trashed = false,
		excerpt = null,
		copied = false,
		selected = false,
		onToggleSelect,
		onPreview,
		onCopy,
		onToggleVisibility,
		onEdit,
		onExpiry,
		onRefreshCode,
		onDelete,
		onRestore,
		onDeletePermanent
	}: {
		file: FileItem;
		trashed?: boolean;
		excerpt?: string | null;
		copied?: boolean;
		selected?: boolean;
		onToggleSelect?: (file: FileItem) => void;
		onPreview?: (file: FileItem) => void;
		onCopy: (file: FileItem) => void;
		onToggleVisibility: (file: FileItem) => void;
		onEdit: (file: FileItem) => void;
		onExpiry: (file: FileItem) => void;
		onRefreshCode: (file: FileItem) => void;
		onDelete: (file: FileItem) => void;
		onRestore: (file: FileItem) => void;
		onDeletePermanent: (file: FileItem) => void;
	} = $props();

	let menuOpen = $state(false);
	let menuEl = $state<HTMLDivElement>();

	const tags = $derived(
		file.tags
			? file.tags
					.split(',')
					.map((s) => s.trim())
					.filter(Boolean)
			: []
	);

	function onWindowClick(e: MouseEvent) {
		if (menuOpen && menuEl && !menuEl.contains(e.target as Node)) {
			menuOpen = false;
		}
	}

	function onWindowKeydown(e: KeyboardEvent) {
		if (menuOpen && e.key === 'Escape') {
			menuOpen = false;
		}
	}
</script>

<svelte:window onclick={onWindowClick} onkeydown={onWindowKeydown} />

<li
	class="group relative flex flex-col justify-between gap-3 rounded-xl border bg-surface p-4 shadow-xs transition-all hover:border-line-strong {selected
		? 'border-accent ring-2 ring-accent/20'
		: 'border-line'} {menuOpen ? 'z-20' : ''}"
>
	<div class="flex flex-col gap-2.5">
		<div class="flex items-start justify-between gap-2">
			<div class="flex items-center gap-2.5">
				{#if onToggleSelect}
					<input
						type="checkbox"
						checked={selected}
						onchange={() => onToggleSelect(file)}
						aria-label={file.name}
						class="size-4 shrink-0 cursor-pointer rounded border-line-strong accent-accent"
					/>
				{/if}
				<span
					class="flex size-9 shrink-0 items-center justify-center rounded-lg {file.is_public
						? 'bg-ok/12 text-ok'
						: 'bg-raised text-muted'}"
				>
					<Icon icon={kindIcon(file.kind)} width="18" />
				</span>
				<span
					class="chip {file.kind === 'site' ? 'chip-info' : 'chip-neutral'} font-mono"
					title={t('row.formatTitle', { kind: kindLabel(file.kind) })}
				>
					{kindLabel(file.kind)}
				</span>
			</div>

			{#if !trashed}
				<div class="flex items-center gap-0.5">
					{#if onPreview}
						<button
							onclick={() => onPreview(file)}
							title={t('row.preview')}
							aria-label={t('row.preview')}
							class="btn btn-ghost btn-icon size-7"
						>
							<Icon icon="lucide:panel-right-open" width="15" />
						</button>
					{/if}
					<div class="relative" bind:this={menuEl}>
						<button
							onclick={() => (menuOpen = !menuOpen)}
							title={t('row.moreActions')}
							aria-label={t('row.moreActions')}
							aria-expanded={menuOpen}
							aria-haspopup="menu"
							class="btn btn-ghost btn-icon size-7 {menuOpen ? 'bg-raised text-fg' : ''}"
						>
							<Icon icon="lucide:more-horizontal" width="15" />
						</button>
						{#if menuOpen}
							<div
								role="menu"
								class="absolute right-0 z-30 mt-1.5 w-48 origin-top-right rounded-xl border border-line bg-surface p-1 shadow-xl shadow-black/20"
							>
								<button
									role="menuitem"
									onclick={() => {
										menuOpen = false;
										onEdit(file);
									}}
									class="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-fg transition-colors hover:bg-raised"
								>
									<Icon icon="lucide:file-pen" width="14" class="text-muted" />
									{t('row.edit')}
								</button>
								<!-- eslint-disable svelte/no-navigation-without-resolve -- /api/files/[slug]/download is served by the Go backend, not a SvelteKit route -->
								<a
									href={`/api/files/${file.slug}/download`}
									download={downloadName(file)}
									role="menuitem"
									onclick={() => (menuOpen = false)}
									class="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-fg transition-colors hover:bg-raised"
								>
									<Icon icon="lucide:download" width="14" class="text-muted" />
									{t('row.downloadSource')}
								</a>
								<!-- eslint-enable svelte/no-navigation-without-resolve -->
								<button
									role="menuitem"
									onclick={() => {
										menuOpen = false;
										onExpiry(file);
									}}
									class="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-fg transition-colors hover:bg-raised"
								>
									<Icon icon="lucide:clock" width="14" class="text-muted" />
									{t('row.setExpiry')}
								</button>
								<button
									role="menuitem"
									onclick={() => {
										menuOpen = false;
										onRefreshCode(file);
									}}
									class="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-fg transition-colors hover:bg-raised"
								>
									<Icon icon="lucide:refresh-cw" width="14" class="text-muted" />
									{t('row.refreshCode')}
								</button>
								<div class="my-1 border-t border-line"></div>
								<button
									role="menuitem"
									onclick={() => {
										menuOpen = false;
										onDelete(file);
									}}
									class="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-bad transition-colors hover:bg-bad/12"
								>
									<Icon icon="lucide:trash-2" width="14" />
									{t('row.delete')}
								</button>
							</div>
						{/if}
					</div>
				</div>
			{/if}
		</div>

		<div class="min-w-0">
			{#if trashed}
				<p class="truncate text-[15px] font-medium text-muted" title={file.name}>{file.name}</p>
			{:else}
				<a
					href={resolve(`/view/${encodeURIComponent(file.slug)}`)}
					target="_blank"
					rel="noopener"
					title={file.name}
					class="block truncate text-[15px] font-semibold text-fg-strong transition-colors hover:text-accent hover:underline"
				>
					{file.name}
				</a>
			{/if}
			<p class="mt-1 flex items-center gap-2 text-xs text-muted">
				<span class="font-mono">{formatSize(file.size)}</span>
				<span>·</span>
				<span title={fullDate(file.created_at)}>{formatTime(file.created_at)}</span>
			</p>
		</div>

		{#if excerpt}
			<p class="line-clamp-2 text-xs break-all text-muted">{excerpt}</p>
		{/if}

		{#if tags.length > 0 || file.expires_at || file.max_views != null || (!file.is_public && file.expired_reason)}
			<div class="flex flex-wrap items-center gap-1.5">
				{#if file.expires_at}
					<span class="chip chip-warn">
						<Icon icon="lucide:clock" width="11" />
						{t('row.expires', { datetime: formatTime(file.expires_at) })}
					</span>
				{/if}
				{#if !file.is_public && file.expired_reason}
					<span class="chip chip-bad">
						<Icon icon="lucide:circle-slash" width="11" />
						{file.expired_reason === 'ttl' ? t('row.expiredTtl') : t('row.expiredViews')}
					</span>
				{/if}
				{#each tags.slice(0, 3) as tag (tag)}
					<span class="chip chip-neutral rounded-full px-2">{tag}</span>
				{/each}
				{#if tags.length > 3}
					<span class="text-[11px] text-muted">+{tags.length - 3}</span>
				{/if}
			</div>
		{/if}
	</div>

	<div class="flex items-center justify-between gap-2 border-t border-line pt-3">
		{#if trashed}
			<button onclick={() => onRestore(file)} class="btn btn-soft btn-sm flex-1">
				<Icon icon="lucide:rotate-ccw" width="13" />
				{t('row.restore')}
			</button>
			<button onclick={() => onDeletePermanent(file)} class="btn btn-soft btn-sm hover-bad flex-1">
				<Icon icon="lucide:trash-2" width="13" />
				{t('row.deletePermanent')}
			</button>
		{:else}
			<button
				onclick={() => onCopy(file)}
				title={t('row.copyLink')}
				class="chip chip-neutral h-7 gap-1.5 rounded-lg px-2.5 font-mono transition-colors hover:bg-line/50 hover:text-accent"
			>
				<Icon icon={copied ? 'lucide:check' : 'lucide:copy'} width="12" />
				{file.access_code.length > 10 ? `${file.access_code.slice(0, 8)}…` : file.access_code}
			</button>
			<button
				role="switch"
				aria-checked={file.is_public}
				aria-label={t('row.toggleVisibility', { name: file.name })}
				onclick={() => onToggleVisibility(file)}
				class="inline-flex h-7 items-center justify-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors {file.is_public
					? 'border-ok/35 bg-ok/12 text-ok hover:bg-ok/20'
					: 'border-line bg-raised text-muted hover:text-fg'}"
			>
				<span class="size-1.5 rounded-full bg-current"></span>
				{file.is_public ? t('row.public') : t('row.private')}
			</button>
		{/if}
	</div>
</li>
