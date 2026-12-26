<script lang="ts">
	import { demoOf } from '#lib/docs/demos.ts';

	let { slug }: { slug: string } = $props();
	const Demo = $derived(demoOf(slug));
</script>

<div class="demo"><Demo /></div>

<style>
	.demo {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		gap: 0.75rem 1.25rem;
		width: 100%;
		max-width: 34rem;
		min-width: 0;
	}

	:global(.stage) .demo:has(> :global(:is(.kit-table, .kit-chart, .kit-nav, .cards, .app, .several, .kit-calendar-open))) {
		max-width: none;
	}

	:global(.stage) .demo:has(> :global(.kit-table)) {
		justify-content: start;
	}

	/* Fields fill whatever holds them, so an example on its own needs a width. */
	.demo > :global(:is(.field, .kit-field, .kit-progress)) {
		max-width: 22rem;
	}

	.demo > :global(.kit-files-field) {
		max-width: 28rem;
	}

	.demo > :global(.kit-carousel:not(.several)) {
		max-width: 36rem;
	}

	.demo > :global(.kit-card) {
		max-width: 24rem;
	}
</style>
