<script lang="ts">
	// One row of the file table, for live and trashed files alike.
	import { resolve } from '$app/paths';
	import Icon from '$lib/components/Icon.svelte';
	import { t } from '$lib/i18n/index.svelte';
	import { formatSize } from '$lib/format';
	import type { FileItem } from '$lib/api/files';
	import { formatDeadline, formatTime, fullDate } from '$lib/dates';
	import { downloadName, kindLabel } from '$lib/files-ui';
	import InlineEdit from './InlineEdit.svelte';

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
		onRename,
		onSetTags,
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
		onRename: (file: FileItem, name: string) => Promise<void>;
		onSetTags: (file: FileItem, tags: string) => Promise<void>;
		onEdit: (file: FileItem) => void;
		onExpiry: (file: FileItem) => void;
		onRefreshCode: (file: FileItem) => void;
		onDelete: (file: FileItem) => void;
		onRestore: (file: FileItem) => void;
		onDeletePermanent: (file: FileItem) => void;
	} = $props();

	let editingTitle = $state(false);
	let titleValue = $state('');
	let editingTags = $state(false);
	let tagsValue = $state('');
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

	const badgeStyle = $derived(
		file.kind === 'html'
			? 'bg-accent-bg text-accent'
			: file.kind === 'markdown'
				? 'bg-info-bg text-info'
				: file.kind === 'site'
					? 'bg-warn-bg text-warn'
					: 'bg-raised text-muted'
	);

	const shortKind = $derived(
		file.kind === 'markdown' ? 'MD' : file.kind === 'site' ? 'SITE' : file.kind.toUpperCase()
	);

	function startTitle() {
		titleValue = file.name;
		editingTitle = true;
	}

	async function saveTitle() {
		const name = titleValue.trim();
		editingTitle = false;
		if (name && name !== file.name) await onRename(file, name);
	}

	function startTags() {
		tagsValue = tags.join(',');
		editingTags = true;
	}

	function normalizeTags(value: string): string {
		return [
			...new Set(
				value
					.split(/[,，]/)
					.map((s) => s.trim())
					.filter(Boolean)
			)
		].join(',');
	}

	async function saveTags() {
		const next = normalizeTags(tagsValue);
		editingTags = false;
		if (next !== tags.join(',')) await onSetTags(file, next);
	}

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

