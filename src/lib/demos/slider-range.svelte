<script lang="ts">
	import { Slider } from '#lib';

	let price = $state([200, 650]);
</script>

<Slider
	label="Price"
	endLabels={['Lowest price', 'Highest price']}
	max={1000}
	step={10}
	format={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
	bind:value={price}
/>
