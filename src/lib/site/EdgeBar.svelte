<script lang="ts">
	import { untrack } from 'svelte';

	type Props = {
		side: 'left' | 'right';
		/** What is current. When it changes, the bar travels to its link. */
		current: unknown;
	};
	let { side, current }: Props = $props();

	let place: HTMLElement;
	let at = $state<number>();
	/** It only travels once it has a place. */
	let moving = $state(false);

	function find() {
		const link = place.parentElement!.querySelector<HTMLElement>('a[aria-current]');
		at = link ? link.offsetTop + link.offsetHeight / 2 : undefined;
	}

	$effect(() => {
		void current;
		moving = untrack(() => at) !== undefined;
		find();
	});

	// The list can change size without a new current link, like when fonts arrive.
	$effect(() => {
		const observer = new ResizeObserver(find);
		observer.observe(place.nextElementSibling!);
		return () => observer.disconnect();
	});
</script>

<span
	bind:this={place}
	class={['edge-bar', side, { moving }]}
	hidden={at === undefined}
	style:--at="{at ?? 0}px"
></span>

<style>
	/* Shorter than the row beside it, and flush with the window. */
	span {
		--size: 1.25rem;

		position: absolute;
		top: calc(var(--size) / -2);
		height: var(--size);
		background: var(--kit-accent-edge);
		translate: 0 var(--at);
	}

	.left {
		left: 0;
		width: 3px;
		border-radius: 0 var(--kit-radius-mark) var(--kit-radius-mark) 0;
	}

	/* The quieter list gets the quieter bar. */
	.right {
		--size: 1rem;

		right: 0;
		width: 2px;
		border-radius: var(--kit-radius-mark) 0 0 var(--kit-radius-mark);
	}

	.moving {
		transition: translate var(--kit-settle) var(--kit-spring);
	}

	@media (prefers-reduced-motion: reduce) {
		.moving {
			transition: none;
		}
	}

	/* The list is behind a button here. */
	@media (max-width: 56rem) {
		span {
			display: none;
		}
	}
</style>