<tr class="group {selected ? 'bg-accent-bg/35' : ''} {menuOpen ? 'relative z-20' : ''}">
	<!-- Column 1: File -->
	<td class="w-[40%] max-w-[26rem]">
		<div class="flex min-w-0 items-center gap-3.5">
			{#if onToggleSelect}
				<input
					type="checkbox"
					checked={selected}
					onchange={() => onToggleSelect(file)}
					aria-label={file.name}
					class="size-4 shrink-0 cursor-pointer rounded border-line-strong accent-inverse transition-opacity {selected
						? 'opacity-100'
						: 'sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100'}"
				/>
			{/if}
			<span
				class="flex size-10 shrink-0 items-center justify-center rounded-[10px] font-mono text-[11px] font-medium tracking-[0.02em] {badgeStyle}"
				title={t('row.formatTitle', { kind: kindLabel(file.kind) })}
			>
				{shortKind}
			</span>

			<div class="flex min-w-0 flex-1 flex-col gap-1">
				<div class="flex min-h-5 items-center gap-1.5">
					{#if trashed}
						<span class="truncate text-[15px] font-medium text-muted">{file.name}</span>
					{:else if editingTitle}
						<InlineEdit
							bind:value={titleValue}
							label={t('edit.titleLabel')}
							class="min-w-0 flex-1"
							onsave={saveTitle}
							oncancel={() => (editingTitle = false)}
						/>
					{:else}
						<a
							href={resolve(`/view/${encodeURIComponent(file.slug)}`)}
							target="_blank"
							rel="noopener"
							class="truncate text-[15px] font-medium text-fg-strong transition-colors hover:text-accent hover:underline"
						>
							{file.name}
						</a>
						<button
							onclick={startTitle}
							title={t('row.editTitle')}
							aria-label={t('row.editTitle')}
							class="btn btn-ghost btn-icon size-6 text-faint transition-opacity focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
						>
							<Icon icon="lucide:pencil" width="12" />
						</button>
					{/if}
				</div>

				<div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
					<span class="font-mono" title={t('row.sizeTitle')}>{formatSize(file.size)}</span>
					<span aria-hidden="true">·</span>
					<span class="font-mono" title={fullDate(file.created_at)}
						>{formatTime(file.created_at)}</span
					>
					{#if file.expires_at}
						<span
							class="chip chip-warn"
							title={t('row.expiresTitle', { datetime: fullDate(file.expires_at) })}
						>
							<Icon icon="lucide:clock" width="11" />
							{t('row.expires', { datetime: formatDeadline(file.expires_at) })}
						</span>
					{/if}
					{#if file.max_views != null}
						<span class="chip chip-warn" title={t('row.viewsLeftTitle')}>
							<Icon icon="lucide:eye" width="11" />
							{t('row.viewsLeft', { n: Math.max(0, file.max_views - (file.view_count ?? 0)) })}
						</span>
					{/if}
					{#if !file.is_public && file.expired_reason}
						<span
							class="chip chip-bad"
							title={t('row.expiredTitle', { datetime: fullDate(file.expired_at ?? '') })}
						>
							<Icon icon="lucide:circle-slash" width="11" />
							{file.expired_reason === 'ttl' ? t('row.expiredTtl') : t('row.expiredViews')}
						</span>
					{/if}
					{#if editingTags}
						<InlineEdit
							bind:value={tagsValue}
							label={t('row.editTags')}
							placeholder={t('row.tagsPlaceholder')}
							class="w-48 max-w-full text-xs"
							onsave={saveTags}
							oncancel={() => (editingTags = false)}
						/>
					{:else}
						{#each tags as tag (tag)}
							<span class="chip chip-neutral gap-0.5 rounded-md pl-2">
								{tag}
								{#if !trashed}
									<button
										onclick={() => onSetTags(file, tags.filter((x) => x !== tag).join(','))}
										title={t('row.removeTag', { tag })}
										aria-label={t('row.removeTag', { tag })}
										class="rounded-full p-0.5 text-muted hover:text-bad"
									>
										<Icon icon="lucide:x" width="10" />
									</button>
								{/if}
							</span>
						{/each}
						{#if !trashed}
							<button
								onclick={startTags}
								title={t('row.editTags')}
								class="inline-flex h-[22px] items-center gap-0.5 rounded-md border border-dashed border-line-strong px-2 text-xs text-muted transition-colors hover:border-accent hover:text-accent"
							>
								<Icon icon={tags.length > 0 ? 'lucide:pencil' : 'lucide:plus'} width="10" />
								{t('row.tag')}
							</button>
						{/if}
					{/if}
				</div>

				{#if excerpt}
					<p class="mt-0.5 line-clamp-2 text-xs break-all text-muted">{excerpt}</p>
				{/if}
			</div>
		</div>
	</td>

	<!-- Column 2: Opened -->
	<td class="w-[8%] text-right font-mono text-sm tabular-nums">
		<span class={file.success_count > 0 ? 'font-medium text-fg-strong' : 'text-faint'}>
			{file.success_count}
		</span>
	</td>

	<!-- Column 3: Access code views -->
	<td class="w-[9%] text-right font-mono text-sm tabular-nums">
		<span class={file.code_success_count > 0 ? 'font-medium text-warn' : 'text-faint'}>
			{file.code_success_count}
		</span>
	</td>

	<!-- Column 4: Denied -->
	<td class="w-[8%] text-right font-mono text-sm tabular-nums">
		<span class={file.failure_count > 0 ? 'font-medium text-bad' : 'text-faint'}>
			{file.failure_count}
		</span>
	</td>

	<!-- Column 5: Share link -->
	<td class="w-[14%]">
		{#if !trashed}
			<button
				onclick={() => onCopy(file)}
				title={t('row.copyLink')}
				class="inline-flex h-[34px] items-center gap-2 rounded-lg border border-line bg-surface px-2.5 font-mono text-[13px] text-fg-strong transition-colors hover:border-line-strong hover:bg-surface2"
			>
				<span>/{file.slug}</span>
				<Icon
					icon={copied ? 'lucide:check' : 'lucide:copy'}
					width="14"
					class={copied ? 'text-ok' : 'text-muted'}
				/>
			</button>
		{/if}
	</td>

	<!-- Column 6: Visibility -->
	<td class="w-[11%]">
		{#if !trashed}
			<button
				role="switch"
				aria-checked={file.is_public}
				aria-label={t('row.toggleVisibility', { name: file.name })}
				onclick={() => onToggleVisibility(file)}
				class="inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium whitespace-nowrap transition-colors {file.is_public
					? 'bg-ok-bg text-ok hover:brightness-95'
					: 'bg-raised text-fg hover:bg-line'}"
			>
				<Icon icon={file.is_public ? 'lucide:globe' : 'lucide:lock'} width="13" />
				{file.is_public ? t('row.public') : t('row.private')}
			</button>
		{/if}
	</td>

	<!-- Column 7: Actions -->
	<td class="w-[10%] text-right">
		{#if trashed}
			<div class="inline-flex items-center gap-1.5">
				<button onclick={() => onRestore(file)} class="btn btn-soft btn-sm">
					<Icon icon="lucide:rotate-ccw" width="13" />
					{t('row.restore')}
				</button>
				<button onclick={() => onDeletePermanent(file)} class="btn btn-soft btn-sm hover-bad">
					<Icon icon="lucide:trash-2" width="13" />
					{t('row.deletePermanent')}
				</button>
			</div>
		{:else}
			<div class="inline-flex items-center gap-0.5">
				{#if onPreview}
					<button
						onclick={() => onPreview(file)}
						title={t('row.preview')}
						aria-label={t('row.preview')}
						class="btn btn-ghost btn-icon"
					>
						<Icon icon="lucide:eye" width="17" />
					</button>
				{/if}
				<div class="relative" bind:this={menuEl}>
					<button
						onclick={() => (menuOpen = !menuOpen)}
						title={t('row.moreActions')}
						aria-label={t('row.moreActions')}
						aria-expanded={menuOpen}
						aria-haspopup="menu"
						class="btn btn-ghost btn-icon {menuOpen ? 'bg-raised text-fg-strong' : ''}"
					>
						<Icon icon="lucide:more-horizontal" width="17" />
					</button>
					{#if menuOpen}
						<div
							role="menu"
							class="absolute right-0 z-30 mt-1.5 w-48 origin-top-right rounded-xl border border-line bg-surface p-1 text-left shadow-xl shadow-black/20"
						>
							<button
								role="menuitem"
								onclick={() => {
									menuOpen = false;
									onEdit(file);
								}}
								class="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-fg-strong transition-colors hover:bg-raised"
							>
								<Icon icon="lucide:file-pen" width="14" class="text-muted" />
								{t('row.edit')}
							</button>
							<!-- eslint-disable svelte/no-navigation-without-resolve -- /api/files/[slug]/download is served by the Go backend -->
							<a
								href={`/api/files/${file.slug}/download`}
								download={downloadName(file)}
								role="menuitem"
								onclick={() => (menuOpen = false)}
								class="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-fg-strong transition-colors hover:bg-raised"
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
								class="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-fg-strong transition-colors hover:bg-raised"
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
								class="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-fg-strong transition-colors hover:bg-raised"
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
								class="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-bad transition-colors hover:bg-bad-bg"
							>
								<Icon icon="lucide:trash-2" width="14" />
								{t('row.delete')}
							</button>
						</div>
					{/if}
				</div>
			</div>
		{/if}
	</td>
</tr>
