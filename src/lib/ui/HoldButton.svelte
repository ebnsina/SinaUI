<script lang="ts">
	import type { Snippet } from 'svelte';
	import { words } from './words';

	type Props = {
		/** The button, like "Hold to delete". */
		label: string;
		/** Sits before the label. */
		icon?: Snippet;
		doneLabel: string;
		/** Shown after a press too short to count, and read out. */
		againLabel?: string;
		/** How long to hold, in milliseconds. */
		time?: number;
		onheld: () => void;
		disabled?: boolean;
	};

	let {
		label,
		icon,
		doneLabel,
		againLabel = words.pressAgain,
		time = 1200,
		onheld,
		disabled = false
	}: Props = $props();

	let holding = $state(false);
	let done = $state(false);
	/** Screen readers and voice control can only press, so for them a second press confirms. */
	let armed = $state(false);
	let button: HTMLElement;
	/** Keeps its width while it says it is done, so nothing beside it jumps. */
	let width = $state<number>();
	let timer = 0;
	let held = false;

	const text = $derived(done ? doneLabel : armed ? againLabel : label);

	function finish() {
		width = button.offsetWidth;
		holding = armed = false;
		done = true;
		navigator.vibrate?.(12);
		onheld();
		timer = window.setTimeout(() => {
			done = false;
			width = undefined;
		}, 2000);
	}

	function start() {
		if (holding || done || disabled) return;
		held = holding = true;
		timer = window.setTimeout(finish, time);
	}

	function stop() {
		if (!holding) return;
		holding = false;
		clearTimeout(timer);
	}

	function onclick() {
		// A finger or a key came first, so this click is only the end of that hold.
		if (held || done) {
			held = false;
			return;
		}
		if (armed) finish();
		else armed = true;
	}

	const isPress = (event: KeyboardEvent) => event.key === 'Enter' || event.key === ' ';

	$effect(() => () => clearTimeout(timer));
</script>

{#snippet content()}
	{#if done}
		<svg viewBox="0 0 24 24" width="1.125rem" height="1.125rem">
			<path pathLength="1" d="M5 14L8.5 17.5L19 6.5" />
		</svg>
	{:else}
		{@render icon?.()}
	{/if}
	{#key text}<span class="text">{text}</span>{/key}
{/snippet}

<button
	bind:this={button}
	type="button"
	class={['kit-button hold', { holding, done }]}
	style:--time="{time}ms"
	style:min-width={width ? `${width}px` : undefined}
	{disabled}
	onpointerdown={(event) => event.button === 0 && start()}
	onpointerup={stop}
	onpointerleave={stop}
	onpointercancel={stop}
	oncontextmenu={(event) => holding && event.preventDefault()}
	onkeydown={(event) => isPress(event) && !event.repeat && start()}
	onkeyup={(event) => isPress(event) && stop()}
	onblur={() => {
		stop();
		held = armed = false;
	}}
	{onclick}
>
	{@render content()}
	<!-- The same words in the filled colors, uncovered from the start edge. -->
	<span class="fill" aria-hidden="true">{@render content()}</span>
</button>
<!-- Outside the button: a dialog hides everything behind it but this kind of message. -->
<span class="spoken" role="status">{done ? doneLabel : armed ? againLabel : ''}</span>

<style>
	.hold {
		position: relative;
		overflow: clip;
		touch-action: manipulation;
		-webkit-touch-callout: none;
	}

	/* The fill shows the press. Shrinking too makes the words jump when it settles. */
	.kit-button.hold:active {
		scale: 1;
	}

	.fill {
		position: absolute;
		inset: -1px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		background: var(--kit-accent);
		color: var(--kit-on-accent);
		clip-path: inset(0 100% 0 0);
		/* Lets go faster than it fills. */
		transition: clip-path var(--kit-slow) var(--kit-ease);
	}

	:global([dir='rtl']) .fill {
		clip-path: inset(0 0 0 100%);
	}

	.holding .fill {
		clip-path: inset(0);
		transition: clip-path var(--time) linear;
	}

	.done .fill {
		clip-path: inset(0);
	}

	.text {
		transition:
			translate var(--kit-settle) var(--kit-spring),
			opacity var(--kit-base) var(--kit-ease);
	}

	:is(.done, :focus) .text {
		@starting-style {
			translate: 0 0.375rem;
			opacity: 0;
		}
	}

	svg {
		flex: none;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	path {
		stroke-dasharray: 1.2;
		stroke-dashoffset: 0;
		transition: stroke-dashoffset var(--kit-slow) var(--kit-ease);

		@starting-style {
			stroke-dashoffset: 1.2;
		}
	}

	.spoken {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	/* The fill still shows how long is left: it is information, not decoration. */
	@media (prefers-reduced-motion: reduce) {
		.text,
		path,
		.fill {
			translate: none;
			transition: none;
		}
	}
</style>
