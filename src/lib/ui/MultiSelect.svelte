<script lang="ts">
	import {
		Select,
		SelectContent,
		SelectEmpty,
		SelectGroup,
		SelectGroupLabel,
		SelectInput,
		SelectItem,
		SelectItemIcon,
		SelectItemText,
		SelectLabel,
		SelectList,
		SelectSelectAll,
		SelectTrigger,
		SelectValue
	} from '@ui-sdk/svelte/select';
	import { tick, untrack, type Snippet } from 'svelte';
	import { flip } from 'svelte/animate';
	import { prefersReducedMotion } from 'svelte/motion';
	import { scale } from 'svelte/transition';
	import { glide } from './glide';
	import { words } from './words';

	type Option = {
		value: string;
		label: string;
		icon?: Snippet;
		/** A few quiet words at the end of the row. */
		note?: string;
		/** Options next to each other with the same group share a heading. */
		group?: string;
		disabled?: boolean;
	};
	type Props = {
		label: string;
		options: Option[];
		/** Everything chosen, in the order it was chosen. */
		value?: string[];
		placeholder?: string;
		/** Adds a search field that says this, like "Find an author". */
		search?: string;
		emptyLabel?: string;
		/** Adds a first row that says this and chooses everything. */
		allLabel?: string;
		/** Names the cross. */
		clearLabel?: string;
		name?: string;
		disabled?: boolean;
	};

	let {
		label,
		options,
		value = $bindable([]),
		placeholder = words.chooseAny,
		search,
		emptyLabel = words.noOptions,
		allLabel,
		clearLabel = words.clear,
		name,
		disabled = false
	}: Props = $props();

	const chosen = $derived(
		value.flatMap((one) => options.find((option) => option.value === one) ?? [])
	);
	const every = $derived(
		options.every((option) => option.disabled || value.includes(option.value))
	);
	const groups = $derived.by(() => {
		const groups: { name?: string; options: Option[] }[] = [];
		for (const option of options) {
			const last = groups.at(-1);
			if (last && last.name === option.group) last.options.push(option);
			else groups.push({ name: option.group, options: [option] });
		}
		return groups;
	});

	let field = $state<HTMLElement>();
	let ruler = $state<HTMLElement>();
	let room = $state(0);
	/** The chips that fit. Set once they are measured, so one that doesn't fit never flashes by. */
	let shown = $state.raw(untrack(() => chosen));
	const rest = $derived(chosen.length ? chosen.length - shown.length : 0);
	/** Nothing moves while the page loads and the chips are first measured. */
	let measured = $state(false);
	const duration = $derived(prefersReducedMotion.current || !measured ? 0 : 200);

	const gap = 4;
	/** Kept free for "+12". */
	const number = 36;

	$effect(() => {
		if (!ruler || !room) return;
		const ends: number[] = [];
		for (const [index] of chosen.entries()) {
			const chip = ruler.children[index] as HTMLElement;
			ends.push((ends.at(-1) ?? -gap) + gap + chip.offsetWidth);
		}
		const all = (ends.at(-1) ?? 0) <= room;
		const fits = Math.max(1, ends.filter((end) => end + gap + number <= room).length);
		shown = all ? chosen : chosen.slice(0, fits);
		void tick().then(() => (measured = true));
	});

	const listed = (labels: string[]) =>
		new Intl.ListFormat(document.documentElement.lang || 'en').format(labels);

	function clear() {
		value = [];
		field?.querySelector<HTMLElement>('.kit-multi-trigger')?.focus();
	}
</script>

