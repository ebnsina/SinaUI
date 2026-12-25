<script lang="ts">
	import { MultiSelect } from '#lib';

	let dyes = $state(['indigo', 'madder', 'walnut', 'saffron', 'henna']);
</script>

<MultiSelect
	label="Dyes"
	options={[
		{ value: 'indigo', label: 'Indigo' },
		{ value: 'madder', label: 'Madder' },
		{ value: 'walnut', label: 'Walnut' },
		{ value: 'saffron', label: 'Saffron' },
		{ value: 'henna', label: 'Henna' },
		{ value: 'sumac', label: 'Sumac', note: 'Sold out', disabled: true }
	]}
	bind:value={dyes}
/>
