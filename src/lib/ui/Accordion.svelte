<script lang="ts" generics="Item extends { value: string; title: string }">
	import type { Snippet } from 'svelte';
	import {
		Accordion,
		AccordionHeader,
		AccordionItem,
		AccordionPanel,
		AccordionTrigger
	} from '@ui-sdk/svelte/accordion';

	type Props = {
		items: Item[];
		value?: string[];
		multiple?: boolean;
		/** Space at the sides of the words, for use in a card. The lines then reach its edges. */
		padded?: boolean;
		panel: Snippet<[Item]>;
	};

	let { items, value = $bindable([]), multiple = false, padded = false, panel }: Props = $props();
</script>

<Accordion bind:value {multiple} class={['kit-accordion', { padded }]}>
	{#each items as item (item.value)}
		<AccordionItem value={item.value} class="kit-accordion-item">
			<AccordionHeader class="kit-accordion-header">
				<AccordionTrigger class="kit-accordion-trigger">
					{item.title}
					<svg viewBox="0 0 16 16" width="1rem" height="1rem" aria-hidden="true">
						<path d="M3 8h10" />
						<path class="stem" d="M8 3v10" />
					</svg>
				</AccordionTrigger>
			</AccordionHeader>
			<AccordionPanel class="kit-accordion-panel">
				<div class="body">{@render panel(item)}</div>
			</AccordionPanel>
		</AccordionItem>
	{/each}
</Accordion>

<style>
	svg {
		flex: none;
		/* The plus is drawn 3px inside its box. This lines it up with the end of the divider. */
		margin-inline-end: -3px;
		stroke: currentColor;
		stroke-width: 1.5;
		transition: rotate var(--kit-settle) var(--kit-spring);
	}

	.stem {
		transform-origin: center;
		transition: scale var(--kit-settle) var(--kit-spring);
	}

	.body {
		padding: 0 2rem 1.125rem 0;
		color: var(--kit-ink-muted);
		font-size: 0.9375rem;
		line-height: 1.5rem;
		transition:
			translate var(--kit-settle) var(--kit-spring),
			filter var(--kit-base) var(--kit-ease);
	}

	:global {
		.kit-accordion {
			width: 100%;
			max-width: none;
			border: 0;
		}

		.kit-accordion-item {
			border: 0;
		}

		.kit-accordion-item + .kit-accordion-item {
			border-top: 1px solid var(--kit-line);
		}

		.kit-accordion-header {
			margin: 0;
			font: inherit;
		}

		.kit-accordion-trigger {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 1rem;
			width: 100%;
			height: auto;
			padding: 0.875rem 0;
			border: 0;
			border-radius: var(--kit-radius-small);
			background: transparent;
			color: var(--kit-ink);
			font: inherit;
			font-weight: 500;
			text-align: start;
			cursor: pointer;
		}

		.kit-accordion-trigger:focus-visible {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		.kit-accordion.padded .kit-accordion-trigger {
			padding-inline: calc(var(--kit-pad) + 0.5rem);
		}

		/* Inside, or the edge of the card cuts it off. */
		.kit-accordion.padded .kit-accordion-trigger:focus-visible {
			outline-offset: -2px;
		}

		.kit-accordion.padded .body {
			padding-inline: calc(var(--kit-pad) + 0.5rem) calc(var(--kit-pad) + 2.5rem);
		}

		.kit-accordion-trigger[data-open] svg {
			rotate: 180deg;
		}

		.kit-accordion-trigger[data-open] .stem {
			scale: 1 0;
		}

		.kit-accordion-panel {
			height: var(--accordion-panel-height);
			padding: 0;
			overflow: hidden;
			/* Opening and closing share one timing, so swapping answers never makes the list jump. */
			transition:
				height var(--kit-slow) var(--kit-ease),
				opacity var(--kit-base) var(--kit-ease);
		}

		.kit-accordion-panel:is([data-starting-style], [data-ending-style]) {
			height: 0;
			opacity: 0;
		}

		.kit-accordion-panel:is([data-starting-style], [data-ending-style]) .body {
			translate: 0 -0.75rem;
			filter: blur(4px);
		}

		/* An opening panel waits one frame before it moves, so the closing one waits with it. */
		.kit-accordion:has([data-starting-style]) .kit-accordion-panel[data-ending-style] {
			height: var(--accordion-panel-height);
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-accordion-panel {
				transition: opacity var(--kit-fast) var(--kit-ease);
			}

			.kit-accordion :is(svg, .stem, .body) {
				transition: none;
			}

			.kit-accordion-panel:is([data-starting-style], [data-ending-style]) .body {
				translate: none;
				filter: none;
			}
		}
	}
</style>
