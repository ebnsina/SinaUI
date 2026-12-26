<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type TimelineEvent = {
		/** Tells events apart when the list changes. */
		id: string;
		title: string;
		/** The time as people read it, like "Mar 3" or "2 hours ago". */
		time?: string;
		/** The same time for machines, like "2026-03-03". */
		datetime?: string;
		text?: string;
		/** For a process with steps. Leave it out for a plain history. */
		status?: 'done' | 'current' | 'upcoming';
		icon?: Snippet;
	};
</script>

<script lang="ts">
	import { cubicOut } from 'svelte/easing';
	import { flip } from 'svelte/animate';
	import { prefersReducedMotion } from 'svelte/motion';
	import { fly } from 'svelte/transition';

	type Props = {
		/** Names the list for screen readers. */
		label: string;
		events: TimelineEvent[];
		/** What the status of a step is called, said after its title. */
		statusLabels?: Record<'done' | 'current' | 'upcoming', string>;
	};

	let {
		label,
		events,
		statusLabels = { done: 'Done', current: 'Now', upcoming: 'Next' }
	}: Props = $props();

	const time = (duration: number) => (prefersReducedMotion.current ? 0 : duration);
</script>

<ol class="kit-timeline" aria-label={label}>
	{#each events as event (event.id)}
		<li
			class={event.status}
			aria-current={event.status === 'current' ? 'step' : undefined}
			animate:flip={{ duration: time(400), easing: cubicOut }}
			in:fly={{ y: -12, duration: time(320), delay: time(80) }}
			out:fly={{ y: -8, duration: time(160) }}
		>
			<span class={['mark', { picture: event.icon }]} aria-hidden="true">
				{#if event.icon}
					{@render event.icon()}
				{:else}
					<svg viewBox="0 0 24 24"><path d="M5 14L8.5 17.5L19 6.5" /></svg>
				{/if}
			</span>
			<div class="words">
				<div class="top">
					<span class="title">{event.title}</span>
					{#if event.status}<span class="spoken">, {statusLabels[event.status]}</span>{/if}
					{#if event.time}<time datetime={event.datetime}>{event.time}</time>{/if}
				</div>
				{#if event.text}<p class="text">{event.text}</p>{/if}
			</div>
		</li>
	{/each}
</ol>

<style>
	ol {
		display: grid;
		width: 100%;
		min-width: 0;
		margin: 0;
		padding: 0;
		color: var(--kit-ink);
		list-style: none;
	}

	li {
		--mark: 1.25rem;

		position: relative;
		display: grid;
		grid-template-columns: var(--mark) minmax(0, 1fr);
		gap: 0.875rem;
		padding-bottom: 1.5rem;
	}

	li:has(.picture) {
		--mark: 2rem;
	}

	li:last-child {
		padding-bottom: 0;
	}

	/* The way to the next event: gray, with the part that is done drawn over it. */
	li:not(:last-child)::before,
	li:not(:last-child)::after {
		position: absolute;
		inset-block: calc(max(var(--mark), 1.5rem) + 0.125rem) 0;
		inset-inline-start: calc(var(--mark) / 2 - 1px);
		width: 2px;
		background: var(--kit-line);
		content: '';
	}

	li:not(:last-child)::after {
		background: var(--kit-accent-edge);
		scale: 1 0;
		transform-origin: top;
		transition: scale var(--kit-slow) var(--kit-ease);
	}

	.done:not(:last-child)::after {
		scale: 1 1;
	}

	/* The dot and the hidden check share one place, or the check pushes the dot up. */
	.mark::before,
	.mark > svg {
		grid-area: 1 / 1;
	}

	/* A dot for a plain event. With a status it grows into a circle that holds the check. */
	.mark {
		position: relative;
		display: grid;
		place-items: center;
		align-self: start;
		box-sizing: border-box;
		width: var(--mark);
		height: var(--mark);
		margin-top: 0.125rem;
		border-radius: 50%;
	}

	li:not(.done, .current, .upcoming) > .mark:not(.picture)::before {
		width: 0.625rem;
		height: 0.625rem;
		border-radius: 50%;
		background: var(--kit-control);
		content: '';
	}

	:is(.done, .current, .upcoming) > .mark {
		border: 2px solid var(--kit-control);
		transition:
			border-color var(--kit-base) var(--kit-ease),
			background-color var(--kit-base) var(--kit-ease);
	}

	:is(.done, .current) > .mark {
		border-color: var(--kit-accent-edge);
	}

	.done > .mark {
		background: var(--kit-accent);
		color: var(--kit-on-accent);
	}

	/* The step people are at has a full middle. */
	:is(.done, .current, .upcoming) > .mark:not(.picture)::before {
		position: absolute;
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background: var(--kit-accent-edge);
		scale: 0;
		transition: scale var(--kit-settle) var(--kit-spring);
		content: '';
	}

	.current > .mark:not(.picture)::before {
		scale: 1;
	}

	svg {
		width: 0.875rem;
		height: 0.875rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.5;
		stroke-linecap: round;
		stroke-linejoin: round;
		opacity: 0;
		scale: 0.5;
		transition:
			opacity var(--kit-fast) var(--kit-ease),
			scale var(--kit-settle) var(--kit-spring);
	}

	.done svg {
		opacity: 1;
		scale: 1;
	}

	.picture {
		margin-top: -0.25rem;
		border-radius: var(--kit-radius-small);
		background: var(--kit-fill);
	}

	.picture > :global(svg) {
		width: 1rem;
		height: 1rem;
		opacity: 1;
		scale: 1;
	}

	.words {
		min-width: 0;
	}

	.top {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0 1rem;
		font-size: 0.9375rem;
		line-height: 1.5rem;
	}

	.title {
		font-weight: 500;
		overflow-wrap: anywhere;
	}

	.upcoming .title {
		color: var(--kit-ink-muted);
	}

	time {
		color: var(--kit-ink-muted);
		font-size: 0.8125rem;
		font-variant-numeric: tabular-nums;
	}

	.words > .text {
		margin: 0;
		color: var(--kit-ink-muted);
		font-size: 0.875rem;
		line-height: 1.375rem;
		text-wrap: pretty;
	}

	.spoken {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (prefers-reduced-motion: reduce) {
		li::after,
		.mark::before,
		svg {
			transition: none !important;
		}
	}
</style>
