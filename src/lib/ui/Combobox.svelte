<script lang="ts">
	import { useAsyncOptions } from '@ui-sdk/svelte/async-options';
	import {
		Combobox,
		ComboboxClear,
		ComboboxContent,
		ComboboxEmpty,
		ComboboxInput,
		ComboboxItem,
		ComboboxItemIndicator,
		ComboboxItemText,
		ComboboxLabel,
		ComboboxList,
		ComboboxTrigger
	} from '@ui-sdk/svelte/combobox';
	import { glide } from './glide';
	import { words } from './words';

	type Option = {
		value: string;
		label: string;
		/** A few quiet words at the end of the row. */
		note?: string;
		disabled?: boolean;
	};
	type Props = {
		label: string;
		/** With `find`, only the ones known from the start, like the chosen one. */
		options?: Option[];
		/** Asks your server for what was typed, for lists too long to send. Starts with an empty text. */
		find?: (query: string, signal: AbortSignal) => Promise<Option[]>;
		value?: string | null;
		placeholder?: string;
		emptyLabel?: string;
		/** While `find` looks, and when it fails. */
		findingLabel?: string;
		failedLabel?: string;
		/** Names the cross. */
		clearLabel?: string;
		/** Names the arrow. */
		showLabel?: string;
		name?: string;
		disabled?: boolean;
	};

	let {
		label,
		options = [],
		find,
		value = $bindable(null),
		placeholder = words.search,
		emptyLabel = words.noMatch,
		findingLabel = words.searching,
		failedLabel = words.searchFailed,
		clearLabel = words.clear,
		showLabel = words.showAll,
		name,
		disabled = false
	}: Props = $props();

	let box = $state<HTMLElement>();

	const server = useAsyncOptions((query, { signal }) => find?.(query, signal) ?? Promise.resolve([]), { debounce: 200 });
	const shown = $derived(find ? server.state.items : options);
	/** The chosen one keeps its name after a new search leaves it out. */
	let kept = $state.raw<Option>();
	const labelOf = (value: string) => [...options, ...shown, ...(kept ? [kept] : [])].find((option) => option.value === value)?.label ?? '';
</script>

