import type { Component } from 'svelte';

// Listed here, not in Demo.svelte: a list inside a .svelte file misses files added while `pnpm dev` runs.
const demos = import.meta.glob<Component>('../demos/*.svelte', { import: 'default', eager: true });

export function demoOf(slug: string): Component {
	const demo = demos[`../demos/${slug}.svelte`];
	if (!demo) throw new Error(`No example called ${slug}`);
	return demo;
}
