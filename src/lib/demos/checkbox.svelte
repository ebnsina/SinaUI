<script lang="ts">
	import { Checkbox } from '#lib';

	let colors = $state([true, false]);

	const all = $derived(
		colors.every(Boolean) ? true : colors.some(Boolean) ? ('indeterminate' as const) : false
	);
</script>

<Checkbox label="All dyes" bind:checked={() => all, (next) => (colors = [!!next, !!next])} />
<Checkbox label="Indigo" bind:checked={() => colors[0], (next) => (colors[0] = !!next)} />
<Checkbox label="Madder" bind:checked={() => colors[1], (next) => (colors[1] = !!next)} />
