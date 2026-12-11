// Lightweight global toast notifications. Module-scoped $state rune, matching
// theme.svelte.ts and i18n/index.svelte.ts.

import { SvelteMap } from 'svelte/reactivity';

export type ToastTone = 'info' | 'ok' | 'warn' | 'bad';

export type ToastItem = {
	id: number;
	message: string;
	tone: ToastTone;
};

let nextId = 1;
let items = $state<ToastItem[]>([]);
const timers = new SvelteMap<number, ReturnType<typeof setTimeout>>();

export function getToasts(): ToastItem[] {
	return items;
}

export function dismissToast(id: number) {
	const timer = timers.get(id);
	if (timer) {
		clearTimeout(timer);
		timers.delete(id);
	}
	items = items.filter((t) => t.id !== id);
}

export function pushToast(message: string, tone: ToastTone = 'info', durationMs = 3000) {
	const id = nextId++;
	items = [...items.slice(-3), { id, message, tone }];
	if (durationMs > 0) {
		timers.set(
			id,
			setTimeout(() => {
				dismissToast(id);
			}, durationMs)
		);
	}
	return id;
}
