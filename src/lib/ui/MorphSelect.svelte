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
		SelectItemIndicator,
		SelectItemText,
		SelectLabel,
		SelectList,
		SelectTrigger,
		SelectValue
	} from '@ui-sdk/svelte/select';
	import type { Snippet } from 'svelte';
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
		value?: string | null;
		placeholder?: string;
		/** Adds a search field that says this, like "Find an author". */
		search?: string;
		emptyLabel?: string;
		/** As wide as its choice, across from its label. For settings and lists of properties. */
		compact?: boolean;
		name?: string;
		disabled?: boolean;
	};

	let {
		label,
		options,
		value = $bindable(null),
		placeholder = words.chooseOne,
		search,
		emptyLabel = words.noOptions,
		compact = false,
		name,
		disabled = false
	}: Props = $props();

	let triggerHeight = $state(0);
	let instant = $state(false);
	/** Where the new choice sits from the old one, so it can arrive from that side. */
	let from = $state<'above' | 'below'>();

	const position = (value: unknown) => options.findIndex((option) => option.value === value);
	const selected = $derived(options[position(value)]);
	const groups = $derived.by(() => {
		const groups: { name?: string; options: Option[] }[] = [];
		for (const option of options) {
			const last = groups.at(-1);
			if (last && last.name === option.group) last.options.push(option);
			else groups.push({ name: option.group, options: [option] });
		}
		return groups;
	});
</script>

