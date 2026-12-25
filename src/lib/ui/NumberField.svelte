<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { flip } from 'svelte/animate';
	import { fade } from 'svelte/transition';
	import { Field, FieldLabel } from '@ui-sdk/svelte/field';
	import {
		NumberInput,
		NumberInputControl,
		NumberInputDecrement,
		NumberInputGroup,
		NumberInputIncrement
	} from '@ui-sdk/svelte/number-input';

	type Props = {
		label: string;
		value?: number | null;
		min?: number;
		max?: number;
		step?: number;
		format?: Intl.NumberFormatOptions;
		name?: string;
		disabled?: boolean;
	};

	let { label, value = $bindable(null), ...rest }: Props = $props();
	type Cell = { place: number; char: string; row?: number };

	let control: HTMLInputElement | undefined;
	let cells = $state.raw<Cell[]>([]);
	let rolling = $state(false);
	let settled = 0;

	/** The rows near the one showing: enough to stay filled while the button is held. */
	const around = (row: number) => Array.from({ length: 19 }, (_, i) => row + i - 9);

	/** Each digit is a wheel. It turns the short way round, so 9 to 0 is one row and not nine. */
	function turn() {
		const before = new Map(cells.map((cell) => [cell.place, cell.row]));
		cells = [...(control?.value ?? '')].map((char, i, all) => {
			const place = all.length - i;
			if (!/[0-9]/.test(char)) return { place, char };
			const from = before.get(place) ?? Number(char);
			const ahead = (((Number(char) - from) % 10) + 10) % 10;
			return { place, char, row: from + (ahead > 5 ? ahead - 10 : ahead) };
		});
	}

	async function change(reason: string) {
		// Only the buttons roll. Typing and arrow keys show the number at once.
		const press = reason.endsWith('-press');
		rolling = press && !matchMedia('(prefers-reduced-motion: reduce)').matches;
		clearTimeout(settled);
		if (rolling) settled = window.setTimeout(() => (rolling = false), 640);
		await tick();
		turn();
	}

	function connect(node: HTMLInputElement) {
		control = node;
		untrack(turn);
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
			<NumberInputDecrement class="kit-number-step" aria-label="Decrease {label}">
				<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
					<path d="M3 8h10" />
				</svg>
			</NumberInputDecrement>
			<div class={['number', { rolling }]}>
				<NumberInputControl class="kit-number-control" {@attach connect} />
				<!-- Shown over the input only while it rolls. The input keeps the real value. -->
				<div class="wheels" aria-hidden="true">
					{#each cells as cell (cell.place)}
						<span class="cell" animate:flip={{ duration: 240 }} out:fade={{ duration: 120 }}>
							{cell.char}{#if cell.row !== undefined}
								<span class="wheel" style:--row={cell.row}>
									{#each around(cell.row) as row (row)}
										<span style:--at={row}>{((row % 10) + 10) % 10}</span>
									{/each}
								</span>
							{/if}</span
						>
					{/each}
				</div>
			</div>
			<NumberInputIncrement class="kit-number-step" aria-label="Increase {label}">
				<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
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
		font-size: 1rem;
		font-variant-numeric: tabular-nums;
		line-height: 1.25rem;
		white-space: pre;
		visibility: hidden;
		pointer-events: none;
	}

	.rolling .wheels {
		visibility: visible;
	}

	.rolling :global(.kit-number-control) {
		color: transparent;
	}

	.cell {
		position: relative;
		height: 1.25rem;
	}

	/* The plain character only holds the width. The wheel is what shows. */
	.cell:has(.wheel) {
		overflow: hidden;
		color: transparent;
		mask-image: linear-gradient(transparent, #000 15%, #000 85%, transparent);
	}

	.rolling .cell {
		transition:
			translate var(--kit-settle) var(--kit-spring),
			opacity var(--kit-fast) var(--kit-ease);

		@starting-style {
			translate: 0 0.625rem;
			opacity: 0;
		}
	}

	.wheel {
		position: absolute;
		inset: 0;
		color: var(--kit-ink);
		translate: 0 calc(var(--row) * -1.25rem);
	}

	.rolling .wheel {
		transition: translate calc(var(--kit-settle) * 1.25) var(--kit-spring);
	}

	.wheel span {
		position: absolute;
		top: calc(var(--at) * 1.25rem);
		left: 0;
	}

	:global {
		.kit-number [data-slot='number-input'] {
			display: grid;
			gap: 0.5rem;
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
			font-size: 1rem;
			font-variant-numeric: tabular-nums;
			/* Same as the wheels, so nothing shifts when they hand over. */
			line-height: 1.25rem;
			text-align: center;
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
