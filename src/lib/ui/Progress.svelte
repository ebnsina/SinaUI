<script lang="ts">
	import { prefersReducedMotion } from 'svelte/motion';
	import { draw } from 'svelte/transition';
	import {
		Progress,
		ProgressIndicator,
		ProgressLabel,
		ProgressTrack,
		ProgressValue
	} from '@ui-sdk/svelte/progress';

	type Props = {
		label: string;
		/** How far along, or null when nobody knows. */
		value?: number | null;
		max?: number;
	};

	let { label, value = null, max = 100 }: Props = $props();
</script>

<Progress {value} {max} class="kit-progress">
	<ProgressLabel class="kit-label">{label}</ProgressLabel>
	{#if value !== null}
		<span class="value">
			{#if value >= max}
				<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
					<path
						d="M5 14L8.5 17.5L19 6.5"
						in:draw={{ delay: 200, duration: prefersReducedMotion.current ? 0 : 300 }}
					/>
				</svg>
			{/if}
			<ProgressValue class="kit-progress-value" />
		</span>
	{/if}
	<ProgressTrack class="kit-progress-track">
		<ProgressIndicator class="kit-progress-fill" />
	</ProgressTrack>
</Progress>

<style>
	.value {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}

	svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	:global {
		.kit-progress {
			display: grid;
			grid-template-columns: 1fr auto;
			gap: 0.625rem 1rem;
			width: 100%;
			max-width: 22rem;
			min-width: 0;
		}

		.kit-progress-value {
			color: var(--kit-ink-muted);
			font-size: 0.875rem;
			font-variant-numeric: tabular-nums;
		}

		.kit-progress-track {
			grid-column: 1 / -1;
			width: 100%;
			height: 6px;
			overflow: hidden;
			border-radius: var(--kit-radius-mark);
			background: var(--kit-fill);
		}

		/* Always full width and slid into place, so the page is never laid out again. */
		.kit-progress-fill {
			width: 100% !important;
			height: 100%;
			border-radius: inherit;
			background: var(--kit-ink);
			translate: calc(var(--progress-value) - 100%);
			transition: translate var(--kit-slow) var(--kit-ease);
		}

		[dir='rtl'] .kit-progress-fill {
			translate: calc(100% - var(--progress-value));
		}

		.kit-progress-fill[data-indeterminate] {
			width: 40% !important;
			translate: none;
			transition: none;
			animation: kit-progress-sweep 1.4s linear infinite;
		}

		@keyframes kit-progress-sweep {
			from {
				translate: -100%;
			}
			to {
				translate: 250%;
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-progress-fill {
				transition: none;
			}

			.kit-progress-fill[data-indeterminate] {
				width: 100% !important;
				animation: none;
				opacity: 0.4;
			}
		}
	}
</style>
