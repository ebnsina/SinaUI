<script lang="ts">
	import { MultiSelect } from '#lib';

	let authors = $state(['ibn-sina']);
</script>

<MultiSelect
	label="Authors"
	placeholder="Nobody yet"
	search="Find an author"
	emptyLabel="No author by that name"
	options={[
		{ value: 'razi', label: 'Al-Razi', group: 'Medicine', note: 'Rayy' },
		{ value: 'ibn-sina', label: 'Ibn Sina', group: 'Medicine', note: 'Bukhara' },
		{ value: 'zahrawi', label: 'Al-Zahrawi', group: 'Medicine', note: 'Córdoba' },
		{ value: 'battani', label: 'Al-Battani', group: 'Astronomy', note: 'Raqqa' },
		{ value: 'farghani', label: 'Al-Farghani', group: 'Astronomy', note: 'On loan', disabled: true },
		{ value: 'biruni', label: 'Al-Biruni', group: 'Astronomy', note: 'Ghazni' }
	]}
	bind:value={authors}
/>
