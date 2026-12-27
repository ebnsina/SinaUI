<script lang="ts">
	import type { Snippet } from 'svelte';
	import {
		SegmentedControl,
		SegmentedControlIndicator,
		SegmentedControlItem
	} from '@ui-sdk/svelte/segmented-control';

	type Option = {
		value: string;
		label: string;
		icon?: Snippet;
		/** Shows only the icon. The label still names it. */
		square?: boolean;
		disabled?: boolean;
	};
	type Props = {
		/** Names the control for screen readers. */
		label: string;
		options: Option[];
		value?: string | null;
		/** Fills the width, with every part the same. */
		wide?: boolean;
		name?: string;
		disabled?: boolean;
	};

	let {
		label,
		options,
		value = $bindable(options[0]?.value ?? null),
		wide = false,
		...rest
	}: Props = $props();

	// Arrow keys choose too, and can repeat many times a second.
	let instant = $state(false);
</script>

<SegmentedControl
	bind:value
	aria-label={label}
	class={['kit-segments', wide && 'wide']}
	data-instant={instant || undefined}
	onValueChange={(_, details) => (instant = details.source === 'keyboard')}
	{...rest}
>
	<SegmentedControlIndicator class="kit-segments-mark" />
	{#each options as option (option.value)}
		<SegmentedControlItem
			value={option.value}
			disabled={option.disabled}
			aria-label={option.square ? option.label : undefined}
			class={['kit-segment', option.square && 'square']}
		>
			{@render option.icon?.()}{#if !option.square}{option.label}{/if}
		</SegmentedControlItem>
	{/each}
</SegmentedControl>

<style>
	:global {
		.kit-segments {
			position: relative;
			box-sizing: border-box;
			display: inline-flex;
			gap: 0;
			width: auto;
			max-width: 100%;
			height: auto;
			padding: 3px;
			border: 0;
			border-radius: var(--kit-radius-control);
			background: var(--kit-fill);
		}

		.kit-segments.wide {
			display: flex;
			width: 100%;
		}

		/* Fills the control and is clipped to the choice, so moving it runs no layout. */
		.kit-segments-mark {
			position: absolute;
			inset: 0;
			width: auto;
			height: auto;
			border: 0;
			border-radius: 0;
			background: var(--kit-raised);
			box-shadow: none;
			clip-path: inset(
				var(--segmented-control-indicator-top)
					calc(
						100% - var(--segmented-control-indicator-left) - var(--segmented-control-indicator-width)
					)
					calc(
						100% - var(--segmented-control-indicator-top) -
							var(--segmented-control-indicator-height)
					)
					var(--segmented-control-indicator-left) round max(0px, var(--kit-radius-control) - 3px)
			);
			transition: clip-path var(--kit-settle) var(--kit-spring);
		}

		.kit-segments-mark:not([data-visible]) {
			opacity: 0;
		}

		.kit-segments-mark[data-activation-direction='none'],
		.kit-segments[data-instant] .kit-segments-mark {
			transition: none;
		}

		.kit-segment {
			position: relative;
			box-sizing: border-box;
			display: inline-flex;
			flex: none;
			align-items: center;
			justify-content: center;
			gap: var(--kit-gap);
			height: calc(var(--kit-height) - 6px);
			margin: 0;
			padding: 0 calc(var(--kit-pad) + 0.125rem);
			border: 0;
			border-radius: max(0px, var(--kit-radius-control) - 3px);
			background: transparent;
			box-shadow: none;
			color: var(--kit-ink-muted);
			font: inherit;
			font-size: 0.875rem;
			font-weight: 500;
			white-space: nowrap;
			cursor: pointer;
			-webkit-user-select: none;
			user-select: none;
			touch-action: manipulation;
			-webkit-tap-highlight-color: transparent;
			transition: color var(--kit-fast) ease;
		}

		.wide > .kit-segment {
			flex: 1;
			min-width: 0;
			padding-inline: 0.5rem;
		}

		.kit-segment.square {
			width: calc(var(--kit-height) - 6px);
			padding: 0;
		}

		.kit-segment[data-checked] {
			color: var(--kit-accent-ink);
		}

		.kit-segment[data-disabled] {
			opacity: 0.6;
			cursor: not-allowed;
		}

		.kit-segment:focus-visible {
			outline: none;
		}

		.kit-segments:has(.kit-segment:focus-visible) {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		@media (hover: hover) and (pointer: fine) {
			.kit-segment:hover:not([data-disabled], [data-checked]) {
				color: var(--kit-ink);
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-segments-mark {
				transition: none;
			}
		}
	}
</style>
