<script lang="ts">
	import { Badge } from '#lib';

	const all = ['Astronomy', 'Handwritten', 'Before 1100'];
	let filters = $state(all);
	let reset: HTMLButtonElement;

	function remove(filter: string) {
		filters = filters.filter((other) => other !== filter);
		if (!filters.length) reset.focus();
	}
</script>

{#each filters as filter (filter)}
	<Badge label={filter} onremove={() => remove(filter)} />
{/each}
<button type="button" class="kit-button small" bind:this={reset} onclick={() => (filters = all)}>
	Show all filters
</button>
