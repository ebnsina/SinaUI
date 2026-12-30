<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { Field, FieldLabel } from '@ui-sdk/svelte/field';
	import {
		NumberInput,
		NumberInputControl,
		NumberInputDecrement,
		NumberInputGroup,
		NumberInputIncrement
	} from '@ui-sdk/svelte/number-input';
	import RollingNumber from './RollingNumber.svelte';
	import { words } from './words';

	type Props = {
		label: string;
		value?: number | null;
		min?: number;
		max?: number;
		step?: number;
		format?: Intl.NumberFormatOptions;
		/** How digits group, like "en-IN" for 4,20,000. The page's language unless set. */
		locale?: string;
		name?: string;
		disabled?: boolean;
		/** An example, shown while it is empty. */
		placeholder?: string;
	};

	let { label, value = $bindable(null), placeholder, ...rest }: Props = $props();

	let control: HTMLInputElement | undefined;
	let text = $state('');
	let rolling = $state(false);
	let settled = 0;

	const read = () => (text = control?.value ?? '');

	async function change(reason: string) {
		// Only the buttons roll. Typing and arrow keys show the number at once.
		const press = reason.endsWith('-press');
		rolling = press && !matchMedia('(prefers-reduced-motion: reduce)').matches;
		clearTimeout(settled);
		if (rolling) settled = window.setTimeout(() => (rolling = false), 640);
		await tick();
		read();
	}

	function connect(node: HTMLInputElement) {
		control = node;
		untrack(read);
		return () => clearTimeout(settled);
	}
</script>

<Field class="kit-number">
	<NumberInput
		bind:value
		onValueChange={(_, details) => change(details.reason)}
		{...rest}
	>
		<FieldLabel class="kit-label">{label}</FieldLabel>
		<NumberInputGroup class="kit-number-group">
			<NumberInputDecrement class="kit-number-step" aria-label={words.take(label)}>
				<svg viewBox="0 0 16 16" width="1rem" height="1rem" aria-hidden="true">
					<path d="M3 8h10" />
				</svg>
			</NumberInputDecrement>
			<div class={['number', { rolling }]}>
				<NumberInputControl class="kit-number-control" {placeholder} {@attach connect} />
				<!-- Shown over the input only while it rolls. The input keeps the real value. -->
				<div class="wheels" aria-hidden="true">
					<RollingNumber {text} {rolling} />
				</div>
			</div>
			<NumberInputIncrement class="kit-number-step" aria-label={words.add(label)}>
				<svg viewBox="0 0 16 16" width="1rem" height="1rem" aria-hidden="true">
					<path d="M3 8h10M8 3v10" />
				</svg>
			</NumberInputIncrement>
		</NumberInputGroup>
	</NumberInput>
</Field>

<style>
	svg {
		stroke: currentColor;
		stroke-width: 1.5;
		transition: scale var(--kit-settle) var(--kit-spring);
	}

	.number {
		position: relative;
		display: flex;
		flex: 1;
		min-width: 0;
	}

	.wheels {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		font-size: var(--kit-field-text);
		visibility: hidden;
		pointer-events: none;
	}

	.rolling .wheels {
		visibility: visible;
	}

	.rolling :global(.kit-number-control) {
		color: transparent;
	}

	:global {
		.kit-number [data-slot='number-input'] {
			display: grid;
			gap: var(--kit-gap);
			justify-items: start;
		}

		.kit-number-group {
			box-sizing: border-box;
			display: inline-flex;
			align-items: stretch;
			width: 10rem;
			height: var(--kit-height);
			padding: 0;
			overflow: hidden;
			border: 1px solid var(--kit-line);
			border-radius: var(--kit-radius-control);
			background: var(--kit-surface);
		}

		.kit-number-group:has(:focus-visible) {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		.kit-number-control {
			flex: 1;
			width: 100%;
			min-width: 0;
			height: auto;
			padding: 0;
			border: 0;
			outline: none;
			background: transparent;
			box-shadow: none;
			color: var(--kit-ink);
			font: inherit;
			font-size: var(--kit-field-text);
			font-variant-numeric: tabular-nums;
			/* Same as the wheels, so nothing shifts when they hand over. */
			line-height: 1.25rem;
			text-align: center;

			&::placeholder {
				color: var(--kit-ink-muted);
				opacity: 1;
			}
		}

		.kit-number-step {
			display: grid;
			flex: none;
			place-items: center;
			width: var(--kit-height);
			height: auto;
			padding: 0;
			border: 0;
			border-radius: 0;
			background: transparent;
			color: var(--kit-ink);
			font: inherit;
			cursor: pointer;
		}

		.kit-number-step:active:not([data-disabled]) svg {
			scale: 0.8;
		}

		.kit-number-step[data-disabled] {
			color: var(--kit-ink-muted);
			opacity: 0.5;
			cursor: not-allowed;
		}

		@media (hover: hover) and (pointer: fine) {
			.kit-number-step:hover:not([data-disabled]) {
				background: var(--kit-fill);
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-number-step:active:not([data-disabled]) svg {
				scale: 1;
			}
		}
	}
</style>
