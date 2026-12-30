<script lang="ts">
	import { prefersReducedMotion } from 'svelte/motion';
	import { fly } from 'svelte/transition';
	import { words } from './words';

	type Crumb = { label: string; href: string };
	type Props = {
		/** From the top to this page. */
		crumbs: Crumb[];
		/** Longer trails fold their middle behind a button. */
		max?: number;
		/** Names the trail for screen readers. */
		label?: string;
		moreLabel?: string;
	};

	let { crumbs, max = 4, label = words.breadcrumb, moreLabel = words.breadcrumbMore }: Props = $props();

	const duration = $derived(prefersReducedMotion.current ? 0 : 240);
	let unfolded = $state(false);
	let list: HTMLElement;

	const folded = $derived(!unfolded && crumbs.length > max);
	/** The first one, then the last ones that still fit. */
	const shown = $derived(folded ? [crumbs[0], ...crumbs.slice(1 - max)] : crumbs);

	function unfold() {
		unfolded = true;
		// The button is gone, so focus goes to the first link it was hiding.
		requestAnimationFrame(() => list.querySelectorAll('a')[1]?.focus());
	}
</script>

<nav aria-label={label}>
	<ol bind:this={list}>
		{#each shown as crumb, index (crumb.href)}
			<li in:fly={{ x: -8, duration }} out:fly={{ x: -8, duration: duration / 1.5 }}>
				{#if index}
					<svg viewBox="0 0 24 24" width="0.875rem" height="0.875rem" aria-hidden="true">
						<path d="M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18" />
					</svg>
				{/if}
				<a href={crumb.href} aria-current={index === shown.length - 1 ? 'page' : undefined}>
					{crumb.label}
				</a>
			</li>
			{#if folded && index === 0}
				<li>
					<svg viewBox="0 0 24 24" width="0.875rem" height="0.875rem" aria-hidden="true">
						<path d="M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18" />
					</svg>
					<button type="button" class="kit-touch" aria-label={moreLabel} onclick={unfold}>…</button>
				</li>
			{/if}
		{/each}
	</ol>
</nav>

<style>
	nav {
		min-width: 0;
		max-width: 100%;
	}

	ol {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.25rem;
		margin: 0;
		padding: 0;
		font-size: 0.875rem;
		line-height: 1.5rem;
		list-style: none;
	}

	li {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		min-width: 0;
	}

	svg {
		flex: none;
		fill: none;
		stroke: var(--kit-ink-muted);
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	:global([dir='rtl']) svg {
		scale: -1 1;
	}

	a,
	button {
		padding: 0 0.25rem;
		border: 0;
		border-radius: var(--kit-radius-mark);
		background: transparent;
		color: var(--kit-ink-muted);
		font: inherit;
		text-decoration: none;
		cursor: pointer;
		overflow-wrap: anywhere;
		transition: color var(--kit-press) ease;
	}

	[aria-current] {
		color: var(--kit-ink);
		font-weight: 500;
	}

	a:focus-visible,
	button:focus-visible {
		outline: var(--kit-ring);
		outline-offset: 0;
	}

	@media (hover: hover) and (pointer: fine) {
		a:hover,
		button:hover {
			color: var(--kit-ink);
		}
	}

	@media (pointer: coarse) {
		a {
			padding-block: 0.625rem;
		}
	}
</style>
