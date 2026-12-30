<script lang="ts" generics="Item">
	import {
		Carousel,
		CarouselContent,
		CarouselIndicator,
		CarouselIndicatorGroup,
		CarouselItem,
		CarouselNext,
		CarouselPlayToggle,
		CarouselPrevious,
		CarouselViewport
	} from '@ui-sdk/svelte/carousel';
	import type { Snippet } from 'svelte';
	import { words } from './words';

	type Props = {
		/** Names the carousel for screen readers. */
		label: string;
		items: Item[];
		slide: Snippet<[Item, number]>;
		/** The page people are on, from 1. */
		page?: number;
		/** How many fit side by side. Phones always get one, with a little of the next. */
		perPage?: number;
		loop?: boolean;
		/** Turns the page by itself after this many seconds, with a button to stop it. */
		autoplay?: number;
		previousLabel?: string;
		nextLabel?: string;
		playLabel?: string;
		pauseLabel?: string;
		pageLabel?: (page: number) => string;
	};

	let {
		label,
		items,
		slide,
		page = $bindable(1),
		perPage = 1,
		loop = false,
		autoplay,
		previousLabel = words.previous,
		nextLabel = words.next,
		playLabel = words.play,
		pauseLabel = words.pause,
		pageLabel = words.page
	}: Props = $props();
</script>

