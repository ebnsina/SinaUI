<script lang="ts">
	import { Field, FieldLabel } from '@ui-sdk/svelte/field';
	import { TimeInput } from '@ui-sdk/svelte/time-input';
	import FieldMessage from './FieldMessage.svelte';

	type Props = {
		label: string;
		/** Always a 24-hour time like "14:30", whichever clock people see. */
		value?: string | null;
		/** 12 or 24 hours. The language of the page decides by default. */
		clock?: 12 | 24;
		seconds?: boolean;
		/** The earliest and latest time, like "09:00". */
		min?: string;
		max?: string;
		hint?: string;
		error?: string;
		/** The language that decides the clock and the order. The page's own by default. */
		locale?: string;
		name?: string;
		required?: boolean;
		disabled?: boolean;
	};

	let {
		label,
		value = $bindable(null),
		clock,
		seconds = false,
		hint,
		error,
		disabled = false,
		...rest
	}: Props = $props();
</script>

<Field class="kit-field" invalid={error ? true : undefined} {disabled}>
	<FieldLabel class="kit-label">{label}</FieldLabel>
	<div class="kit-box box">
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<circle cx="12" cy="12" r="10" />
			<path d="M12 8V12L14 14" />
		</svg>
		<TimeInput
			bind:value
			hourCycle={clock}
			granularity={seconds ? 'second' : 'minute'}
			class="kit-time"
			{...rest}
		/>
	</div>
	<FieldMessage {hint} {error} />
</Field>

<style>
	svg {
		flex: none;
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: var(--kit-ink-muted);
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	:global {
		.box > .kit-time {
			display: flex;
			flex: 1;
			align-items: center;
			min-width: 0;
			height: calc(var(--kit-height) - 2px);
			padding: 0;
			border: 0;
			outline: none;
			background: transparent;
			box-shadow: none;
			font: inherit;
			font-size: var(--kit-field-text);
			font-variant-numeric: tabular-nums;
		}

		.kit-time > [data-slot='time-input-segment'] {
			box-sizing: content-box;
			min-width: 0;
			padding: 0.125rem 0.25rem;
			border-radius: var(--kit-radius-mark);
			outline: none;
			background: transparent;
			color: var(--kit-ink);
			caret-color: transparent;
			text-align: center;
			transition:
				background-color var(--kit-press) ease,
				color var(--kit-press) ease;
		}

		.kit-time > [data-type='literal'] {
			padding-inline: 0;
			color: var(--kit-ink-muted);
			white-space: pre;
		}

		.kit-time > [data-empty]:not([data-type='literal']) {
			color: var(--kit-ink-muted);
		}

		/* The part that typing goes to. */
		.kit-time > [data-slot='time-input-segment']:focus:not([data-type='literal']) {
			background: var(--kit-accent);
			color: var(--kit-on-accent);
		}

		.box:has(> .kit-time :focus) {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		.box:has(> .kit-time[data-invalid]),
		[data-invalid] > .box:has(> .kit-time) {
			border-color: var(--kit-danger);
			outline-color: var(--kit-danger);
		}

		.box:has(> .kit-time[data-disabled]) {
			opacity: 0.5;
			cursor: not-allowed;
		}
	}
</style>
