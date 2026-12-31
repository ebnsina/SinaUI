<script lang="ts">
	import type { Snippet } from 'svelte';
	import { AlertDialog } from '@ui-sdk/svelte/alert-dialog';
	import {
		Dialog,
		DialogBackdrop,
		DialogClose,
		DialogContent,
		DialogDescription,
		DialogTitle,
		DialogTrigger
	} from '@ui-sdk/svelte/dialog';
	import { reachable } from './reachable';
	import { words } from './words';

	type Props = {
		trigger: string;
		title: string;
		description?: string;
		open?: boolean;
		children?: Snippet;
		/** Buttons at the bottom right. Use `DialogClose` for ones that close it. */
		actions?: Snippet;
		/** Asks a question that needs an answer: no close button, and pressing outside does nothing. */
		alert?: boolean;
		/** Room for a longer form, with fields side by side. */
		wide?: boolean;
	};

	let {
		trigger,
		title,
		description,
		open = $bindable(false),
		children,
		actions,
		alert = false,
		wide = false
	}: Props = $props();

	/** Both take the same parts inside. */
	const Root = $derived(alert ? AlertDialog : Dialog);
</script>

<Root bind:open>
	<DialogTrigger class="kit-button">{trigger}</DialogTrigger>
	<DialogBackdrop class="kit-dialog-backdrop" />
	<DialogContent class={wide ? 'kit-dialog wide' : 'kit-dialog'}>
		<header>
			<DialogTitle class="kit-dialog-title">{title}</DialogTitle>
			{#if description}
				<DialogDescription class="kit-dialog-description">{description}</DialogDescription>
			{/if}
		</header>
		{#if children}
			<div class="content kit-fade" {@attach reachable}>{@render children()}</div>
		{/if}
		{#if actions}<footer>{@render actions()}</footer>{/if}
		{#if !alert}
			<!-- Last, so opening lands on the first field or button instead. -->
			<DialogClose class="kit-dialog-close kit-touch" aria-label={words.close}>
				<svg viewBox="0 0 24 24" width="1.125rem" height="1.125rem" aria-hidden="true">
					<path d="M18.9991 19L5 5.00098M19 5L5.00092 18.999" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="currentColor" stroke-width="1.5" />
				</svg>
			</DialogClose>
		{/if}
	</DialogContent>
</Root>

<style>
	header {
		display: grid;
		gap: 0.25rem;
	}

	.content {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		min-height: 0;
		/* Room for focus rings, which scrolling would cut off. */
		margin: -4px;
		padding: 4px;
	}

	footer {
		display: flex;
		flex-wrap: wrap;
		justify-content: end;
		gap: 0.5rem;
	}

	:global {
		.kit-dialog-backdrop {
			background: var(--kit-overlay);
			transition: opacity var(--kit-base) var(--kit-ease);
		}

		.kit-dialog-backdrop:is([data-starting-style], [data-ending-style]) {
			opacity: 0;
		}

		.kit-dialog {
			/* Not a grid: iOS stretches one to the full height here. */
			display: flex;
			flex-direction: column;
			gap: 1.25rem;
			box-sizing: border-box;
			width: min(26rem, calc(100vw - 2rem));
			max-width: none;
			max-height: calc(100dvh - 2rem);
			/* The browser centers a dialog with this, but resets like Tailwind's take it away. */
			margin: auto;
			padding: 1.25rem;
			overflow: hidden;
			border: 1px solid var(--kit-line);
			border-radius: var(--kit-radius-panel);
			background: var(--kit-surface);
			box-shadow: var(--kit-shadow);
			color: var(--kit-ink);
			transition:
				opacity var(--kit-base) var(--kit-ease),
				translate var(--kit-settle) var(--kit-spring),
				scale var(--kit-settle) var(--kit-spring);
		}

		.kit-dialog.wide {
			width: min(42rem, calc(100vw - 2rem));
		}

		.kit-dialog:is([data-starting-style], [data-ending-style]) {
			opacity: 0;
			translate: 0 1rem;
			scale: 0.94;
		}

		:is(.kit-dialog, .kit-dialog-backdrop)[data-ending-style] {
			transition-duration: var(--kit-fast);
			transition-timing-function: var(--kit-ease);
		}

		/* The fade would cut the ring off the text itself. */
		.kit-dialog:has(> .content:focus-visible) {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		.kit-dialog > .content:focus-visible {
			outline: none;
		}

		.kit-dialog:has(> .kit-dialog-close) .kit-dialog-title {
			padding-inline-end: 2.25rem;
		}

		/* The parent in the selector keeps a page's own h2 and p styles out. */
		.kit-dialog .kit-dialog-title {
			margin: 0;
			font-size: 1.0625rem;
			font-weight: 700;
			line-height: 1.5rem;
			letter-spacing: -0.014em;
		}

		.kit-dialog .kit-dialog-description {
			margin: 0;
			color: var(--kit-ink-muted);
			font-size: 0.9375rem;
			line-height: 1.5;
			text-wrap: pretty;
		}

		/* The cross is centered on the title's line, as far from the top as from the side.
		   The parent in the selector beats .kit-touch, whichever loads last. */
		.kit-dialog > .kit-dialog-close {
			position: absolute;
			inset: 1rem 1rem auto auto;
			display: grid;
			flex: none;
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

		.kit-dialog-close:focus-visible {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		@media (hover: hover) and (pointer: fine) {
			.kit-dialog-close:hover {
				background: var(--kit-fill);
				color: var(--kit-ink);
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-dialog:is([data-starting-style], [data-ending-style]) {
				translate: none;
				scale: 1;
			}
		}
	}
</style>
