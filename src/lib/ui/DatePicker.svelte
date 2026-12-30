<script lang="ts" generics="Range extends boolean = false">
	import {
		DatePicker,
		DatePickerContent,
		DatePickerInput,
		DatePickerTrigger,
		createDatePickerController
	} from '@ui-sdk/svelte/date-picker';
	import type { ComponentProps } from 'svelte';
	import CalendarMonths from './CalendarMonths.svelte';
	import { words } from './words';

	type Props = {
		label: string;
		/** Dates are text like "2026-12-28". A range is a list of two. */
		value?: (Range extends true ? [string, string] : string) | null;
		/** Picks a first and a last day. */
		range?: Range;
		/** Names for the two ends of a range. */
		endLabels?: [string, string];
		placeholder?: string;
		/** The button that goes back to this month. */
		todayLabel?: string;
		min?: string;
		max?: string;
		/** Days nobody can pick, like { weekday: [0, 6] }, a date, or { from, to }. */
		unavailable?: ComponentProps<typeof DatePicker>['unavailable'];
		/** The language of the names. The page's own by default. */
		locale?: string;
		name?: string;
		required?: boolean;
		disabled?: boolean;
	};

	let {
		label,
		value = $bindable(null),
		range,
		endLabels = ['First day', 'Last day'],
		placeholder,
		todayLabel = words.today,
		disabled = false,
		...rest
	}: Props = $props();

	const uid = $props.id();
	let box = $state<HTMLElement>();
	let view = $state<CalendarMonths>();
	const controller = createDatePickerController();
</script>

<div class="kit-field" role="group" aria-labelledby="{uid}-label">
	<span class="kit-label" id="{uid}-label">{label}</span>
	<DatePicker
		mode={range ? 'range' : 'single'}
		bind:value={() => value as never, (next) => (value = next as typeof value)}
		onMonthChange={(next, details) => view?.turn(next, details.source === 'keyboard')}
		presentation="auto"
		{controller}
		{disabled}
		class="kit-date"
		{...rest}
	>
		<div class="kit-box box" bind:this={box}>
			<DatePickerInput
				class="kit-bare"
				aria-label={range ? endLabels[0] : label}
				{placeholder}
			/>
			{#if range}
				<span class="to" aria-hidden="true">–</span>
				<DatePickerInput end class="kit-bare" aria-label={endLabels[1]} {placeholder} />
			{/if}
			<DatePickerTrigger class="kit-date-button kit-touch">
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path d="M16 2V6M8 2V6" />
					<path d="M13 4H11C7.22876 4 5.34315 4 4.17157 5.17157C3 6.34315 3 8.22876 3 12V14C3 17.7712 3 19.6569 4.17157 20.8284C5.34315 22 7.22876 22 11 22H13C16.7712 22 18.6569 22 19.8284 20.8284C21 19.6569 21 17.7712 21 14V12C21 8.22876 21 6.34315 19.8284 5.17157C18.6569 4 16.7712 4 13 4Z" />
					<path d="M3 10H21" />
				</svg>
			</DatePickerTrigger>
		</div>
		<DatePickerContent class="kit-calendar" anchor={box} align="start" sideOffset={6}>
			<CalendarMonths bind:this={view} {controller} {todayLabel} />
		</DatePickerContent>
	</DatePicker>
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
		padding-inline-end: 0.25rem;
	}

	.to {
		color: var(--kit-ink-muted);
	}

	:global {
		.kit-date {
			display: block;
			width: 100%;
			max-width: none;
		}

		.box > .kit-date-button {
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
		}

		.box > .kit-date-button:focus-visible {
			outline: var(--kit-ring);
			outline-offset: 0;
		}

		@media (hover: hover) and (pointer: fine) {
			.box > .kit-date-button:hover {
				color: var(--kit-ink);
			}
		}

		.kit-calendar {
			box-sizing: border-box;
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			gap: var(--kit-gap);
			max-width: none;
			padding: 0.75rem;
			/* Holds the month while it slides. */
			overflow: hidden auto;
			border: 1px solid var(--kit-line);
			background: var(--kit-surface);
			color: var(--kit-ink);
		}

		.kit-calendar[data-presentation='popover'] {
			width: min(18.5rem, 100vw - 2rem);
			max-height: var(--available-height);
			border-radius: var(--kit-radius-layer);
			box-shadow: var(--kit-shadow);
			transform-origin: var(--transform-origin);
			transition:
				opacity var(--kit-fast) var(--kit-ease),
				translate var(--kit-settle) var(--kit-spring),
				scale var(--kit-settle) var(--kit-spring);
		}

		.kit-calendar[data-presentation='popover']:is([data-starting-style], [data-ending-style]) {
			opacity: 0;
			translate: 0 -0.5rem;
			scale: 0.96;
		}

		.kit-calendar[data-presentation='popover'][data-side='top']:is(
				[data-starting-style],
				[data-ending-style]
			) {
			translate: 0 0.5rem;
		}

		.kit-calendar[data-presentation='popover'][data-ending-style] {
			transition-duration: var(--kit-press);
			transition-timing-function: var(--kit-ease);
		}

		/* On phones, a sheet like the drawer's, with a grip to swipe it away. */
		.kit-calendar[data-presentation='sheet'] {
			--sheet-backdrop: var(--kit-overlay);

			width: 100%;
			padding: 1.5rem 1rem max(1rem, env(safe-area-inset-bottom));
			border-width: 1px 0 0;
			border-radius: var(--kit-radius-panel) var(--kit-radius-panel) 0 0;
		}

		.kit-calendar[data-presentation='sheet']::before {
			position: absolute;
			top: 0.75rem;
			left: calc(50% - 1.125rem);
			width: 2.25rem;
			height: 4px;
			border-radius: var(--kit-radius-mark);
			background: var(--kit-control);
			opacity: 0.5;
			content: '';
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-calendar[data-presentation='popover']:is([data-starting-style], [data-ending-style]) {
				translate: none !important;
				scale: 1;
			}
		}
	}
</style>
