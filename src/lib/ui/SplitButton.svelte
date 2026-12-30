<script lang="ts">
	import type { ComponentProps, Snippet } from 'svelte';
	import Button from './Button.svelte';
	import Menu from './Menu.svelte';
	import { words } from './words';

	type Props = {
		/** The main action. */
		label: string;
		/** Sits before the label. */
		icon?: Snippet;
		/** Return a promise and the button waits for it. */
		onclick: ComponentProps<typeof Button>['onclick'];
		/** The other actions, in the menu. */
		items: ComponentProps<typeof Menu>['items'];
		onaction: (value: string) => void;
		/** Names the arrow button for screen readers. */
		moreLabel?: string;
		variant?: 'solid' | 'outline' | 'soft';
		size?: 'small' | 'medium' | 'large';
	};

	let {
		label,
		icon,
		onclick,
		items,
		onaction,
		moreLabel = words.moreOptions,
		variant = 'solid',
		size = 'medium'
	}: Props = $props();
</script>

<div class="split" role="group" aria-label={label}>
	<Button {variant} {size} {onclick}>{@render icon?.()}{label}</Button>
	<Menu label={moreLabel} {items} {onaction} align="end" class="{variant} {size} square">
		{#snippet trigger()}
			<svg class="kit-menu-arrow" viewBox="0 0 24 24" width="1.125rem" height="1.125rem" aria-hidden="true">
				<path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9" />
			</svg>
		{/snippet}
	</Menu>
</div>

<style>
	.split {
		display: inline-flex;
		transition: scale var(--kit-press) var(--kit-ease);
	}

	/* The halves give as one piece, so they never come apart. */
	.split:has(> :global(.kit-button:active:not([data-pending]))) {
		scale: 0.98;
	}

	.split > :global(.kit-button:active:not(:disabled, [data-disabled], [data-pending])) {
		scale: 1;
	}

	.split > :global(.kit-action) {
		border-start-end-radius: 0;
		border-end-end-radius: 0;
	}

	.split > :global([aria-haspopup]) {
		border-start-start-radius: 0;
		border-end-start-radius: 0;
	}

	/* One surface: no borders meet in the middle, only a short line. */
	.split > :global(.kit-action) {
		border-inline-end: 0;
	}

	.split > :global([aria-haspopup]) {
		border-inline-start: 0;
	}

	.split > :global([aria-haspopup])::before {
		content: '';
		position: absolute;
		inset-block: 20%;
		inset-inline-start: 0;
		width: 1px;
		background: currentColor;
		opacity: 0.25;
		transition: opacity var(--kit-press) ease;
	}

	/* The darker half already shows where one ends and the other begins. */
	.split > :global([aria-expanded='true'])::before {
		opacity: 0;
	}

	@media (hover: hover) and (pointer: fine) {
		.split:has(> :global(.kit-button:hover)) > :global([aria-haspopup])::before {
			opacity: 0;
		}
	}

	/* Keeps the ring above the other half. */
	.split > :global(.kit-button:focus-visible) {
		z-index: 1;
	}

	.split > :global(.kit-button) {
		position: relative;
	}

	@media (prefers-reduced-motion: reduce) {
		.split:has(> :global(.kit-button:active)) {
			scale: 1;
		}
	}
</style>
