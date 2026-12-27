<script lang="ts">
	import { Field, FieldLabel } from '@ui-sdk/svelte/field';
	import { Radio, RadioGroup, RadioIndicator } from '@ui-sdk/svelte/radio';

	type Option = {
		value: string;
		label: string;
		/** A line under the label. */
		note?: string;
		/** A few words at the end, like a price. */
		end?: string;
		disabled?: boolean;
	};
	type Props = {
		label: string;
		options: Option[];
		value?: string | null;
		/** Puts each option in a card. */
		cards?: boolean;
		/** Cards stand side by side where there is room, for longer lists. */
		grid?: boolean;
		/** What shows the chosen one: a radio button, or only a check at its end. A check suits cards. */
		mark?: 'dot' | 'check';
		name?: string;
		required?: boolean;
		disabled?: boolean;
	};

	let {
		label,
		options,
		value = $bindable(null),
		cards = false,
		grid = false,
		mark = 'dot',
		...rest
	}: Props = $props();
</script>

<Field class="kit-field">
	<FieldLabel class="kit-label">{label}</FieldLabel>
	<RadioGroup bind:value class={['kit-radio-options', cards && 'cards', cards && grid && 'grid', mark === 'check' && 'checks']} {...rest}>
		{#each options as option (option.value)}
			<label>
				<Radio value={option.value} disabled={option.disabled} class="kit-radio">
					<RadioIndicator keepMounted class={mark === 'check' ? 'kit-radio-check' : 'kit-radio-dot'}>
						{#if mark === 'check'}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5" /></svg>{/if}
					</RadioIndicator>
				</Radio>
				<span class="words">
					{option.label}
					{#if option.note}<small>{option.note}</small>{/if}
				</span>
				{#if option.end}<span class="end">{option.end}</span>{/if}
			</label>
		{/each}
	</RadioGroup>
</Field>

<style>
	label {
		box-sizing: border-box;
		display: flex;
		align-items: start;
		gap: 0.75rem;
		min-height: var(--kit-row);
		padding: 0.375rem 0;
		color: var(--kit-ink);
		font-size: 0.9375rem;
		line-height: 1.5rem;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	label:has(:global([data-disabled])) {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.words {
		flex: 1;
		min-width: 0;
	}

	small {
		display: block;
		color: var(--kit-ink-muted);
		font-size: 0.875rem;
		line-height: 1.25rem;
	}

	.end {
		flex: none;
		font-variant-numeric: tabular-nums;
	}

	:global(.cards) label {
		padding: var(--kit-pad) calc(var(--kit-pad) + 0.125rem);
		border: 1px solid var(--kit-line);
		border-radius: var(--kit-radius-control);
		background: var(--kit-surface);
		transition:
			border-color var(--kit-fast) ease,
			background-color var(--kit-fast) ease;
	}

	:global(.cards) label:has(:global([data-checked])) {
		border-color: var(--kit-accent-edge);
	}

	/* The card is what is chosen, so the ring goes around it. */
	:global(.cards) label:has(:global(:focus-visible)) {
		outline: var(--kit-ring);
		outline-offset: 2px;
	}

	@media (hover: hover) and (pointer: fine) {
		:global(.cards) label:hover:not(:has(:global([data-disabled]))) {
			background: color-mix(in srgb, var(--kit-fill) 50%, var(--kit-surface));
		}
	}

	:global {
		.kit-radio-options {
			display: grid;
			gap: 0;
		}

		.kit-radio-options.cards {
			gap: 0.5rem;
		}

		.kit-radio-options.grid {
			grid-template-columns: repeat(auto-fill, minmax(min(14rem, 100%), 1fr));
		}

		/* Always round, so it never reads as a checkbox. */
		.kit-radio {
			box-sizing: border-box;
			display: grid;
			flex: none;
			place-items: center;
			width: 1.25rem;
			height: 1.25rem;
			margin: 0.125rem 0 0;
			padding: 0;
			border: 1px solid var(--kit-control);
			border-radius: 50%;
			background: var(--kit-surface);
			cursor: inherit;
			transition:
				background-color var(--kit-press) ease,
				border-color var(--kit-press) ease,
				scale var(--kit-settle) var(--kit-spring);
		}

		.kit-radio[data-checked] {
			border-color: var(--kit-accent-edge);
			background: var(--kit-accent);
		}

		label:active > .kit-radio:not([data-disabled]) {
			scale: 0.82;
		}

		.kit-radio:focus-visible {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		.cards .kit-radio:focus-visible {
			outline: none;
		}

		.kit-radio-dot {
			display: block;
			visibility: visible;
			width: 0.5rem;
			height: 0.5rem;
			border-radius: 50%;
			background: var(--kit-on-accent);
			opacity: 1;
			transition: scale var(--kit-settle) var(--kit-spring);
		}

		.kit-radio-check {
			display: block;
			visibility: visible;
			width: 0.75rem;
			height: 0.75rem;
			/* ui-sdk fills it with the page's own accent, which shows where a part has another. */
			background: none;
			opacity: 1;
			transition: scale var(--kit-settle) var(--kit-spring);

			svg {
				display: block;
				width: 100%;
				height: 100%;
				fill: none;
				stroke: var(--kit-on-accent);
				stroke-width: 2.25;
				stroke-linecap: round;
				stroke-linejoin: round;
			}
		}

		/* Nothing but the check: no empty circles beside the others. */
		.checks .kit-radio {
			order: 1;
		}

		.checks .kit-radio:not([data-checked]) {
			border-color: transparent;
			background: none;
		}

		.kit-radio:not([data-checked]) :is(.kit-radio-dot, .kit-radio-check) {
			scale: 0;
			transition: none;
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-radio,
			.kit-radio-dot,
			.kit-radio-check {
				transition: none;
			}

			label:active > .kit-radio:not([data-disabled]) {
				scale: 1;
			}
		}
	}
</style>
