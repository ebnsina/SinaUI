<script lang="ts" generics="Value extends number | number[]">
	import { Field, FieldLabel } from '@ui-sdk/svelte/field';
	import {
		Slider,
		SliderControl,
		SliderIndicator,
		SliderThumb,
		SliderTrack,
		SliderValue
	} from '@ui-sdk/svelte/slider';

	type Props = {
		label: string;
		/** A number, or two for a range. */
		value: Value;
		/** Names for the two ends of a range. */
		endLabels?: [string, string];
		min?: number;
		max?: number;
		step?: number;
		format?: Intl.NumberFormatOptions;
		name?: string;
		disabled?: boolean;
	};

	let {
		label,
		value = $bindable(),
		endLabels = ['Lowest', 'Highest'],
		...rest
	}: Props = $props();
</script>

<Field class="kit-field">
	<Slider bind:value class="kit-slider" {...rest}>
		<div class="top">
			<FieldLabel class="kit-label">{label}</FieldLabel>
			<SliderValue class="kit-slider-value" />
		</div>
		<SliderControl class="kit-slider-control">
			<SliderTrack class="kit-slider-track">
				<SliderIndicator class="kit-slider-fill" />
				{#if Array.isArray(value)}
					<SliderThumb class="kit-slider-thumb" index={0} aria-label={endLabels[0]} />
					<SliderThumb class="kit-slider-thumb" index={1} aria-label={endLabels[1]} />
				{:else}
					<SliderThumb class="kit-slider-thumb" />
				{/if}
			</SliderTrack>
		</SliderControl>
	</Slider>
</Field>

<style>
	.top {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}

	:global {
		.kit-slider {
			display: grid;
			gap: 0.125rem;
			width: 100%;
		}

		.kit-slider-value {
			color: var(--kit-ink-muted);
			font-size: 0.875rem;
			font-variant-numeric: tabular-nums;
		}

		/* As tall as a finger, while the track stays thin. */
		.kit-slider-control {
			display: flex;
			align-items: center;
			height: var(--kit-height);
			/* Half a thumb, so both ends line up with the label. */
			padding: 0 0.625rem;
			cursor: pointer;
			touch-action: pan-y;
			-webkit-tap-highlight-color: transparent;
		}

		.kit-slider-track {
			position: relative;
			width: 100%;
			height: 4px;
			border-radius: var(--kit-radius-mark);
			background: var(--kit-line);
		}

		.kit-slider-fill {
			height: 100%;
			border-radius: inherit;
			background: var(--kit-accent-edge);
		}

		.kit-slider-thumb {
			box-sizing: border-box;
			width: 1.25rem;
			height: 1.25rem;
			border: 2px solid var(--kit-accent-edge);
			border-radius: var(--kit-radius-small);
			background: var(--kit-surface);
			box-shadow: none;
			transition: scale var(--kit-settle) var(--kit-spring);
		}

		.kit-slider-thumb[data-dragging] {
			z-index: 1;
			scale: 1.25;
		}

		.kit-slider-thumb:is(:focus-visible, :has(:focus-visible)) {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		/* The thumb around it draws the ring. */
		.kit-slider-thumb input {
			outline: none;
		}

		.kit-slider[data-disabled] {
			opacity: 0.5;
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-slider-thumb {
				transition: none;
			}
		}
	}
</style>
