<script lang="ts">
	import {
		Toast,
		ToastAction,
		ToastClose,
		ToastDescription,
		ToastRegion,
		ToastTitle
	} from '@ui-sdk/svelte/toast';
	import Button from './Button.svelte';
	import { words } from './words';

	type Props = {
		/** How many show at once. The rest wait their turn. */
		maxVisible?: number;
		side?: 'top' | 'bottom';
		/** On phones they always fill the width. */
		align?: 'start' | 'center' | 'end';
		/** What an action's button says after its promise is rejected. */
		retryLabel?: string;
		dismissLabel?: string;
	};

	let {
		maxVisible = 3,
		side = 'bottom',
		align = 'end',
		retryLabel = words.retry,
		dismissLabel = words.dismiss
	}: Props = $props();
</script>

<!-- Render once, in the root layout. Call `toast()` from '@ui-sdk/svelte/toast' anywhere. -->
<ToastRegion class="kit-toasts" {maxVisible} {side} {align}>
	{#snippet children(item)}
		<Toast class="kit-toast">
			<div class="row">
				{#if item.type && item.type !== 'default'}
					<!-- All in one place, so a loading toast can turn into its result. -->
					<span class="mark" aria-hidden="true">
						<span class="ring" data-for="loading"></span>
						<svg viewBox="0 0 24 24" data-for="success">
							<path class="tick" pathLength="1" d="M5 14L8.5 17.5L19 6.5" />
						</svg>
						<svg viewBox="0 0 24 24" data-for="error">
							<circle cx="12" cy="12" r="10" />
							<path d="M15 15L9 9M9 15L15 9" />
						</svg>
						<svg viewBox="0 0 24 24" data-for="warning">
							<path
								d="M13.9248 21H10.0752C5.44476 21 3.12955 21 2.27636 19.4939C1.42317 17.9879 2.60736 15.9914 4.97574 11.9985L6.90057 8.75333C9.17559 4.91778 10.3131 3 12 3C13.6869 3 14.8244 4.91777 17.0994 8.75332L19.0243 11.9985C21.3926 15.9914 22.5768 17.9879 21.7236 19.4939C20.8704 21 18.5552 21 13.9248 21Z"
							/>
							<path d="M12 9V13M12 16.75V16.76" />
						</svg>
						<svg viewBox="0 0 24 24" data-for="info">
							<circle cx="12" cy="12" r="10" />
							<path d="M12 16V12M12 8.25V8.26" />
						</svg>
					</span>
				{/if}
				{#key item.type}
					<div class="body">
						<ToastTitle class="kit-toast-title" />
						{#if item.description}
							<ToastDescription class="kit-toast-description" />
						{/if}
					</div>
				{/key}
				{#if item.action}
					<ToastAction>
						{#snippet render({ props, state, children: label })}
							<Button {...props} variant="outline" size="small" class="kit-toast-action kit-touch">
								{#if state.error}{retryLabel}{:else}{@render label?.(state)}{/if}
							</Button>
						{/snippet}
					</ToastAction>
				{/if}
				<ToastClose class="kit-toast-close kit-touch" aria-label={dismissLabel}>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path d="M18.9991 19L5 5.00098M19 5L5.00092 18.999" />
					</svg>
				</ToastClose>
			</div>
		</Toast>
	{/snippet}
</ToastRegion>

<style>
	/* Everything lines up with the title, however long the text below it gets. */
	.row {
		display: flex;
		align-items: flex-start;
		gap: 0.75rem;
		transition: opacity var(--kit-fast) var(--kit-ease);
	}

	.body {
		display: grid;
		flex: 1;
		gap: 0.125rem;
		min-width: 0;
		overflow-wrap: anywhere;
		transition:
			opacity var(--kit-base) var(--kit-ease),
			filter var(--kit-base) var(--kit-ease),
			translate var(--kit-settle) var(--kit-spring);
	}

	/* New words rise in when a loading toast turns into its result. */
	@starting-style {
		.body {
			opacity: 0;
			filter: blur(3px);
			translate: 0 0.375rem;
		}
	}

	:global([data-starting-style]) .body {
		transition: none;
	}

	.mark {
		display: grid;
		flex: none;
		place-items: center;
		width: 1.125rem;
		height: 1.25rem;
	}

	.mark > * {
		grid-area: 1 / 1;
		width: 1.125rem;
		height: 1.125rem;
		opacity: 0;
		scale: 0.5;
		transition:
			opacity var(--kit-fast) var(--kit-ease),
			scale var(--kit-settle) var(--kit-spring);
	}

	[data-for='error'] {
		color: var(--kit-danger);
	}

	:global([data-type='loading']) [data-for='loading'],
	:global([data-type='success']) [data-for='success'],
	:global([data-type='error']) [data-for='error'],
	:global([data-type='warning']) [data-for='warning'],
	:global([data-type='info']) [data-for='info'] {
		opacity: 1;
		scale: 1;
	}

	svg {
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.tick {
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
	}

	:global([data-type='success']:not([data-starting-style])) .tick {
		stroke-dashoffset: 0;
		transition: stroke-dashoffset var(--kit-slow) var(--kit-ease) var(--kit-press);
	}

	.ring {
		box-sizing: border-box;
		border: 2px solid var(--kit-line);
		border-top-color: currentColor;
		border-radius: 50%;
	}

	:global([data-type='loading']) .ring {
		animation: kit-turn 700ms linear infinite;
	}

	@media (prefers-reduced-motion: reduce) {
		.body,
		.mark > * {
			transition: opacity var(--kit-base) var(--kit-ease);
			scale: 1;
		}

		.tick {
			transition: none !important;
		}

		:global([data-type='loading']) .ring {
			animation-duration: 3s;
		}

		@starting-style {
			.body {
				filter: none;
				translate: none;
			}
		}
	}

	:global {
		.kit-toasts {
			--gap: 0.625rem;
			box-sizing: border-box;
			width: min(22rem, calc(100vw - 2rem));
			height: var(--toast-front-height);
		}

		/* Fills a phone's width, with the same space on both sides. */
		@media (max-width: 30rem) {
			.kit-toasts {
				width: calc(100vw - 2rem);
			}
		}

		.kit-toasts[data-expanded] {
			height: calc(var(--toast-stack-height) + (var(--toast-count) - 1) * var(--gap));
		}

		.kit-toast {
			/* Which way the stack grows from its edge. */
			--grow: -1;
			--y: calc(var(--grow) * var(--toast-index) * 14px);
			position: absolute;
			inset-inline: 0;
			bottom: 0;
			z-index: calc(100 - var(--toast-index));
			display: block;
			box-sizing: border-box;
			width: auto;
			height: var(--toast-height);
			margin: 0;
			padding: 0.875rem 1rem;
			overflow: hidden;
			border: 1px solid var(--kit-line);
			border-radius: var(--kit-radius-layer);
			background: var(--kit-surface);
			box-shadow: var(--kit-shadow);
			color: var(--kit-ink);
			opacity: 1;
			translate: var(--toast-swipe-x, 0px) calc(var(--y) + var(--toast-swipe-y, 0px));
			scale: calc(1 - var(--toast-index) * 0.05);
			transition:
				translate var(--kit-settle) var(--kit-spring),
				scale var(--kit-settle) var(--kit-spring),
				height var(--kit-slow) var(--kit-ease),
				opacity var(--kit-base) var(--kit-ease);
			user-select: none;
		}

		.kit-toasts[data-side='top'] .kit-toast {
			--grow: 1;
			top: 0;
			bottom: auto;
		}

		.kit-toast:not([data-front], [data-expanded]) {
			height: var(--toast-front-height);
		}

		.kit-toast:not([data-front], [data-expanded]) > .row {
			opacity: 0;
		}

		.kit-toast[data-expanded] {
			--y: calc(var(--grow) * (var(--toast-offset) + var(--toast-index) * var(--gap)));
			scale: 1;
		}

		.kit-toast[data-starting-style] {
			opacity: 0;
			transition: none;
		}

		.kit-toast[data-starting-style][data-front] {
			--y: calc(var(--grow) * -100%);
		}

		.kit-toast[data-ending-style] {
			opacity: 0;
			transition-duration: var(--kit-base);
		}

		.kit-toast[data-ending-style][data-front]:not([data-expanded]) {
			--y: calc(var(--grow) * -100%);
		}

		/* A swipe carries on the way it was going. */
		.kit-toast[data-ending-style]:is([data-swipe-direction='left'], [data-swipe-direction='right']) {
			translate: calc(100% + 2rem) var(--y);
			transition-timing-function: var(--kit-ease);
		}

		.kit-toast[data-ending-style][data-swipe-direction='left'] {
			translate: calc(-100% - 2rem) var(--y);
		}

		.kit-toast[data-swiping] {
			transition: none;
		}

		.kit-toast-title {
			font-size: 0.875rem;
			font-weight: 500;
			line-height: 1.25rem;
		}

		.kit-toast-description {
			color: var(--kit-ink-muted);
			font-size: 0.8125rem;
			line-height: 1.25rem;
		}

		/* Taller than the title's line, but centered on it without pushing the toast open. */
		.kit-toast .kit-toast-action {
			flex: none;
			margin-block: calc((1.25rem - var(--kit-height) + 0.5rem) / 2);
			border-radius: var(--kit-radius-small);
		}

		.kit-toast .kit-toast-close {
			display: grid;
			position: relative;
			inset: auto;
			flex: none;
			place-items: center;
			width: 2rem;
			height: 2rem;
			margin: -0.375rem -0.5rem -0.375rem -0.25rem;
			padding: 0;
			border: 0;
			border-radius: var(--kit-radius-small);
			background: transparent;
			color: var(--kit-ink-muted);
			opacity: 1;
			cursor: pointer;
			transition:
				background-color var(--kit-press) ease,
				color var(--kit-press) ease,
				scale var(--kit-press) var(--kit-ease);
		}

		.kit-toast-close:active {
			scale: 0.94;
		}

		@media (hover: hover) and (pointer: fine) {
			.kit-toast .kit-toast-close:hover {
				background: var(--kit-fill);
				color: var(--kit-ink);
			}
		}

		.kit-toast :is(.kit-toast-action, .kit-toast-close):focus-visible,
		.kit-toast:focus-visible {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-toast {
				transition: opacity var(--kit-base) var(--kit-ease);
			}

			.kit-toast:is([data-starting-style], [data-ending-style])[data-front] {
				--y: 0px;
			}
		}
	}
</style>
