<script lang="ts">
	import type { Snippet } from 'svelte';
	import { words } from './words';

	type Props = {
		children: Snippet;
		/** How many lines show while it is closed. */
		lines?: number;
		open?: boolean;
		moreLabel?: string;
		lessLabel?: string;
	};

	let {
		children,
		lines = 3,
		open = $bindable(false),
		moreLabel = words.readMore,
		lessLabel = words.readLess
	}: Props = $props();

	const uid = $props.id();
	let full = $state(0);
	let short = $state(0);
	// Only a press glides. Turning the phone must follow at once.
	let moving = $state(false);

	/** Short enough to show whole, so there is nothing to open. */
	const fits = $derived(full > 0 && full <= short + 1);
</script>

<div>
	<div
		id="{uid}-text"
		class={['window', { open, fits, moving }]}
		style:--lines={lines}
		style:height={full ? `${open || fits ? full : short}px` : undefined}
		ontransitionend={(event) => {
			if (event.target === event.currentTarget && event.propertyName === 'height') moving = false;
		}}
	>
		<div bind:offsetHeight={full}>{@render children()}</div>
		<!-- As tall as the lines that show, whatever the font. -->
		<div class="ruler" aria-hidden="true" bind:offsetHeight={short}></div>
	</div>
	{#if !fits}
		<button
			type="button"
			class="kit-touch"
			aria-expanded={open}
			aria-controls="{uid}-text"
			onclick={() => {
				moving = true;
				open = !open;
			}}
		>
			{open ? lessLabel : moreLabel}
			<svg viewBox="0 0 24 24" width="1.125rem" height="1.125rem" aria-hidden="true">
				<path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9" />
			</svg>
		</button>
	{/if}
</div>

<style>
	@property --veil {
		syntax: '<length>';
		inherits: false;
		initial-value: 0px;
	}

	.window {
		--veil: 1.5lh;

		position: relative;
		height: calc(var(--lines) * 1lh);
		overflow: hidden;
		mask-image: linear-gradient(#000 calc(100% - var(--veil)), transparent);
	}

	.window:is(.open, .fits) {
		--veil: 0px;
	}

	.moving {
		transition:
			height var(--kit-settle) var(--kit-ease),
			--veil var(--kit-settle) var(--kit-ease);
	}

	.window :global(p) {
		margin: 0;
	}

	.window :global(p + p) {
		margin-top: 0.75em;
	}

	.ruler {
		position: absolute;
		top: 0;
		width: 1px;
		height: calc(var(--lines) * 1lh);
		visibility: hidden;
	}

	button {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		margin-top: 0.5rem;
		padding: 0;
		border: 0;
		border-radius: var(--kit-radius-mark);
		background: transparent;
		color: var(--kit-accent-ink);
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
		line-height: 1.5rem;
		cursor: pointer;
	}

	button:focus-visible {
		outline: var(--kit-ring);
		outline-offset: 2px;
	}

	svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition: rotate var(--kit-settle) var(--kit-spring);
	}

	[aria-expanded='true'] svg {
		rotate: 180deg;
	}

	@media (prefers-reduced-motion: reduce) {
		.moving,
		svg {
			transition: none;
		}
	}
</style>