{#snippet icon(path: string)}
	<svg viewBox="0 0 24 24" aria-hidden="true"><path d={path} /></svg>
{/snippet}

<Carousel
	aria-label={label}
	bind:page
	{loop}
	defaultPlaying={!!autoplay}
	interval={(autoplay ?? 5) * 1000}
	class={['kit-carousel', { several: perPage > 1 }]}
	style="--per-page: {perPage}"
>
	<CarouselViewport class="kit-carousel-view">
		<CarouselContent class="kit-carousel-row">
			{#each items as item, index (index)}
				<CarouselItem class="kit-carousel-item">
					<div class="slide">{@render slide(item, index)}</div>
				</CarouselItem>
			{/each}
		</CarouselContent>
	</CarouselViewport>
	<div class="controls">
		<CarouselIndicatorGroup aria-label={label} class="kit-carousel-pages">
			{#snippet children(state)}
				{#each { length: state.pageCount ?? Math.max(1, items.length - perPage + 1) }, index (index)}
					<CarouselIndicator
						page={index + 1}
						aria-label={pageLabel(index + 1)}
						class="kit-carousel-page kit-touch"
					/>
				{/each}
			{/snippet}
		</CarouselIndicatorGroup>
		<div class="buttons">
			{#if autoplay}
				<CarouselPlayToggle class="kit-button ghost small square kit-touch">
					{#snippet children(state)}
						{@render icon(
							state.playing
								? 'M4 7C4 5.58579 4 4.87868 4.43934 4.43934C4.87868 4 5.58579 4 7 4C8.41421 4 9.12132 4 9.56066 4.43934C10 4.87868 10 5.58579 10 7V17C10 18.4142 10 19.1213 9.56066 19.5607C9.12132 20 8.41421 20 7 20C5.58579 20 4.87868 20 4.43934 19.5607C4 19.1213 4 18.4142 4 17V7ZM14 7C14 5.58579 14 4.87868 14.4393 4.43934C14.8787 4 15.5858 4 17 4C18.4142 4 19.1213 4 19.5607 4.43934C20 4.87868 20 5.58579 20 7V17C20 18.4142 20 19.1213 19.5607 19.5607C19.1213 20 18.4142 20 17 20C15.5858 20 14.8787 20 14.4393 19.5607C14 19.1213 14 18.4142 14 17V7Z'
								: 'M18.8906 12.846C18.5371 14.189 16.8667 15.138 13.5257 17.0361C10.296 18.8709 8.6812 19.7884 7.37983 19.4196C6.8418 19.2671 6.35159 18.9776 5.95624 18.5787C5 17.6139 5 15.7426 5 12C5 8.2574 5 6.3861 5.95624 5.42132C6.35159 5.02245 6.8418 4.73288 7.37983 4.58042C8.6812 4.21165 10.296 5.12907 13.5257 6.96393C16.8667 8.86197 18.5371 9.811 18.8906 11.154C19.0365 11.7084 19.0365 12.2916 18.8906 12.846Z'
						)}
						<span class="spoken">{state.playing ? pauseLabel : playLabel}</span>
					{/snippet}
				</CarouselPlayToggle>
			{/if}
			<CarouselPrevious class="kit-button small square kit-touch turn" aria-label={previousLabel}>
				{@render icon('M15 6C15 6 9.00001 10.4189 9 12C8.99999 13.5812 15 18 15 18')}
			</CarouselPrevious>
			<CarouselNext class="kit-button small square kit-touch turn" aria-label={nextLabel}>
				{@render icon('M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18')}
			</CarouselNext>
		</div>
	</div>
</Carousel>

<style>
	svg {
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* A slide on its way in or out is a little smaller, so the one you came for steps forward. */
	.slide {
		--away: var(--carousel-item-progress, 0);

		height: 100%;
		scale: calc(1 - 0.05 * max(var(--away), var(--away) * -1));
	}

	.controls {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.buttons {
		display: flex;
		flex: none;
		gap: 0.5rem;
		margin-inline-start: auto;
	}

	.spoken {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	:global {
		.kit-carousel {
			container-type: inline-size;
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			gap: 0.75rem;
			width: 100%;
			max-width: none;
			min-width: 0;
		}

		.kit-carousel > .kit-carousel-view {
			grid-area: auto;
			border-radius: var(--kit-radius-panel);
			outline-offset: 2px;
			scrollbar-width: none;
		}

		.kit-carousel-view::-webkit-scrollbar {
			display: none;
		}

		.kit-carousel-view:focus-visible {
			outline: var(--kit-ring);
		}

		.kit-carousel-view[data-dragging] {
			cursor: grabbing;
			-webkit-user-select: none;
			user-select: none;
		}

		.kit-carousel-row {
			gap: 1rem;
		}

		.kit-carousel-item {
			box-sizing: border-box;
			flex-basis: 100%;
			min-width: 0;
		}

		.kit-carousel.several .slide {
			scale: 1;
		}

		.kit-carousel.several .kit-carousel-item {
			flex-basis: calc((100% - 1rem * (var(--per-page) - 1)) / var(--per-page));
		}

		@container (max-width: 34rem) {
			.kit-carousel.several .kit-carousel-item {
				flex-basis: 85%;
			}
		}

		.kit-carousel-pages {
			display: flex;
			flex-wrap: wrap;
			gap: 0;
			min-width: 0;
			margin-inline-start: -0.1875rem;
		}

		/* A short bar in a taller button, so a pointer hits it easily. */
		.kit-carousel-pages > .kit-carousel-page {
			position: relative;
			width: 1.625rem;
			height: 1.5rem;
			margin: 0;
			padding: 0;
			border: 0;
			border-radius: var(--kit-radius-mark);
			background: none;
			font: inherit;
			cursor: pointer;
		}

		.kit-carousel-page::before,
		.kit-carousel-page[data-selected]::after {
			position: absolute;
			inset: calc(50% - 1.5px) 0.1875rem auto;
			width: auto;
			min-width: 0;
			height: 3px;
			border-radius: var(--kit-radius-mark);
			background: var(--kit-control);
			opacity: 0.45;
			translate: none;
			transition: opacity var(--kit-press) ease;
			content: '';
		}

		.kit-carousel-page[data-selected]::after {
			background: var(--kit-accent-edge);
			opacity: 1;
			transform-origin: left;
			animation: kit-carousel-arrive var(--kit-base) var(--kit-ease);
		}

		/* While it turns by itself, the bar shows how long is left. */
		.kit-carousel[data-playing] .kit-carousel-page[data-selected]::after {
			animation: kit-carousel-arrive var(--carousel-interval) linear;
		}

		.kit-carousel[data-paused] .kit-carousel-page[data-selected]::after {
			animation-play-state: paused;
		}

		@keyframes kit-carousel-arrive {
			from {
				scale: 0 1;
			}
		}

		.kit-carousel-page:focus-visible {
			outline: var(--kit-ring);
			outline-offset: 0;
		}

		[dir='rtl'] .kit-carousel .turn > svg {
			scale: -1 1;
		}

		@media (hover: hover) and (pointer: fine) {
			.kit-carousel-page:hover::before {
				opacity: 1;
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-carousel .slide {
				scale: 1;
			}

			.kit-carousel-page[data-selected]::after {
				animation: none !important;
			}
		}
	}
</style>
