<script lang="ts" generics="Range extends boolean = false">
	import { todayDate } from '@ui-sdk/core/date';
	import {
		CalendarDay,
		CalendarGrid,
		CalendarHeading,
		CalendarNext,
		CalendarPrevious,
		CalendarWeekday,
		CalendarWeekdays,
		CalendarWeeks,
		DatePicker,
		DatePickerContent,
		DatePickerInput,
		DatePickerTrigger,
		createDatePickerController
	} from '@ui-sdk/svelte/date-picker';
	import { prefersReducedMotion } from 'svelte/motion';
	import type { ComponentProps } from 'svelte';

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
		todayLabel = 'Today',
		disabled = false,
		...rest
	}: Props = $props();

	const uid = $props.id();
	let box = $state<HTMLElement>();
	let grid = $state<HTMLElement>();
	const controller = createDatePickerController();

	/** The new month comes in from the side it lies on. Keyboard moves are instant. */
	function turn(next: string, keyboard: boolean) {
		const from = next < controller.getMonth() ? -1 : 1;
		if (grid && !keyboard && !prefersReducedMotion.current) {
			const { transitionDuration, transitionTimingFunction } = getComputedStyle(grid);
			grid.animate(
				{ translate: [`${from * 24}px`, '0px'], opacity: [0, 1] },
				{ duration: parseFloat(transitionDuration) * 1000, easing: transitionTimingFunction }
			);
		}
	}
</script>

