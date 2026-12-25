<script lang="ts">
	import { MultiSelect } from '#lib';

	let days = $state(['mon', 'wed']);
</script>

<MultiSelect
	label="Weaving days"
	allLabel="Every day"
	options={[
		{ value: 'mon', label: 'Monday' },
		{ value: 'tue', label: 'Tuesday' },
		{ value: 'wed', label: 'Wednesday' },
		{ value: 'thu', label: 'Thursday' },
		{ value: 'fri', label: 'Friday' }
	]}
	bind:value={days}
/>
