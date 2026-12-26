<script lang="ts">
	import { Chart } from '#lib';

	const days = [
		{ day: 'Mon', main: 42, garden: 31, hill: 12 },
		{ day: 'Tue', main: 58, garden: 28, hill: 15 },
		{ day: 'Wed', main: 51, garden: 36, hill: 14 },
		{ day: 'Thu', main: 67, garden: 41, hill: 22 },
		{ day: 'Fri', main: 24, garden: 52, hill: 30 },
		{ day: 'Sat', main: 73, garden: 60, hill: 34 },
		{ day: 'Sun', main: 69, garden: 55, hill: 27 }
	];
</script>

<Chart
	label="Readers in each building"
	data={days}
	x="day"
	series={[
		{ key: 'main', label: 'Main hall' },
		{ key: 'garden', label: 'Garden room' },
		{ key: 'hill', label: 'Hill house' }
	]}
/>