{#snippet arrow(path: string)}
	<svg viewBox="0 0 24 24" aria-hidden="true"><path d={path} /></svg>
{/snippet}

<div class="kit-field" role="group" aria-labelledby="{uid}-label">
	<span class="kit-label" id="{uid}-label">{label}</span>
	<DatePicker
		mode={range ? 'range' : 'single'}
		bind:value={() => value as never, (next) => (value = next as typeof value)}
		onMonthChange={(next, details) => turn(next, details.source === 'keyboard')}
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
			<div class="top">
				<CalendarHeading class="kit-calendar-heading" />
				<button
					type="button"
					class="today kit-touch"
					onclick={() => controller.setMonth(todayDate().slice(0, 7))}
				>
					{todayLabel}
				</button>
				<CalendarPrevious class="kit-calendar-turn kit-touch">
					{@render arrow('M15 6C15 6 9.00001 10.4189 9 12C8.99999 13.5812 15 18 15 18')}
				</CalendarPrevious>
				<CalendarNext class="kit-calendar-turn kit-touch">
					{@render arrow('M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18')}
				</CalendarNext>
			</div>
			<div class="month" bind:this={grid}>
				<CalendarGrid class="kit-calendar-grid">
					<CalendarWeekdays>
						{#snippet children(index)}<CalendarWeekday {index} class="kit-calendar-name" />{/snippet}
					</CalendarWeekdays>
					<CalendarWeeks>
						{#snippet children(cell)}<CalendarDay value={cell.date} class="kit-calendar-day" />{/snippet}
					</CalendarWeeks>
				</CalendarGrid>
			</div>
		</DatePickerContent>
	</DatePicker>
</div>

<style>
	svg {
		display: block;
		width: 18px;
		height: 18px;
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

	.top {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}

	.today {
		height: 2rem;
		padding: 0 0.5rem;
		border: 0;
		border-radius: var(--kit-radius-small);
		background: transparent;
		color: var(--kit-ink-muted);
		font: inherit;
		font-size: 0.875rem;
		cursor: pointer;
		transition: scale var(--kit-press) var(--kit-ease);
	}

	.today:active {
		scale: 0.95;
	}

	.today:focus-visible {
		outline: var(--kit-ring);
		outline-offset: 0;
	}

	@media (hover: hover) and (pointer: fine) {
		.today:hover {
			background: var(--kit-fill);
			color: var(--kit-ink);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.today:active {
			scale: 1;
		}
	}

	/* The script reads its timing from here. */
	.month {
		transition: translate var(--kit-slow) var(--kit-ease);
	}

	:global {
		.kit-date {
			display: block;
			width: 100%;
			max-width: none;
		}

		.box > .kit-date-button,
		.top > .kit-calendar-turn {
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

		.top > .kit-calendar-turn {
			border-radius: var(--kit-radius-small);
			transition: scale var(--kit-press) var(--kit-ease);
		}

		.top > .kit-calendar-turn:active {
			scale: 0.9;
		}

		.top > .kit-calendar-turn[data-disabled] {
			opacity: 0.4;
			cursor: not-allowed;
		}

		:is(.box > .kit-date-button, .top > .kit-calendar-turn):focus-visible {
			outline: var(--kit-ring);
			outline-offset: 0;
		}

		@media (hover: hover) and (pointer: fine) {
			.box > .kit-date-button:hover {
				color: var(--kit-ink);
			}

			.top > .kit-calendar-turn:hover:not([data-disabled]) {
				background: var(--kit-fill);
				color: var(--kit-ink);
			}
		}

		.kit-calendar {
			box-sizing: border-box;
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			gap: 0.5rem;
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

		.top > .kit-calendar-heading {
			flex: 1;
			margin: 0;
			padding-inline-start: 0.625rem;
			font-size: 0.9375rem;
			font-weight: 600;
			letter-spacing: -0.01em;
			line-height: 2rem;
			text-align: start;
		}

		/* A real table, so screen readers can say the weekday of each date. */
		.kit-calendar-grid {
			width: 100%;
			margin: 0;
			border-collapse: separate;
			border-spacing: 0 2px;
			table-layout: fixed;
		}

		.kit-calendar-grid :is(.kit-calendar-name, .kit-calendar-day) {
			box-sizing: border-box;
			width: auto;
			padding: 0;
			border: 0;
			text-align: center;
			vertical-align: middle;
		}

		.kit-calendar-name {
			height: 1.75rem;
			color: var(--kit-ink-muted);
			font-size: 0.8125rem;
			font-weight: 400;
		}

		.kit-calendar-day {
			position: relative;
			height: var(--kit-row);
			border-radius: var(--kit-radius-small);
			outline: none;
			color: var(--kit-ink);
			font-size: 0.875rem;
			font-variant-numeric: tabular-nums;
			cursor: pointer;
			-webkit-tap-highlight-color: transparent;
		}

		/* Today has a dot, so it never looks picked. */
		.kit-calendar-day[data-today] {
			color: var(--kit-accent-ink);
			font-weight: 600;
			text-decoration: none;
		}

		.kit-calendar-day[data-today]::after {
			position: absolute;
			bottom: 4px;
			left: calc(50% - 2px);
			width: 4px;
			height: 4px;
			border-radius: 50%;
			background: currentColor;
			content: '';
		}

		.kit-calendar-day[data-range-middle] {
			border-radius: 0;
			background: var(--kit-accent-fill);
			box-shadow: none;
			color: var(--kit-accent-ink);
		}

		.kit-calendar-day:is(
				[data-selected]:not([data-range-middle]),
				[data-range-start],
				[data-range-end]
			) {
			background: var(--kit-accent);
			color: var(--kit-on-accent);
		}

		/* The ends of a range are square on the inside, where the days between join them. */
		.kit-calendar-day[data-range-start]:not([data-range-end]) {
			border-start-end-radius: 0;
			border-end-end-radius: 0;
		}

		.kit-calendar-day[data-range-end]:not([data-range-start]) {
			border-start-start-radius: 0;
			border-end-start-radius: 0;
		}

		.kit-calendar-day:is([data-outside], [data-disabled], [data-unavailable]) {
			color: var(--kit-ink-muted);
			opacity: 0.6;
			cursor: not-allowed;
		}

		.kit-calendar-day[data-unavailable] {
			text-decoration: line-through;
		}

		.kit-calendar-day[data-outside] {
			visibility: hidden;
		}

		.kit-calendar-day:focus-visible {
			z-index: 1;
			outline: var(--kit-ring);
			outline-offset: 1px;
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-calendar[data-presentation='popover']:is([data-starting-style], [data-ending-style]) {
				translate: none !important;
				scale: 1;
			}

			.top > .kit-calendar-turn:active {
				scale: 1;
			}
		}
	}
</style>