{#snippet arrow()}
	<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true">
		<path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9" />
	</svg>
{/snippet}

{#snippet choice()}
	{#key value}
		<span class={['choice', from, !selected && 'none']}>
			{#if selected?.icon}<span class="icon" aria-hidden="true">{@render selected.icon()}</span>{/if}
			<span class="words">{selected?.label ?? placeholder}</span>
		</span>
	{/key}
{/snippet}

{#snippet row(option: Option)}
	<SelectItem
		value={option.value}
		label={option.label}
		disabled={option.disabled}
		class="kit-select-item"
	>
		{#if option.icon}
			<SelectItemIcon class="kit-select-icon">{@render option.icon()}</SelectItemIcon>
		{/if}
		<SelectItemText class="kit-select-text">{option.label}</SelectItemText>
		{#if option.note}<span class="note">{option.note}</span>{/if}
		<SelectItemIndicator class="kit-select-check" keepMounted>
			<svg viewBox="0 0 24 24"><path d="M5 14L8.5 17.5L19 6.5" /></svg>
		</SelectItemIndicator>
	</SelectItem>
{/snippet}

<div class={['field', compact && 'compact']}>
	<Select
		items={options}
		bind:value
		{placeholder}
		{name}
		{disabled}
		onOpenChange={(_, details) => (instant = details.source === 'keyboard')}
		onValueChange={(next) => (from = position(next) < position(value) ? 'above' : 'below')}
	>
		<SelectLabel class="kit-select-label">{label}</SelectLabel>
		<div class="anchor" bind:offsetHeight={triggerHeight}>
			<SelectTrigger class="kit-select-trigger">
				<SelectValue class="kit-select-value">{@render choice()}</SelectValue>
				{@render arrow()}
			</SelectTrigger>
		</div>
		<!-- A negative offset lays the list over the trigger, so it can grow out of it. -->
		<SelectContent
			class="kit-select-content"
			sideOffset={-triggerHeight}
			align={compact ? 'end' : 'start'}
			data-instant={instant || undefined}
		>
			<div class="top">
				{#if search}
					<svg class="glass" viewBox="0 0 24 24" aria-hidden="true">
						<path d="M17 17L21 21" />
						<path d="M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z" />
					</svg>
					<SelectInput class="kit-select-search" placeholder={search} aria-label={search} />
				{:else}
					<div class="current" aria-hidden="true">{@render choice()}</div>
				{/if}
				{@render arrow()}
			</div>
			<SelectList class="kit-fade kit-select-list">
				<div class="items">
					<span class="highlight" aria-hidden="true" {@attach glide('[data-highlighted]')}></span>
					{#each groups as group (group.options[0].value)}
						{#if group.name}
							<SelectGroup>
								<SelectGroupLabel class="kit-select-group">{group.name}</SelectGroupLabel>
								{#each group.options as option (option.value)}{@render row(option)}{/each}
							</SelectGroup>
						{:else}
							{#each group.options as option (option.value)}{@render row(option)}{/each}
						{/if}
					{/each}
				</div>
			</SelectList>
			{#if search}<SelectEmpty class="kit-select-empty">{emptyLabel}</SelectEmpty>{/if}
		</SelectContent>
	</Select>
</div>

<style>
	.field {
		display: grid;
		gap: var(--kit-gap);
		width: 100%;
	}

	.compact {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		max-width: none;
	}

	.anchor {
		min-width: 0;
	}

	/* Lies exactly over the closed field, line included. */
	.top {
		position: relative;
		display: flex;
		flex: none;
		align-items: center;
		gap: var(--kit-gap);
		height: calc(var(--kit-height) - 2px);
		padding: 0 var(--kit-pad);
	}

	.top::after {
		position: absolute;
		inset: auto 0.75rem -1px;
		height: 1px;
		background: var(--kit-line);
		content: '';
	}

	.current {
		flex: 1;
		min-width: 0;
		color: var(--kit-ink-muted);
		font-size: 0.875rem;
	}

	.choice {
		display: flex;
		align-items: center;
		gap: var(--kit-gap);
		min-width: 0;
		transition:
			opacity var(--kit-base) var(--kit-ease),
			filter var(--kit-base) var(--kit-ease),
			translate var(--kit-settle) var(--kit-spring);
	}

	@starting-style {
		.above,
		.below {
			opacity: 0;
			filter: blur(3px);
			translate: 0 0.5rem;
		}

		.above {
			translate: 0 -0.5rem;
		}
	}

	.none,
	.note {
		color: var(--kit-ink-muted);
	}

	.words {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.icon {
		display: grid;
		flex: none;
	}

	.note {
		flex: none;
		font-size: 0.8125rem;
	}

	svg {
		flex: none;
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.arrow,
	.glass {
		color: var(--kit-ink-muted);
	}

	.top .arrow {
		rotate: 180deg;
		transition: rotate var(--kit-settle) var(--kit-spring);
	}

	.items {
		position: relative;
		padding: 4px;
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

	:global {
		.kit-select-label {
			color: var(--kit-ink);
			font-size: 0.875rem;
			font-weight: 500;
		}

		.kit-select-trigger {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: var(--kit-gap);
			width: 100%;
			min-width: 0;
			height: var(--kit-height);
			padding: 0 var(--kit-pad);
			border: 1px solid var(--kit-line);
			border-radius: var(--kit-radius-control);
			background: var(--kit-surface);
			color: var(--kit-ink);
			font: inherit;
			font-size: 0.875rem;
			cursor: pointer;
			transition: border-color var(--kit-press) ease;
		}

		.kit-select-trigger[data-disabled] {
			opacity: 0.5;
			cursor: not-allowed;
		}

		@media (hover: hover) and (pointer: fine) {
			.kit-select-trigger:hover:not([data-disabled]) {
				border-color: var(--kit-control);
			}
		}

		.kit-select-value {
			display: block;
			min-width: 0;
			line-height: 1.5;
		}

		.kit-select-trigger:focus-visible {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		.kit-select-content {
			display: flex;
			flex-direction: column;
			box-sizing: border-box;
			/* At least this wide, however short the choice in a compact field is. */
			--panel: max(14rem, var(--anchor-width));
			--beside: calc(var(--panel) - var(--anchor-width));
			width: var(--panel);
			min-width: 0;
			max-height: min(20rem, calc(var(--available-height) + var(--anchor-height)));
			padding: 0;
			overflow: hidden;
			border: 1px solid var(--kit-line);
			border-radius: var(--kit-radius-layer);
			background: var(--kit-surface);
			box-shadow: var(--kit-shadow);
			scale: 1;
			opacity: 1;
			/* The negative inset leaves room for the shadow once open. */
			clip-path: inset(-3rem round var(--kit-radius-layer));
			transition:
				clip-path var(--kit-settle) var(--kit-spring),
				opacity var(--kit-fast) var(--kit-ease);
		}

		.kit-select-content[data-side='top'] {
			flex-direction: column-reverse;
		}

		.kit-select-content[data-side='top'] > .top::after {
			inset: -1px 0.75rem auto;
		}

		.kit-select-content:is([data-starting-style], [data-ending-style]) {
			scale: 1;
			translate: none;
			opacity: 1;
			clip-path: inset(0 var(--beside) calc(100% - var(--kit-height)) 0 round var(--kit-radius-control));
		}

		.kit-select-content[data-side='top']:is([data-starting-style], [data-ending-style]) {
			clip-path: inset(calc(100% - var(--kit-height)) var(--beside) 0 0 round var(--kit-radius-control));
		}

		/* A compact list grows toward the start, and its choice slides over with it. */
		.kit-select-content[data-align='end']:is([data-starting-style], [data-ending-style]) {
			clip-path: inset(
				0 0 calc(100% - var(--kit-height)) var(--beside) round var(--kit-radius-control)
			);
		}

		.kit-select-content[data-align='end'][data-side='top']:is(
				[data-starting-style],
				[data-ending-style]
			) {
			clip-path: inset(
				calc(100% - var(--kit-height)) 0 0 var(--beside) round var(--kit-radius-control)
			);
		}

		.kit-select-content .current {
			transition:
				translate var(--kit-settle) var(--kit-spring),
				color var(--kit-fast) ease;
		}

		.kit-select-content:is([data-starting-style], [data-ending-style]) .current {
			color: var(--kit-ink);
		}

		.kit-select-content[data-align='end']:is([data-starting-style], [data-ending-style]) .current {
			translate: var(--beside) 0;
		}

		.kit-select-content:is([data-starting-style], [data-ending-style]) .arrow {
			rotate: 0deg;
		}

		.kit-select-content[data-ending-style] :is(.current, .arrow) {
			transition-duration: var(--kit-fast);
			transition-timing-function: var(--kit-ease);
		}

		.kit-select-content[data-instant] :is(.current, .arrow) {
			transition: none;
		}

		.kit-select-content .items {
			transition:
				translate var(--kit-settle) var(--kit-spring),
				opacity var(--kit-base) var(--kit-ease);
		}

		.kit-select-content[data-starting-style] .items {
			translate: 0 -0.5rem;
			opacity: 0;
		}

		.kit-select-content[data-instant] .items {
			transition: none;
		}

		.kit-select-content[data-ending-style] {
			transition-duration: var(--kit-fast);
			transition-timing-function: var(--kit-ease);
		}

		.kit-select-content[data-instant] {
			transition: none;
		}

		.kit-select-content[data-modality='keyboard'] .highlight {
			transition: none;
		}

		.kit-select-item {
			position: relative;
			display: flex;
			align-items: center;
			gap: var(--kit-gap);
			min-height: var(--kit-row);
			padding: 0 calc(var(--kit-pad) - 0.25rem);
			border-radius: max(0px, var(--kit-radius-layer) - 5px);
			background: transparent;
			color: var(--kit-ink);
			font-size: 0.875rem;
			cursor: pointer;
		}

		.kit-select-icon {
			display: grid;
			flex: none;
			color: var(--kit-ink-muted);
			transition: color var(--kit-press) ease;
		}

		[data-highlighted] > .kit-select-icon {
			color: inherit;
		}

		.kit-select-text {
			flex: 1;
			min-width: 0;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		/* Bold is enough to show what matched. */
		.kit-select-text mark {
			background: none;
			color: inherit;
			font-weight: 600;
		}

		/* Keeps its place in every row, so the notes beside it line up. */
		.kit-select-check {
			color: var(--kit-accent-ink);
			display: grid;
			flex: none;
			width: 1.125rem;
			height: 1.125rem;
		}

		.kit-select-check:not([data-selected]) {
			visibility: hidden;
		}

		.kit-select-group {
			padding: 0.75rem 0.5rem 0.25rem;
			color: var(--kit-ink-muted);
			font-size: 0.8125rem;
			font-weight: 400;
		}

		/* A heading goes when the search leaves nothing under it. */
		.kit-select-list [data-slot='select-group']:not(:has(> [role='option']:not([hidden]))) {
			display: none;
		}

		/* Stays in the page while there are results, so screen readers hear it fill. */
		.kit-select-empty[data-empty] {
			padding: 1.25rem 0.75rem;
			color: var(--kit-ink-muted);
			font-size: 0.875rem;
			text-align: center;
		}

		/* 16px on touch screens, or iPhones zoom in. */
		.kit-select-content .kit-select-search {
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

		.kit-select-search::placeholder {
			color: var(--kit-ink-muted);
			opacity: 1;
		}

		@media (pointer: coarse) {
			.kit-select-content .kit-select-search {
				font-size: 1rem;
			}
		}

		.kit-select-content .kit-select-item[data-highlighted] {
			outline: none;
			background: transparent;
		}

		.kit-select-item[data-disabled] {
			color: var(--kit-ink-muted);
			opacity: 0.6;
			cursor: not-allowed;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.highlight:global([data-gliding]) {
			transition: none;
		}

		:global(.kit-select-content) {
			transition: opacity var(--kit-fast) var(--kit-ease);
		}

		.items,
		.choice,
		:global(.kit-select-content) :is(.current, .arrow) {
			transition: none;
		}

		:global(.kit-select-content:is([data-starting-style], [data-ending-style])) {
			clip-path: none;
			opacity: 0;
		}
	}
</style>
