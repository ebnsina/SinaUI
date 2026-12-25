<script lang="ts">
	import { RadioGroup } from '#lib';

	let speed = $state<string | null>('standard');
</script>

<RadioGroup
	cards
	label="Shipping"
	options={[
		{ value: 'standard', label: 'Standard', note: 'Arrives in 4 to 6 days', end: 'Free' },
		{ value: 'express', label: 'Express', note: 'Arrives tomorrow', end: '$18' },
		{ value: 'pickup', label: 'Pick it up', note: 'Not open this week', disabled: true }
	]}
	bind:value={speed}
/>
