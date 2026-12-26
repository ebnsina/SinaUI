<script lang="ts">
	import { Chart } from '#lib';

	const months = [
		{ month: 'Aug', copied: 24, bound: 18 },
		{ month: 'Sep', copied: 31, bound: 22 },
		{ month: 'Oct', copied: 28, bound: 30 },
		{ month: 'Nov', copied: 36, bound: 27 },
		{ month: 'Dec', copied: 42, bound: 35 }
	];
</script>

<Chart
	label="Books copied and bound each month"
	kind="bar"
	data={months}
	x="month"
	series={[
		{ key: 'copied', label: 'Copied' },
		{ key: 'bound', label: 'Bound' }
	]}
/>
