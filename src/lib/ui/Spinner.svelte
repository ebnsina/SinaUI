<script lang="ts">
	import { words } from './words';
	type Props = {
		/** Said by screen readers. Leave it empty when the words are right beside it. */
		label?: string;
		size?: 'small' | 'medium' | 'large';
		/** Waits this many milliseconds, so quick work never flashes a spinner. */
		delay?: number;
	};

	let { label = words.loading, size = 'medium', delay = 0 }: Props = $props();
</script>

<span
	class={['kit-spinner', size]}
	role={label ? 'status' : undefined}
	aria-hidden={label ? undefined : 'true'}
	style:--delay="{delay}ms"
>
	<span class="ring"></span>
	{#if label}<span class="spoken">{label}</span>{/if}
</span>

<style>
	.kit-spinner {
		--size: 1.25rem;

		position: relative;
		display: inline-block;
		flex: none;
		width: var(--size);
		height: var(--size);
		vertical-align: middle;
		animation: appear var(--kit-base) var(--kit-ease) var(--delay) backwards;
	}

	.small {
		--size: 1rem;
	}

	.large {
		--size: 2rem;
	}

	.ring {
		position: absolute;
		inset: 0;
		border: 2px solid color-mix(in srgb, currentColor 20%, transparent);
		border-top-color: currentColor;
		border-radius: 50%;
		animation: turn 700ms linear infinite;
	}

	.large > .ring {
		border-width: 3px;
	}

	.spoken {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@keyframes appear {
		from {
			opacity: 0;
			scale: 0.6;
		}
	}

	@keyframes turn {
		to {
			rotate: 360deg;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.kit-spinner {
			animation-name: none;
		}

		.ring {
			animation-duration: 3s;
		}
	}
</style>
