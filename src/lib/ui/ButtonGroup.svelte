<script lang="ts">
	import { Toolbar, ToolbarButton } from '@ui-sdk/svelte/toolbar';
	import type { Snippet } from 'svelte';
	import { glide } from './glide';

	type Action = {
		label: string;
		onclick: () => void;
		icon?: Snippet;
		/** Shows only the icon. The label still names it. */
		square?: boolean;
		disabled?: boolean;
	};
	type Props = { label: string; actions: Action[] };

	let { label, actions }: Props = $props();
</script>

<Toolbar aria-label={label} class="kit-group">
	<span class="highlight" aria-hidden="true" {@attach glide('button:hover:not([data-disabled])')}
	></span>
	{#each actions as action (action.label)}
		<ToolbarButton
			class={['kit-group-item', action.square && 'square']}
			aria-label={action.square ? action.label : undefined}
			disabled={action.disabled}
			onclick={action.onclick}
		>
			{@render action.icon?.()}{#if !action.square}{action.label}{/if}
		</ToolbarButton>
	{/each}
</Toolbar>

<style>
	:global(.kit-group) {
		position: relative;
		display: inline-flex;
		gap: 0;
		padding: 3px;
		border: 1px solid var(--kit-line);
		border-radius: var(--kit-radius-control);
		background: var(--kit-surface);
	}

	.highlight {
		position: absolute;
		inset: 0;
		background: var(--kit-fill);
		opacity: 0;
		pointer-events: none;
		transition: opacity var(--kit-fast) var(--kit-ease);
	}

	.highlight:global([data-gliding]) {
		transition:
			clip-path var(--kit-base) var(--kit-ease),
			opacity var(--kit-fast) var(--kit-ease);
	}

	:global(.kit-group-item) {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--kit-gap);
		height: calc(var(--kit-height) - 6px);
		padding: 0 var(--kit-pad);
		border: 0;
		border-radius: max(0px, var(--kit-radius-control) - 4px);
		background: transparent;
		color: var(--kit-ink);
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
		white-space: nowrap;
		cursor: pointer;
		transition: scale var(--kit-press) var(--kit-ease);
	}

	:global(.kit-group-item.square) {
		width: calc(var(--kit-height) - 6px);
		padding: 0;
	}

	/* A short line between two buttons. It goes while either one is lit. */
	:global(.kit-group-item + .kit-group-item)::before {
		position: absolute;
		inset-block: 0.5rem;
		inset-inline-start: 0;
		width: 1px;
		background: var(--kit-line);
		transition: opacity var(--kit-press) ease;
		content: '';
	}

	:global(.kit-group-item:active) {
		scale: 0.97;
	}

	:global(.kit-group-item:focus-visible) {
		z-index: 1;
		outline: var(--kit-ring);
		outline-offset: 2px;
	}

	:global(.kit-group-item[data-disabled]) {
		color: var(--kit-ink-muted);
		opacity: 0.6;
		cursor: not-allowed;
		scale: 1;
	}

	@media (hover: hover) and (pointer: fine) {
		:global(.kit-group-item:hover:not([data-disabled]))::before,
		:global(.kit-group-item:hover:not([data-disabled]) + .kit-group-item)::before {
			opacity: 0;
		}
	}

	@media (hover: none) {
		.highlight {
			display: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.highlight:global([data-gliding]) {
			transition: opacity var(--kit-fast) var(--kit-ease);
		}

		:global(.kit-group-item:active) {
			scale: 1;
		}
	}
</style>
