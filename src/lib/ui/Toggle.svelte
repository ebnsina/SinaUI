<script lang="ts">
	import { Toggle } from '@ui-sdk/svelte/toggle';
	import type { Snippet } from 'svelte';

	type Props = {
		/** Stays the same in both states: screen readers say whether it is on. */
		label: string;
		pressed?: boolean;
		/** Fills in while it is on. */
		icon?: Snippet;
		/** Shows the icon alone. The label still names it. */
		hideLabel?: boolean;
		size?: 'small' | 'medium' | 'large';
		disabled?: boolean;
	};

	let {
		label,
		pressed = $bindable(false),
		icon,
		hideLabel = false,
		size = 'medium',
		disabled = false
	}: Props = $props();
</script>

<Toggle
	bind:pressed
	{disabled}
	class="kit-button kit-toggle {size} {hideLabel ? 'square' : ''}"
	aria-label={hideLabel ? label : undefined}
>
	{#if icon}<span class="icon" aria-hidden="true">{@render icon()}</span>{/if}
	{#if !hideLabel}{label}{/if}
</Toggle>

<style>
	.icon {
		display: grid;
		transition: scale var(--kit-settle) var(--kit-spring);
	}

	/* The shape fills from its middle, over the outline that is always there. */
	.icon > :global(svg) {
		fill: currentColor;
		fill-opacity: 0;
		transition: fill-opacity var(--kit-fast) var(--kit-ease);
	}

	:global {
		.kit-toggle {
			transition:
				scale var(--kit-press) var(--kit-ease),
				background-color var(--kit-fast) ease,
				border-color var(--kit-fast) ease,
				color var(--kit-fast) ease;
		}

		.kit-button.kit-toggle[aria-pressed='true'] {
			--active: color-mix(in srgb, var(--kit-accent-ink) 8%, var(--kit-accent-fill));

			border-color: transparent;
			background: var(--kit-accent-fill);
			color: var(--kit-accent-ink);
		}

		.kit-toggle[aria-pressed='true'] > .icon > svg {
			fill-opacity: 1;
		}

		.kit-toggle:active:not([data-disabled]) > .icon {
			scale: 0.75;
			transition-duration: var(--kit-press);
		}

		@media (hover: hover) and (pointer: fine) {
			.kit-button.kit-toggle[aria-pressed='true']:hover:not(:disabled) {
				background: var(--active);
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-toggle:active:not([data-disabled]) > .icon {
				scale: 1;
			}
		}
	}
</style>
