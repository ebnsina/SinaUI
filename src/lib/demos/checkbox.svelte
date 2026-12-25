<script lang="ts">
	import { Checkbox } from '#lib';

	let subjects = $state([true, false]);

	const all = $derived(
		subjects.every(Boolean) ? true : subjects.some(Boolean) ? ('indeterminate' as const) : false
	);
</script>

<Checkbox label="All subjects" bind:checked={() => all, (next) => (subjects = [!!next, !!next])} />
<Checkbox label="Optics" bind:checked={() => subjects[0], (next) => (subjects[0] = !!next)} />
<Checkbox label="Algebra" bind:checked={() => subjects[1], (next) => (subjects[1] = !!next)} />
