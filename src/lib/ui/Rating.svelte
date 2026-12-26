<script lang="ts">
	import { Field, FieldLabel } from '@ui-sdk/svelte/field';
	import { Rating, RatingItem } from '@ui-sdk/svelte/rating';

	type Props = {
		label: string;
		/** Keeps the label for screen readers only. */
		hideLabel?: boolean;
		value?: number | null;
		max?: number;
		/** Lets people pick halves too. */
		half?: boolean;
		/** Shows a score instead of asking for one. Any number works, like 4.3. */
		readonly?: boolean;
		/** Says a score out loud, like "4 out of 5". */
		sayScore?: (value: number, max: number) => string;
		name?: string;
		required?: boolean;
		disabled?: boolean;
	};

	let {
		label,
		hideLabel = false,
		value = $bindable(null),
		max = 5,
		half = false,
		readonly = false,
		sayScore = (value, max) => `${value} out of ${max}`,
		...rest
	}: Props = $props();

	const star =
		'M12.7972 2.90494C13.2554 3.57043 13.9479 4.70769 14.6514 6.04507C15.1942 7.07701 15.4657 7.59298 15.8551 7.86959C16.2444 8.14621 16.812 8.2313 17.9472 8.40149C19.5204 8.63736 20.6806 8.89214 21.3467 9.05516C21.735 9.15017 21.9976 9.50036 21.9976 9.9001C21.9976 10.1262 21.9127 10.344 21.7606 10.5113C21.0637 11.2777 20.3487 12.0836 19.4701 12.961C18.605 13.8249 18.1724 14.2569 18.0253 14.7261C17.8781 15.1954 17.9834 15.7792 18.1939 16.9469C18.3735 17.9433 18.5569 19.1306 18.6921 20.4219C18.7528 21.0024 18.2921 21.5 17.7085 21.5C17.6522 21.5 17.5967 21.4962 17.542 21.4824C17.0502 21.3578 15.919 20.7845 14.1246 19.7243C13.0722 19.1025 12.5461 18.7917 11.9993 18.7917C11.4526 18.7917 10.9265 19.1026 9.87427 19.7244C8.08025 20.7845 6.94977 21.3578 6.45797 21.4824C6.40334 21.4962 6.34784 21.5 6.29148 21.5C5.70788 21.5 5.24716 21.0024 5.30793 20.4219C5.44314 19.1306 5.6265 17.9433 5.80612 16.9469C6.01661 15.7792 6.12186 15.1954 5.97471 14.7261C5.82756 14.2569 5.395 13.8249 4.52987 12.961C3.65132 12.0836 2.93633 11.2777 2.23944 10.5113C2.08729 10.344 2.00244 10.1262 2.00244 9.9001C2.00244 9.50036 2.265 9.15017 2.65328 9.05516C3.31945 8.89214 4.4796 8.63736 6.05284 8.40149C7.18801 8.2313 7.75559 8.14621 8.14498 7.86958C8.53437 7.59295 8.80577 7.07698 9.34859 6.04505C10.0521 4.70768 10.7445 3.57044 11.2026 2.90495C11.3825 2.64364 11.6827 2.5 11.9999 2.5C12.3171 2.5 12.6173 2.64364 12.7972 2.90494Z';
</script>

{#snippet stars()}
	<Rating
		bind:value
		{max}
		step={half ? 0.5 : 1}
		readOnly={readonly}
		getValueLabel={(value, max) => (readonly ? `${label}: ${sayScore(value, max)}` : sayScore(value, max))}
		aria-label={hideLabel && !readonly ? label : undefined}
		class="kit-rating"
		{...rest}
	>
		<RatingItem class="kit-star">
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d={star} /></svg>
			<svg class="full" viewBox="0 0 24 24" aria-hidden="true"><path d={star} /></svg>
		</RatingItem>
	</Rating>
{/snippet}

{#if hideLabel || readonly}
	<!-- A score that only shows is an image, and the label is part of its name. -->
	<div class="kit-field shown">
		{#if !hideLabel}<span class="kit-label" aria-hidden="true">{label}</span>{/if}
		{@render stars()}
	</div>
{:else}
	<Field class="kit-field">
		<FieldLabel class="kit-label">{label}</FieldLabel>
		{@render stars()}
	</Field>
{/if}

<style>
	.shown {
		width: auto;
	}

	svg {
		grid-area: 1 / 1;
		width: 100%;
		height: 100%;
		fill: none;
		stroke: var(--kit-control);
		stroke-width: 1.5;
		stroke-linejoin: round;
	}

	/* Filled from the start, up to the score. */
	.full {
		clip-path: inset(0 calc(100% - var(--rating-fill, 0) * 100%) 0 0);
		fill: var(--kit-accent);
		stroke: var(--kit-accent-edge);
		transition: clip-path var(--kit-fast) var(--kit-ease);
	}

	:global([dir='rtl']) .full {
		clip-path: inset(0 0 0 calc(100% - var(--rating-fill, 0) * 100%));
	}

	:global {
		.kit-rating {
			display: inline-flex;
			gap: 0;
			width: max-content;
			/* The stars themselves start on the label's edge. */
			margin-inline: -2px;
			border: 0;
		}

		.kit-star {
			box-sizing: border-box;
			display: grid;
			width: 1.75rem;
			height: 1.75rem;
			padding: 2px;
			border-radius: var(--kit-radius-mark);
			color: inherit;
			cursor: pointer;
			transition: scale var(--kit-settle) var(--kit-spring);
			-webkit-tap-highlight-color: transparent;
		}

		.kit-star[data-readonly] {
			width: 1.375rem;
			height: 1.375rem;
			cursor: default;
		}

		.kit-star:active:not([data-readonly], [data-disabled]) {
			scale: 0.8;
			transition-duration: var(--kit-press);
		}

		.kit-star[data-disabled] {
			opacity: 0.5;
			cursor: not-allowed;
		}

		.kit-rating:has(:focus-visible) {
			outline: var(--kit-ring);
			outline-offset: 2px;
			border-radius: var(--kit-radius-mark);
		}

		.kit-star :focus-visible {
			outline: none;
		}

		@media (pointer: coarse) {
			.kit-star:not([data-readonly]) {
				width: 2.75rem;
				height: 2.75rem;
				padding: 0.5rem;
			}

			.kit-rating:not([data-readonly]) {
				margin-inline: -0.5rem;
			}
		}

		@media (hover: hover) and (pointer: fine) {
			.kit-star[data-highlighted]:hover:not(:active) {
				scale: 1.12;
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-star,
			.kit-star:active,
			.kit-star[data-highlighted]:hover {
				scale: 1 !important;
				transition: none;
			}
		}
	}
</style>
