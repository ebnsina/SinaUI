<script lang="ts">
	import { ChipGroup } from '#lib';

	let delivery = $state(['week']);
</script>

<ChipGroup
	label="Delivery"
	options={[
		{ value: 'today', label: 'Today' },
		{ value: 'week', label: 'This week' },
		{ value: 'later', label: 'Later' }
	]}
	multiple={false}
	bind:value={delivery}
/>
