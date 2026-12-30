<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import { flip } from 'svelte/animate';
	import { prefersReducedMotion } from 'svelte/motion';
	import { scale } from 'svelte/transition';
	import { Toggle, ToggleGroup } from '@ui-sdk/svelte/toggle';
	import GlidingHeight from './GlidingHeight.svelte';
	import { words } from './words';

	type Option = {
		value: string;
		label: string;
		/** The check takes its place while the chip is on. */
		icon?: Snippet;
		/** How many results it stands for. */
		count?: number;
		disabled?: boolean;
	};
	type Props = {
		/** Names the group for screen readers. */
		label: string;
		options: Option[];
		/** The chips that are on. */
		value?: string[];
		/** False lets only one be on. Pressing it again turns it off. */
		multiple?: boolean;
		/** Folds the rest behind a button. Chips that are on stay in view. */
		max?: number;
		moreLabel?: (count: number) => string;
		lessLabel?: string;
		/** Sends the choices with a form. */
		name?: string;
		disabled?: boolean;
	};

	let {
		label,
		options,
		value = $bindable([]),
		multiple = true,
		max = Infinity,
		moreLabel = words.more,
		lessLabel = words.showLess,
		name,
		disabled = false
	}: Props = $props();

	let open = $state(false);
	let gliding = $state(false);
	/** What was on when the rest folded away. So a chip never leaves under the finger that turns it off. */
	let kept = $state(untrack(() => value));

	const folded = $derived(
		options.filter((option, index) => index >= max && !kept.includes(option.value))
	);
	/** One left over fits in the button's own place. */
	const foldable = $derived(folded.length > 1);
	const shown = $derived(
		foldable && !open ? options.filter((option) => !folded.includes(option)) : options
	);
	const items = $derived([
		...shown.map((option) => ({ key: option.value, option })),
		...(foldable ? [{ key: '\0more', option: undefined }] : [])
	]);
	const duration = $derived(prefersReducedMotion.current ? 0 : 240);

	function turn() {
		gliding = !prefersReducedMotion.current;
		if (open) kept = value;
		open = !open;
	}
</script>

<GlidingHeight bind:gliding>
	<ToggleGroup bind:value {multiple} {disabled} aria-label={label} class="kit-chips">
		{#each items as { key, option } (key)}
			<span
				class="item"
				in:scale={{ start: 0.8, duration }}
				out:scale={{ start: 0.8, duration: duration / 1.5 }}
				animate:flip={{ duration }}
			>
				{#if option}
					<Toggle
						value={option.value}
						disabled={option.disabled}
						class={['kit-chip', option.icon && 'with-icon']}
					>
						<svg viewBox="0 0 24 24" width="0.875rem" height="0.875rem" aria-hidden="true">
							<path pathLength="1" d="M5 14L8.5 17.5L19 6.5" />
						</svg>
						{#if option.icon}
							<span class="icon" aria-hidden="true">{@render option.icon()}</span>
						{/if}
						<span class="words">
							{option.label}
							{#if option.count !== undefined}<span class="count">{option.count}</span>{/if}
						</span>
					</Toggle>
				{:else}
					<button type="button" class="kit-chip more" aria-expanded={open} {disabled} onclick={turn}>
						{open ? lessLabel : moreLabel(folded.length)}
					</button>
				{/if}
			</span>
		{/each}
	</ToggleGroup>
</GlidingHeight>
{#if name}
	{#each value as choice (choice)}<input type="hidden" {name} value={choice} {disabled} />{/each}
{/if}

<style>
	.item {
		display: inline-flex;
		max-width: 100%;
	}

	svg {
		position: absolute;
		inset-inline-start: calc(var(--pad) - var(--shift));
		opacity: 0;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition: opacity var(--kit-press) var(--kit-ease);
	}

	/* Fades out whole, and only then winds back. */
	path {
		stroke-dasharray: 1.2;
		stroke-dashoffset: 1.2;
		transition: stroke-dashoffset 0s var(--kit-press);
	}

	.words {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		min-width: 0;
		transition: translate var(--kit-settle) var(--kit-spring);
	}

	.icon {
		display: grid;
		flex: none;
		width: 0.875rem;
		transition:
			opacity var(--kit-fast) var(--kit-ease),
			scale var(--kit-settle) var(--kit-spring);
	}

	.icon :global(svg) {
		width: 0.875rem;
		height: 0.875rem;
	}

	.count {
		color: var(--kit-ink-muted);
		font-variant-numeric: tabular-nums;
	}

	:global {
		.kit-chips {
			display: flex;
			flex-wrap: wrap;
			gap: 0.5rem;
			width: auto;
			min-width: 0;
			margin: 0;
			padding: 0;
			border: 0;
			background: none;
		}

		.kit-chip {
			/* The check and its gap are 1.125rem. The words move over by half, so the chip keeps its width. */
			--pad: 1.125rem;
			--shift: 0.5625rem;
			position: relative;
			box-sizing: border-box;
			display: inline-flex;
			align-items: center;
			gap: 0.375rem;
			width: auto;
			min-width: 0;
			max-width: 100%;
			height: var(--kit-row);
			margin: 0;
			padding: 0 var(--pad);
			border: 1px solid var(--kit-line);
			border-radius: calc(var(--kit-radius-control) * 0.8);
			background: var(--kit-surface);
			color: var(--kit-ink);
			font: inherit;
			font-size: 0.875rem;
			font-weight: 500;
			line-height: 1;
			white-space: nowrap;
			cursor: pointer;
			-webkit-user-select: none;
			user-select: none;
			touch-action: manipulation;
			-webkit-tap-highlight-color: transparent;
			transition:
				scale var(--kit-press) var(--kit-ease),
				background-color var(--kit-press) ease,
				border-color var(--kit-press) ease;
		}

		/* The icon already has the check's place, so nothing moves over. */
		.kit-chip.with-icon {
			--pad: 0.75rem;
			--shift: 0px;
		}

		.kit-chip[data-pressed] {
			border-color: var(--kit-accent-edge);
			background: var(--kit-accent-fill);
			color: var(--kit-accent-ink);

			.words {
				translate: var(--shift);
			}

			.icon {
				opacity: 0;
				scale: 0.5;
			}

			> svg {
				opacity: 1;
				transition-duration: 0s;
			}

			> svg > path {
				stroke-dashoffset: 0;
				transition: stroke-dashoffset var(--kit-base) var(--kit-ease) 60ms;
			}
		}

		[dir='rtl'] .kit-chip[data-pressed] .words {
			translate: calc(var(--shift) * -1);
		}

		.kit-chip.more {
			--pad: 0.75rem;
			color: var(--kit-ink-muted);
		}

		.kit-chip:active:not(:disabled, [data-disabled]) {
			scale: 0.96;
		}

		.kit-chip:focus-visible {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		.kit-chip:is(:disabled, [data-disabled]) {
			opacity: 0.5;
			cursor: not-allowed;
		}

		@media (hover: hover) and (pointer: fine) {
			.kit-chip:hover:not(:disabled, [data-disabled], [data-pressed]) {
				background: var(--kit-fill);
			}

			.kit-chip.more:hover:not(:disabled) {
				color: var(--kit-ink);
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-chip,
			.kit-chip :is(.words, .icon, svg, path) {
				transition: none !important;
			}

			.kit-chip:active:not(:disabled, [data-disabled]) {
				scale: 1;
			}
		}
	}
</style>
