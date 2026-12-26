<script lang="ts">
	import { Chart } from '#lib';

	const weeks = [
		{ week: 'Week 1', astronomy: 40, medicine: 32, music: 12 },
		{ week: 'Week 2', astronomy: 46, medicine: 30, music: 18 },
		{ week: 'Week 3', astronomy: 38, medicine: 41, music: 21 },
		{ week: 'Week 4', astronomy: 52, medicine: 44, music: 19 }
	];
</script>

<Chart
	label="Books lent each week, by subject"
	kind="bar"
	stacked
	data={weeks}
	x="week"
	series={[
		{ key: 'astronomy', label: 'Astronomy' },
		{ key: 'medicine', label: 'Medicine' },
		{ key: 'music', label: 'Music' }
	]}
/>
