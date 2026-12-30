<script lang="ts">
	import {
		Drawer,
		DrawerBackdrop,
		DrawerClose,
		DrawerContent,
		DrawerDescription,
		DrawerHandle,
		DrawerTitle,
		DrawerTrigger
	} from '@ui-sdk/svelte/drawer';
	import type { Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { reachable } from './reachable';
	import { words } from './words';

	type Props = {
		/** The button that opens it. Leave it out when something else sets `open`. */
		trigger?: string;
		title: string;
		description?: string;
		/** "auto" is a panel at the end, and a sheet from the bottom on phones. */
		side?: 'bottom' | 'start' | 'end' | 'auto';
		/** Where a bottom sheet can rest, as shares of the screen, like [0.5, 1]. */
		stops?: number[];
		/** Names the handle that moves between stops. */
		resizeLabel?: string;
		open?: boolean;
		/** Room for a record or a longer form. For panels at the side. */
		wide?: boolean;
		/** Looks and sizes for the button, like "ghost small". */
		class?: string;
		children?: Snippet;
		/** Buttons at the end. Use `DrawerClose` for ones that close it. */
		actions?: Snippet;
	};

	let {
		trigger,
		title,
		description,
		side = 'end',
		stops,
		resizeLabel = words.resize,
		open = $bindable(false),
		wide = false,
		class: look,
		children,
		actions
	}: Props = $props();

	const phone = new MediaQuery('max-width: 40rem', false);
	const edge = $derived(side === 'auto' ? (phone.current ? 'bottom' : 'end') : side);
	const resting = $derived(edge === 'bottom' ? stops : undefined);
</script>

<Drawer bind:open side={edge} snapPoints={resting}>
	{#if trigger}<DrawerTrigger class={['kit-button', look]}>{trigger}</DrawerTrigger>{/if}
	<DrawerBackdrop class="kit-drawer-backdrop" />
	<DrawerContent class={wide ? 'kit-drawer wide' : 'kit-drawer'} data-stops={resting ? '' : undefined}>
		<header>
			<DrawerTitle class="kit-drawer-title">{title}</DrawerTitle>
			{#if description}
				<DrawerDescription class="kit-drawer-description">{description}</DrawerDescription>
			{/if}
		</header>
		<div class="content kit-fade" {@attach reachable}>{@render children?.()}</div>
		{#if actions}<footer>{@render actions()}</footer>{/if}
		<!-- These come last, so opening lands on the first field or button instead. -->
		{#if resting}
			<DrawerHandle class="kit-drawer-grip kit-touch" aria-label={resizeLabel} />
		{:else if edge === 'bottom'}
			<span class="kit-drawer-grip" aria-hidden="true"></span>
		{/if}
		<DrawerClose class="kit-drawer-close kit-touch" aria-label={words.close}>
			<svg viewBox="0 0 24 24" width="1.125rem" height="1.125rem" aria-hidden="true">
				<path d="M18.9991 19L5 5.00098M19 5L5.00092 18.999" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="currentColor" stroke-width="1.5" />
			</svg>
		</DrawerClose>
	</DrawerContent>
</Drawer>

<style>
	header {
		display: grid;
		gap: 0.25rem;
	}

	.content {
		display: grid;
		/* Its own height first: with a plain 1, Safari squeezes it to nothing in a short sheet. */
		flex: 1 1 auto;
		align-content: start;
		gap: 1rem;
		min-height: 0;
		/* Room for focus rings and for rows as wide as the sheet, which scrolling would cut off. */
		margin: -4px -1.25rem;
		padding: 4px 1.25rem;
	}

	footer {
		display: flex;
		justify-content: end;
		gap: 0.5rem;
	}

	:global {
		.kit-drawer-backdrop {
			background: var(--kit-overlay);
		}

		.kit-drawer {
			box-sizing: border-box;
			display: flex;
			flex-direction: column;
			gap: 1.25rem;
			padding: 1.25rem;
			padding-bottom: max(1.25rem, env(safe-area-inset-bottom));
			border: 0 solid var(--kit-line);
			border-radius: 0;
			background: var(--kit-surface);
			box-shadow: var(--kit-shadow);
			color: var(--kit-ink);
		}

		.kit-drawer:is([data-side='left'], [data-side='right']) {
			width: min(26rem, 100vw - 2.5rem);
			max-width: none;
			height: 100dvh;
			max-height: none;
		}

		.kit-drawer.wide:is([data-side='left'], [data-side='right']) {
			width: min(42rem, 100vw - 2.5rem);
		}

		/* Only the corners and the edge that face the page. */
		.kit-drawer[data-side='right'] {
			border-left-width: 1px;
			border-radius: var(--kit-radius-panel) 0 0 var(--kit-radius-panel);
		}

		.kit-drawer[data-side='left'] {
			border-right-width: 1px;
			border-radius: 0 var(--kit-radius-panel) var(--kit-radius-panel) 0;
		}

		.kit-drawer[data-side='bottom'] {
			width: 100%;
			max-width: 36rem;
			max-height: 85dvh;
			padding-top: 2.25rem;
			border-width: 1px 1px 0;
			border-radius: var(--kit-radius-panel) var(--kit-radius-panel) 0 0;
		}

		/* As tall as its highest stop, however little is in it. */
		.kit-drawer[data-side='bottom'][data-stops] {
			height: calc(100dvh - 3rem);
			max-height: none;
		}

		@media (max-width: 36rem) {
			.kit-drawer[data-side='bottom'] {
				border-inline-width: 0;
			}
		}

		.kit-drawer > .kit-drawer-grip {
			position: absolute;
			inset: 0.375rem auto auto calc(50% - 1.5rem);
			display: grid;
			place-items: center;
			width: 3rem;
			height: 1rem;
			margin: 0;
			padding: 0;
			border: 0;
			border-radius: var(--kit-radius-mark);
			background: none;
			cursor: grab;
		}

		.kit-drawer-grip::before {
			width: 2.25rem;
			height: 4px;
			border-radius: var(--kit-radius-mark);
			background: var(--kit-control);
			opacity: 0.5;
			transition: opacity var(--kit-press) ease;
			content: '';
		}

		.kit-drawer[data-dragging] .kit-drawer-grip {
			cursor: grabbing;
		}

		.kit-drawer[data-dragging] .kit-drawer-grip::before {
			opacity: 1;
		}

		/* The parent in the selector keeps a page's own h2 and p styles out. */
		.kit-drawer .kit-drawer-title {
			margin: 0;
			padding-inline-end: 2.25rem;
			font-size: 1.0625rem;
			font-weight: 700;
			line-height: 1.5rem;
			letter-spacing: -0.014em;
		}

		.kit-drawer .kit-drawer-description {
			margin: 0;
			color: var(--kit-ink-muted);
			font-size: 0.9375rem;
			line-height: 1.5;
			text-wrap: pretty;
		}

		/* Centered on the title's line. The parent in the selector beats .kit-touch, whichever loads last. */
		.kit-drawer > .kit-drawer-close {
			position: absolute;
			inset-block: 1rem auto;
			inset-inline: auto 1rem;
			display: grid;
			place-items: center;
			width: 2rem;
			height: 2rem;
			margin: 0;
			padding: 0;
			border: 0;
			border-radius: var(--kit-radius-small);
			background: transparent;
			color: var(--kit-ink-muted);
			cursor: pointer;
		}

		.kit-drawer[data-side='bottom'] > .kit-drawer-close {
			inset-block-start: 2rem;
		}

		.kit-drawer > :is(.kit-drawer-close, .kit-drawer-grip):focus-visible {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		/* The fade would cut the ring off the text itself. */
		.kit-drawer:has(> .content:focus-visible) {
			outline: var(--kit-ring);
			outline-offset: -4px;
		}

		.kit-drawer > .content:focus-visible {
			outline: none;
		}

		@media (hover: hover) and (pointer: fine) {
			.kit-drawer-close:hover {
				background: var(--kit-fill);
				color: var(--kit-ink);
			}

			.kit-drawer-grip:hover::before {
				opacity: 1;
			}
		}
	}
</style>
