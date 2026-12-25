<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		/** Set it to true just before the content changes. Otherwise the height follows at once. */
		gliding: boolean;
		children: Snippet;
	};

	let { gliding = $bindable(), children }: Props = $props();

	let height = $state<number>();
</script>

<div
	class={['views', { gliding }]}
	style:height={height === undefined ? undefined : `${height}px`}
	ontransitionend={(event) => {
		if (event.target === event.currentTarget) gliding = false;
	}}
>
	<div bind:offsetHeight={height}>{@render children()}</div>
</div>

<style>
	.views {
		min-width: 0;
	}

	.gliding {
		/* Hides what the space hasn't grown to yet, with room for the sideways move and focus ring. */
		clip-path: inset(-0.5rem -1rem);
		transition: height var(--kit-slow) var(--kit-ease);
	}

	@media (prefers-reduced-motion: reduce) {
		.gliding {
			transition: none;
		}
	}
</style>
