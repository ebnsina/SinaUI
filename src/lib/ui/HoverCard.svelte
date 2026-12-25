<script lang="ts">
	import type { Snippet } from 'svelte';
	import { HoverCard, HoverCardContent, HoverCardTrigger } from '@ui-sdk/svelte/hover-card';

	type Props = {
		/** Where the link goes. Phones go straight there, so the card only repeats what is on that page. */
		href: string;
		/** The link. */
		children: Snippet;
		card: Snippet;
		side?: 'top' | 'right' | 'bottom' | 'left';
	};

	let { href, children, card, side = 'top' }: Props = $props();
</script>

<HoverCard>
	<HoverCardTrigger {href} class="kit-hover-link">{@render children()}</HoverCardTrigger>
	<HoverCardContent class="kit-hover-card" {side} sideOffset={8}>{@render card()}</HoverCardContent>
</HoverCard>

<style>
	:global {
		.kit-hover-link {
			border-radius: var(--kit-radius-mark);
			color: inherit;
			font-weight: 500;
			text-decoration: underline;
			text-decoration-color: var(--kit-control);
			text-underline-offset: 0.25em;
		}

		.kit-hover-link:focus-visible {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		.kit-hover-link:is(:hover, [data-open]) {
			text-decoration-color: currentColor;
		}

		.kit-hover-card {
			box-sizing: border-box;
			width: min(18rem, calc(100vw - 2rem));
			max-width: none;
			padding: 1rem;
			border: 1px solid var(--kit-line);
			border-radius: var(--kit-radius-layer);
			background: var(--kit-surface);
			box-shadow: var(--kit-shadow);
			color: var(--kit-ink);
			font-size: 0.875rem;
			line-height: 1.25rem;
			transform-origin: var(--transform-origin);
			transition:
				opacity var(--kit-fast) var(--kit-ease),
				translate var(--kit-settle) var(--kit-spring),
				scale var(--kit-settle) var(--kit-spring);
		}

		.kit-hover-card:is([data-starting-style], [data-ending-style]) {
			opacity: 0;
			translate: 0 0.375rem;
			scale: 0.96;
		}

		.kit-hover-card[data-side='bottom']:is([data-starting-style], [data-ending-style]) {
			translate: 0 -0.375rem;
		}

		.kit-hover-card:is([data-side='left'], [data-side='right']):is(
				[data-starting-style],
				[data-ending-style]
			) {
			translate: none;
		}

		.kit-hover-card[data-ending-style] {
			transition-duration: var(--kit-press);
			transition-timing-function: var(--kit-ease);
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-hover-card:is([data-starting-style], [data-ending-style]) {
				translate: none !important;
				scale: 1;
			}
		}
	}
</style>
