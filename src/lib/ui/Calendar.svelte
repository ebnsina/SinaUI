<script lang="ts" generics="Mode extends 'single' | 'range' | 'multiple' = 'single'">
	import { Calendar, createCalendarController } from '@ui-sdk/svelte/calendar';
	import type { ComponentProps } from 'svelte';
	import CalendarMonths from './CalendarMonths.svelte';
	import { words } from './words';

	type Value = { single: string; range: [string, string]; multiple: string[] };
	type Props = {
		/** Names the calendar for screen readers. */
		label: string;
		/** One day, a first and a last day, or as many as people like. */
		mode?: Mode;
		/** Dates are text like "2026-12-28". */
		value?: Value[Mode] | null;
		/** Months side by side. They stack when there is no room. */
		months?: 1 | 2 | 3;
		/** The button that goes back to this month. */
		todayLabel?: string;
		min?: string;
		max?: string;
		/** Days nobody can pick, like { weekday: [0, 6] }, a date, or { from, to }. */
		unavailable?: ComponentProps<typeof Calendar>['unavailable'];
		/** The language of the names. The page's own by default. */
		locale?: string;
		disabled?: boolean;
	};

	let {
		label,
		mode,
		value = $bindable(null),
		months = 1,
		todayLabel = words.today,
		...rest
	}: Props = $props();

	const controller = createCalendarController();
	let view: CalendarMonths;
</script>

<Calendar
	aria-label={label}
	role="group"
	mode={mode ?? 'single'}
	{months}
	fixedWeeks
	bind:value={() => value as never, (next) => (value = next as typeof value)}
	onMonthChange={(next, details) => view.turn(next, details.source === 'keyboard')}
	{controller}
	class="kit-calendar-open"
	style="--months: {months}"
	{...rest}
>
	<CalendarMonths bind:this={view} {controller} {todayLabel} count={months} />
</Calendar>

<style>
	:global {
		.kit-calendar-open {
			box-sizing: border-box;
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			gap: 0.5rem;
			width: 100%;
			max-width: calc(18.5rem * var(--months));
			padding: 0.75rem;
			/* Holds the month while it slides. */
			overflow: clip;
			border: 1px solid var(--kit-line);
			border-radius: var(--kit-radius-layer);
			background: var(--kit-surface);
			color: var(--kit-ink);
		}
	}
</style>