<div class="kit-field">
	<Combobox
		bind:value={() => value, (next) => ((kept = shown.find((option) => option.value === next) ?? kept), (value = next))}
		{name}
		{disabled}
		autoHighlight
		itemToLabel={(value: string) => labelOf(value) || value}
		filter={find ? false : 'contains'}
		status={find && server.state.status}
		onOpenChange={(open, { reason }) => find && open && reason !== 'input-change' && server.setQuery('')}
		onQueryChange={(query, details) => find && details.reason === 'input-change' && server.setQuery(query, details)}
	>
		<ComboboxLabel class="kit-label">{label}</ComboboxLabel>
		<div class="kit-box box" bind:this={box}>
			<ComboboxInput {placeholder} class="kit-bare" />
			<ComboboxClear class="kit-combobox-button kit-touch" aria-label={clearLabel}>
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path d="M18.9991 19L5 5.00098M19 5L5.00092 18.999" />
				</svg>
			</ComboboxClear>
			<ComboboxTrigger class="kit-combobox-button kit-touch" aria-label={showLabel}>
				<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true">
					<path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9" />
				</svg>
			</ComboboxTrigger>
		</div>
		<ComboboxContent class="kit-combobox" anchor={box} sideOffset={6} align="start">
			<ComboboxEmpty class="kit-combobox-empty">{!find ? emptyLabel : server.state.status === 'error' ? failedLabel : server.state.status === 'loading' ? findingLabel : emptyLabel}</ComboboxEmpty>
			<ComboboxList class="kit-combobox-list kit-fade">
				<div class="items">
					<span class="highlight" aria-hidden="true" {@attach glide('[data-highlighted]')}></span>
					{#each shown as option (option.value)}
						<ComboboxItem
							value={option.value}
							label={option.label}
							disabled={option.disabled}
							class="kit-combobox-item"
						>
							<ComboboxItemText class="kit-combobox-text">{option.label}</ComboboxItemText>
							{#if option.note}<span class="note">{option.note}</span>{/if}
							<ComboboxItemIndicator class="kit-combobox-check" keepMounted>
								<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 14L8.5 17.5L19 6.5" /></svg>
							</ComboboxItemIndicator>
						</ComboboxItem>
					{/each}
				</div>
			</ComboboxList>
		</ComboboxContent>
	</Combobox>
</div>

<style>
	svg {
		display: block;
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.box {
		gap: 0;
		padding-inline-end: 0.25rem;
	}

	.arrow {
		transition: rotate var(--kit-settle) var(--kit-spring);
	}

	.box :global([data-open] .arrow) {
		rotate: 180deg;
	}

	.items {
		position: relative;
		padding: 4px;
	}

	.items:not(:has(:global([role='option']:not([hidden])))) {
		padding: 0;
	}

	.highlight {
		position: absolute;
		inset: 0;
		background: var(--kit-fill);
		opacity: 0;
		pointer-events: none;
	}

	.highlight:global([data-gliding]) {
		transition: clip-path var(--kit-fast) var(--kit-ease);
	}

	.note {
		color: var(--kit-ink-muted);
		font-size: 0.8125rem;
	}

	:global {
		.box > .kit-combobox-button {
			display: grid;
			flex: none;
			place-items: center;
			width: 2rem;
			height: 2rem;
			margin: 0;
			padding: 0;
			border: 0;
			border-radius: max(0px, var(--kit-radius-control) - 4px);
			background: transparent;
			color: var(--kit-ink-muted);
			font: inherit;
			cursor: pointer;
			transition:
				scale var(--kit-settle) var(--kit-spring),
				opacity var(--kit-fast) var(--kit-ease);

			@starting-style {
				scale: 0.6;
				opacity: 0;
			}
		}

		.box > .kit-combobox-button:focus-visible {
			outline: var(--kit-ring);
			outline-offset: 0;
		}

		@media (hover: hover) and (pointer: fine) {
			.box > .kit-combobox-button:hover {
				color: var(--kit-ink);
			}
		}

		.kit-combobox {
			box-sizing: border-box;
			display: flex;
			flex-direction: column;
			width: var(--anchor-width);
			min-width: 0;
			max-height: min(18rem, var(--available-height));
			padding: 0;
			overflow: hidden;
			border: 1px solid var(--kit-line);
			border-radius: var(--kit-radius-layer);
			background: var(--kit-surface);
			box-shadow: var(--kit-shadow);
			color: var(--kit-ink);
			transform-origin: var(--transform-origin);
			transition:
				opacity var(--kit-fast) var(--kit-ease),
				translate var(--kit-settle) var(--kit-spring),
				scale var(--kit-settle) var(--kit-spring);
		}

		.kit-combobox:is([data-starting-style], [data-ending-style]) {
			opacity: 0;
			translate: 0 -0.5rem;
			scale: 0.97;
		}

		.kit-combobox[data-side='top']:is([data-starting-style], [data-ending-style]) {
			translate: 0 0.5rem;
		}

		.kit-combobox[data-ending-style] {
			transition-duration: var(--kit-press);
			transition-timing-function: var(--kit-ease);
		}

		.kit-combobox[data-modality='keyboard'] .highlight {
			transition: none;
		}

		.kit-combobox-list {
			min-height: 0;
			max-height: none;
			padding: 0;
		}

		.kit-combobox-item {
			position: relative;
			display: flex;
			align-items: center;
			gap: 0.625rem;
			min-height: var(--kit-row);
			padding: 0 calc(var(--kit-pad) - 0.125rem);
			border-radius: max(0px, var(--kit-radius-layer) - 5px);
			background: transparent;
			color: var(--kit-ink);
			font-size: 0.875rem;
			cursor: pointer;
		}

		.kit-combobox-item[hidden] {
			display: none;
		}

		.kit-combobox-item[data-highlighted] {
			outline: none;
			background: transparent;
		}

		.kit-combobox-item[data-disabled] {
			color: var(--kit-ink-muted);
			opacity: 0.6;
			cursor: not-allowed;
		}

		.kit-combobox-text {
			flex: 1;
			min-width: 0;
		}

		.kit-combobox-text mark {
			background: none;
			color: inherit;
			font-weight: 700;
		}

		.kit-combobox-check {
			color: var(--kit-accent-ink);
			display: grid;
			flex: none;
			visibility: visible;
			transition: scale var(--kit-settle) var(--kit-spring);
		}

		.kit-combobox-check:not([data-selected]) {
			scale: 0;
			transition: none;
		}

		.kit-combobox-empty[data-empty] {
			margin: 0;
			padding: 0.75rem 0.875rem;
			color: var(--kit-ink-muted);
			font-size: 0.875rem;
			text-align: start;
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-combobox:is([data-starting-style], [data-ending-style]) {
				translate: none !important;
				scale: 1;
			}

			.kit-combobox :is(.highlight, .kit-combobox-check),
			.box > .kit-combobox-button,
			.box .arrow {
				transition: none;
			}
		}
	}
</style>
