<script lang="ts">
	import { Combobox } from '#lib';

	const cities = {
		Bukhara: 'Uzbekistan',
		Bursa: 'Türkiye',
		Cairo: 'Egypt',
		Dhaka: 'Bangladesh',
		Fez: 'Morocco',
		Isfahan: 'Iran',
		Lahore: 'Pakistan',
		Rajshahi: 'Bangladesh'
	};
	let city = $state<string | null>(null);
</script>

<Combobox
	label="City"
	placeholder="Search cities"
	options={Object.entries(cities).map(([label, note]) => ({ value: label, label, note }))}
	bind:value={city}
/>
