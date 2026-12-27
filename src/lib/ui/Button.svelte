<script lang="ts">
	import { Button } from '@ui-sdk/svelte/button';
	import type { ComponentProps, Snippet } from 'svelte';

	type Props = Omit<ComponentProps<typeof Button>, 'children' | 'render' | 'class'> & {
		/** `danger` is for the button that deletes. */
		variant?: 'solid' | 'outline' | 'soft' | 'ghost' | 'link' | 'danger';
		size?: 'small' | 'medium' | 'large';
		/** For a single icon. Name it with `aria-label`. */
		square?: boolean;
		/** Renders a link that looks like a button. */
		href?: string;
		class?: string;
		children: Snippet;
	};

	let {
		variant = 'solid',
		size = 'medium',
		square = false,
		href,
		class: className,
		children,
		...rest
	}: Props = $props();

	const look = $derived(
		['kit-button kit-action', variant, size, square && 'square', className].filter(Boolean).join(' ')
	);
</script>

{#snippet content()}
	<span class="content">{@render children()}</span>
	<span class="spinner" aria-hidden="true"></span>
{/snippet}

<!-- Return a promise from onclick and the button waits for it, spinner included. -->
{#if href}
	<Button {...rest} class={look}>
		{#snippet render({ props })}<a {...props} {href}>{@render content()}</a>{/snippet}
	</Button>
{:else}
	<Button {...rest} class={look}>{@render content()}</Button>
{/if}

<style>
	.content {
		display: inline-flex;
		align-items: center;
		gap: var(--kit-gap);
		transition:
			opacity var(--kit-fast) var(--kit-ease),
			scale var(--kit-settle) var(--kit-spring);
	}

	/* Lies over the label, so the button keeps its width. */
	.spinner {
		position: absolute;
		inset: 0;
		width: 1rem;
		height: 1rem;
		box-sizing: border-box;
		margin: auto;
		border: 2px solid color-mix(in srgb, currentColor 30%, transparent);
		border-top-color: currentColor;
		border-radius: 50%;
		opacity: 0;
		scale: 0.5;
		transition:
			opacity var(--kit-fast) var(--kit-ease),
			scale var(--kit-settle) var(--kit-spring);
	}

	:global {
		.kit-action {
			position: relative;
		}

		.kit-action[data-pending] {
			cursor: progress;
		}

		.kit-action[data-pending] .content {
			opacity: 0;
			scale: 0.9;
		}

		.kit-action[data-pending] .spinner {
			opacity: 1;
			scale: 1;
			animation: kit-turn 700ms linear infinite;
		}

		@keyframes kit-turn {
			to {
				rotate: 360deg;
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-action :is(.content, .spinner) {
				transition: opacity var(--kit-fast) var(--kit-ease);
			}

			.kit-action[data-pending] .content {
				scale: 1;
			}

			.kit-action[data-pending] .spinner {
				animation-duration: 3s;
			}
		}
	}
</style>
