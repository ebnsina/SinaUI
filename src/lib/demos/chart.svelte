<script lang="ts">
	import { Chart } from '#lib';

	const months = [
		{ month: 'Jul', lent: 320, returned: 280 },
		{ month: 'Aug', lent: 410, returned: 340 },
		{ month: 'Sep', lent: 380, returned: 395 },
		{ month: 'Oct', lent: 520, returned: 430 },
		{ month: 'Nov', lent: 610, returned: 540 },
		{ month: 'Dec', lent: 580, returned: 625 }
	];
</script>

<Chart
	label="Books lent and returned each month"
	kind="area"
	data={months}
	x="month"
	series={[
		{ key: 'lent', label: 'Lent' },
		{ key: 'returned', label: 'Returned' }
	]}
/>