{#snippet mark(on: boolean, partly = false)}
	<span class={['mark', { on, partly }]} aria-hidden="true">
		<svg class="tick" viewBox="0 0 24 24"><path pathLength="1" d="M5 14L8.5 17.5L19 6.5" /></svg>
		<svg class="dash" viewBox="0 0 24 24"><path d="M20 12L4 12" /></svg>
	</span>
{/snippet}

{#snippet row(option: Option)}
	<SelectItem
		value={option.value}
		label={option.label}
		disabled={option.disabled}
		class="kit-multi-item"
	>
		{@render mark(value.includes(option.value))}
		{#if option.icon}
			<SelectItemIcon class="kit-multi-icon">{@render option.icon()}</SelectItemIcon>
		{/if}
		<SelectItemText class="kit-multi-text">{option.label}</SelectItemText>
		{#if option.note}<span class="note">{option.note}</span>{/if}
	</SelectItem>
{/snippet}

<div class="field" bind:this={field}>
	<Select multiple items={options} bind:value {placeholder} {name} {disabled}>
		<SelectLabel class="kit-multi-label">{label}</SelectLabel>
		<div class="anchor">
			<SelectTrigger class="kit-multi-trigger">
				<SelectValue class="kit-multi-value">
					<span class="chips" bind:clientWidth={room}>
						{#if chosen.length}
							<span class="spoken">
								{typeof document === 'undefined'
									? chosen.map((option) => option.label).join(', ')
									: listed(chosen.map((option) => option.label))}
							</span>
						{:else}
							<span class="none">{placeholder}</span>
						{/if}
						{#each shown as option (option.value)}
							<span
								class={['chip', { only: shown.length === 1 }]}
								aria-hidden="true"
								in:scale={{ start: 0.8, duration }}
								out:scale={{ start: 0.8, duration: duration / 1.5 }}
								animate:flip={{ duration }}>{option.label}</span
							>
						{/each}
						{#if rest > 0}
							<span class="rest" aria-hidden="true">
								{#key rest}<span class="number">+{rest}</span>{/key}
							</span>
						{/if}
					</span>
					<!-- Every chip at its full width, so we know how many fit. -->
					<span class="ruler" aria-hidden="true" bind:this={ruler}>
						{#each chosen as option (option.value)}<span class="chip">{option.label}</span>{/each}
					</span>
				</SelectValue>
				<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true">
					<path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9" />
				</svg>
			</SelectTrigger>
			{#if chosen.length && !disabled}
				<!-- Beside the trigger, not in it: a button can't hold another one. -->
				<button
					type="button"
					class="clear"
					aria-label="{clearLabel} {label}"
					transition:scale={{ start: 0.6, duration: duration / 1.25 }}
					onclick={clear}
				>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path d="M18.9991 19L5 5.00098M19 5L5.00092 18.999" />
					</svg>
				</button>
			{/if}
		</div>
		<SelectContent class="kit-multi" sideOffset={6} align="start">
			{#if search}
				<div class="search">
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path d="M17 17L21 21" />
						<path d="M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z" />
					</svg>
					<SelectInput class="kit-multi-search" placeholder={search} aria-label={search} />
				</div>
			{/if}
			<SelectList class="kit-fade kit-multi-list">
				<div class="items">
					<span class="highlight" aria-hidden="true" {@attach glide('[data-highlighted]')}></span>
					{#if allLabel}
						<SelectSelectAll class="kit-multi-item kit-multi-all">
							{@render mark(every, !every && value.length > 0)}
							<span class="kit-multi-text">{allLabel}</span>
						</SelectSelectAll>
					{/if}
					{#each groups as group (group.options[0].value)}
						{#if group.name}
							<SelectGroup>
								<SelectGroupLabel class="kit-multi-group">{group.name}</SelectGroupLabel>
								{#each group.options as option (option.value)}{@render row(option)}{/each}
							</SelectGroup>
						{:else}
							{#each group.options as option (option.value)}{@render row(option)}{/each}
						{/if}
					{/each}
				</div>
			</SelectList>
			{#if search}<SelectEmpty class="kit-multi-empty">{emptyLabel}</SelectEmpty>{/if}
		</SelectContent>
	</Select>
</div>

<style>
	.field {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--kit-gap);
		width: 100%;
		min-width: 0;
	}

	.anchor {
		position: relative;
		min-width: 0;
	}

	.chips {
		position: relative;
		display: flex;
		align-items: center;
		gap: 4px;
		min-width: 0;
		height: 1.5rem;
		overflow-x: clip;
	}

	.chip,
	.rest {
		box-sizing: border-box;
		flex: none;
		height: 1.5rem;
		padding: 0 0.5rem;
		border-radius: max(0px, var(--kit-radius-control) - 7px);
		background: var(--kit-accent-fill);
		color: var(--kit-accent-ink);
		font-size: 0.8125rem;
		font-weight: 500;
		line-height: 1.5rem;
		white-space: nowrap;
	}

	/* One long name shortens instead of pushing out of the field. */
	.only {
		flex: 0 1 auto;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.rest {
		padding: 0 0.25rem;
		background: none;
		color: var(--kit-ink-muted);
		font-variant-numeric: tabular-nums;
	}

	.number {
		display: inline-block;
		transition:
			translate var(--kit-settle) var(--kit-spring),
			opacity var(--kit-base) var(--kit-ease);

		@starting-style {
			translate: 0 0.5rem;
			opacity: 0;
		}
	}

	.ruler {
		position: absolute;
		display: flex;
		/* No size of its own, or it would widen the page. */
		width: 0;
		height: 0;
		overflow: hidden;
		visibility: hidden;
	}

	.none {
		color: var(--kit-ink-muted);
		transition: opacity var(--kit-base) var(--kit-ease);

		@starting-style {
			opacity: 0;
		}
	}

	.spoken {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	svg {
		display: block;
		flex: none;
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.arrow {
		color: var(--kit-ink-muted);
		transition: rotate var(--kit-settle) var(--kit-spring);
	}

	.anchor :global([aria-expanded='true'] .arrow) {
		rotate: 180deg;
	}

	.clear {
		position: absolute;
		inset: 1px 2.25rem 1px auto;
		display: grid;
		place-items: center;
		width: 2rem;
		margin: 0;
		padding: 0;
		border: 0;
		border-radius: max(0px, var(--kit-radius-control) - 4px);
		background: transparent;
		color: var(--kit-ink-muted);
		font: inherit;
		cursor: pointer;
		touch-action: manipulation;
		-webkit-tap-highlight-color: transparent;
	}

	:global([dir='rtl']) .clear {
		inset: 1px auto 1px 2.25rem;
	}

	.clear:focus-visible {
		outline: var(--kit-ring);
		outline-offset: 2px;
	}

	@media (hover: hover) and (pointer: fine) {
		.clear:hover {
			color: var(--kit-ink);
		}
	}

	@media (pointer: coarse) {
		.clear {
			width: 2.75rem;
			right: 2rem;
		}
	}

	.search {
		position: relative;
		display: flex;
		flex: none;
		align-items: center;
		gap: var(--kit-gap);
		height: var(--kit-height);
		padding: 0 calc(var(--kit-pad) + 0.125rem);
		border-bottom: 1px solid var(--kit-line);
		color: var(--kit-ink-muted);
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
		flex: none;
		color: var(--kit-ink-muted);
		font-size: 0.8125rem;
	}

	/* The same box as Checkbox. */
	.mark {
		box-sizing: border-box;
		display: grid;
		flex: none;
		place-items: center;
		width: 1.125rem;
		height: 1.125rem;
		border: 1px solid var(--kit-control);
		border-radius: var(--kit-radius-mark);
		background: var(--kit-surface);
		color: var(--kit-on-accent);
		transition:
			background-color var(--kit-press) ease,
			border-color var(--kit-press) ease;
	}

	.mark:is(.on, .partly) {
		border-color: var(--kit-accent-edge);
		background: var(--kit-accent);
	}

	.mark svg {
		grid-area: 1 / 1;
		width: 0.875rem;
		height: 0.875rem;
		stroke-width: 2.5;
		opacity: 0;
		transition: opacity var(--kit-press) var(--kit-ease);
	}

	.on .tick,
	.partly .dash {
		opacity: 1;
	}

	.tick path {
		stroke-dasharray: 1.2;
		stroke-dashoffset: 1.2;
		transition: stroke-dashoffset 0s var(--kit-press);
	}

	.on .tick path {
		stroke-dashoffset: 0;
		transition: stroke-dashoffset var(--kit-base) var(--kit-ease);
	}

	:global {
		.kit-multi-label {
			justify-self: start;
			color: var(--kit-ink);
			font-size: 0.875rem;
			font-weight: 500;
		}

		.kit-multi-trigger {
			box-sizing: border-box;
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 2.25rem;
			width: 100%;
			min-width: 0;
			height: var(--kit-height);
			margin: 0;
			padding: 0 var(--kit-pad);
			border: 1px solid var(--kit-line);
			border-radius: var(--kit-radius-control);
			background: var(--kit-surface);
			color: var(--kit-ink);
			font: inherit;
			font-size: 0.875rem;
			text-align: start;
			cursor: pointer;
			transition: border-color var(--kit-press) ease;
		}

		/* Chips sit as far from the side as from the top and bottom. */
		.kit-multi-trigger:has(.chip) {
			padding-inline-start: calc((var(--kit-height) - 1.5rem) / 2 - 1px);
		}

		.kit-multi-trigger:focus-visible {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		.kit-multi-trigger[data-disabled] {
			opacity: 0.5;
			cursor: not-allowed;
		}

		@media (hover: hover) and (pointer: fine) {
			.kit-multi-trigger:hover:not([data-disabled]) {
				border-color: var(--kit-control);
			}
		}

		.kit-multi-value {
			display: block;
			flex: 1;
			min-width: 0;
		}

		.kit-multi {
			box-sizing: border-box;
			display: flex;
			flex-direction: column;
			width: var(--anchor-width);
			min-width: 0;
			max-height: min(20rem, var(--available-height));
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

		.kit-multi:is([data-starting-style], [data-ending-style]) {
			opacity: 0;
			translate: 0 -0.5rem;
			scale: 0.97;
		}

		.kit-multi[data-side='top']:is([data-starting-style], [data-ending-style]) {
			translate: 0 0.5rem;
		}

		.kit-multi[data-ending-style] {
			transition-duration: var(--kit-press);
			transition-timing-function: var(--kit-ease);
		}

		.kit-multi[data-modality='keyboard'] .highlight {
			transition: none;
		}

		.kit-multi-list {
			flex: 1 1 auto;
			min-height: 0;
			max-height: none;
			padding: 0;
		}

		.kit-multi-item {
			position: relative;
			display: flex;
			align-items: center;
			gap: 0.625rem;
			min-height: var(--kit-row);
			padding: 0 0.5rem;
			border-radius: max(0px, var(--kit-radius-layer) - 5px);
			background: transparent;
			color: var(--kit-ink);
			font-size: 0.875rem;
			cursor: pointer;
			-webkit-user-select: none;
			user-select: none;
		}

		.kit-multi-item[hidden] {
			display: none;
		}

		.kit-multi .kit-multi-item[data-highlighted] {
			outline: none;
			background: transparent;
		}

		.kit-multi-item[data-disabled] {
			color: var(--kit-ink-muted);
			opacity: 0.6;
			cursor: not-allowed;
		}

		.kit-multi-all {
			margin-bottom: 9px;
		}

		/* Sets it apart from the choices themselves. */
		.kit-multi-all::after {
			position: absolute;
			inset: auto 0.5rem -5px;
			height: 1px;
			background: var(--kit-line);
			content: '';
		}

		.kit-multi-icon {
			display: grid;
			flex: none;
			color: var(--kit-ink-muted);
		}

		.kit-multi-text {
			flex: 1;
			min-width: 0;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		.kit-multi-text mark {
			background: none;
			color: inherit;
			font-weight: 600;
		}

		.kit-multi-group {
			padding: 0.75rem 0.5rem 0.25rem;
			color: var(--kit-ink-muted);
			font-size: 0.8125rem;
			font-weight: 400;
		}

		/* A heading goes when the search leaves nothing under it. */
		.kit-multi-list [data-slot='select-group']:not(:has(> [role='option']:not([hidden]))) {
			display: none;
		}

		.kit-multi-empty[data-empty] {
			margin: 0;
			padding: 1.25rem 0.75rem;
			color: var(--kit-ink-muted);
			font-size: 0.875rem;
			text-align: center;
		}

		.kit-multi .kit-multi-search {
			flex: 1;
			min-width: 0;
			height: 100%;
			margin: 0;
			padding: 0;
			border: 0;
			outline: none;
			background: transparent;
			box-shadow: none;
			color: var(--kit-ink);
			font: inherit;
			font-size: 0.875rem;
		}

		.kit-multi-search::placeholder {
			color: var(--kit-ink-muted);
			opacity: 1;
		}

		/* Smaller than this and iPhones zoom in. */
		@media (pointer: coarse) {
			.kit-multi .kit-multi-search {
				font-size: 1rem;
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-multi:is([data-starting-style], [data-ending-style]) {
				translate: none !important;
				scale: 1;
			}

			.kit-multi :is(.highlight, .mark, .mark svg, .mark path),
			.kit-multi-trigger :is(.arrow, .number, .none) {
				transition: none !important;
			}
		}
	}
</style>
