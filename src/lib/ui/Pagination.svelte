<script lang="ts">
	import {
		Pagination,
		PaginationEllipsis,
		PaginationItem,
		PaginationLink,
		PaginationList,
		PaginationNext,
		PaginationPrevious
	} from '@ui-sdk/svelte/pagination';
	import { flip } from 'svelte/animate';
	import { prefersReducedMotion } from 'svelte/motion';
	import { fade } from 'svelte/transition';
	import { glide } from './glide';
	import { words } from './words';

	type Props = {
		/** How many pages there are. */
		count: number;
		page?: number;
		/** Makes each one a real link, like (page) => `?page=${page}`. */
		href?: (page: number) => string;
		/** Names the pages for screen readers. */
		label?: string;
		previousLabel?: string;
		nextLabel?: string;
		/** What phones show instead of every number. */
		status?: (page: number, count: number) => string;
	};

	let {
		count,
		page = $bindable(1),
		href,
		label = words.pages,
		previousLabel = words.previousPage,
		nextLabel = words.nextPage,
		status = words.pageOf
	}: Props = $props();

	const duration = $derived(prefersReducedMotion.current ? 0 : 280);
</script>

{#snippet arrow(path: string)}
	<svg viewBox="0 0 24 24" width="1.125rem" height="1.125rem" aria-hidden="true"><path d={path} /></svg>
{/snippet}

<div class="room">
	<Pagination bind:page pageCount={count} getHref={href} aria-label={label} class="kit-pages">
		<span class="mark" aria-hidden="true" {@attach glide('[data-current]')}></span>
		<PaginationList class="kit-pages-list">
			{#snippet children({ items })}
				<PaginationItem>
					<PaginationPrevious class="kit-page" aria-label={previousLabel}>
						{@render arrow('M15 6C15 6 9.00001 10.4189 9 12C8.99999 13.5812 15 18 15 18')}
					</PaginationPrevious>
				</PaginationItem>
				<li class="status">{status(page, count)}</li>
				{#each items as item (item)}
					<li class="kit-page-item" in:fade={{ duration }} animate:flip={{ duration }}>
						{#if typeof item === 'number'}
							<PaginationLink page={item} class="kit-page">{words.number(item)}</PaginationLink>
						{:else}
							<PaginationEllipsis class="kit-page-gap">…</PaginationEllipsis>
						{/if}
					</li>
				{/each}
				<PaginationItem>
					<PaginationNext class="kit-page" aria-label={nextLabel}>
						{@render arrow('M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18')}
					</PaginationNext>
				</PaginationItem>
			{/snippet}
		</PaginationList>
	</Pagination>
</div>

<style>
	.room {
		container-type: inline-size;
		width: 100%;
	}

	svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	:global([dir='rtl']) svg {
		scale: -1 1;
	}

	.mark {
		position: absolute;
		inset: 0;
		background: var(--kit-accent-fill);
		opacity: 0;
		pointer-events: none;
	}

	.mark:global([data-gliding]) {
		transition: clip-path var(--kit-settle) var(--kit-spring);
	}

	.status {
		display: none;
		padding: 0 0.75rem;
		font-size: 0.875rem;
		font-variant-numeric: tabular-nums;
	}

	:global {
		.kit-pages {
			position: relative;
			display: block;
			width: fit-content;
			margin-inline: auto;
		}

		/* Above the mark. */
		.kit-pages-list {
			position: relative;
			display: flex;
			align-items: center;
			gap: 0;
			margin: 0;
			padding: 0;
			list-style: none;
		}

		.kit-page,
		.kit-page-gap {
			box-sizing: border-box;
			display: grid;
			place-items: center;
			width: var(--kit-height);
			min-width: 0;
			height: var(--kit-height);
			margin: 0;
			padding: 0;
			border: 0;
			border-radius: var(--kit-radius-small);
			background: transparent;
			color: var(--kit-ink-muted);
			font: inherit;
			font-size: 0.875rem;
			font-weight: 500;
			font-variant-numeric: tabular-nums;
			text-decoration: none;
			cursor: pointer;
			-webkit-user-select: none;
			user-select: none;
			-webkit-tap-highlight-color: transparent;
			transition: color var(--kit-fast) ease;
		}

		.kit-page-gap {
			cursor: default;
		}

		.kit-page[data-current] {
			color: var(--kit-accent-ink);
		}

		.kit-page[data-disabled] {
			opacity: 0.4;
			cursor: not-allowed;
		}

		.kit-page:focus-visible {
			outline: var(--kit-ring);
			outline-offset: -2px;
		}

		@media (hover: hover) and (pointer: fine) {
			.kit-page:hover:not([data-disabled], [data-current]) {
				color: var(--kit-ink);
			}
		}
	}

	/* Nine squares need this much. Below it, words say where you are. */
	@container (width < 25rem) {
		.mark,
		:global(.kit-page-item) {
			display: none;
		}

		.status {
			display: block;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.mark:global([data-gliding]) {
			transition: none;
		}
	}
</style>
