<script lang="ts">
	import { Combobox } from '#lib';

	const cities = {
		Baghdad: 'Iraq',
		Bukhara: 'Uzbekistan',
		Cairo: 'Egypt',
		Córdoba: 'Spain',
		Damascus: 'Syria',
		Fez: 'Morocco',
		Isfahan: 'Iran',
		Samarkand: 'Uzbekistan'
	};
	let city = $state<string | null>(null);
</script>

<Combobox
	label="City"
	placeholder="Search cities"
	options={Object.entries(cities).map(([label, note]) => ({ value: label, label, note }))}
	bind:value={city}
/>
