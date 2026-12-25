<script lang="ts">
	import { ChipGroup } from '#lib';

	let sizes = $state(['runner']);
</script>

<ChipGroup
	label="Rug size"
	options={[
		{ value: 'runner', label: 'Runner', count: 12 },
		{ value: 'room', label: 'Room size', count: 48 },
		{ value: 'palace', label: 'Palace', count: 0, disabled: true }
	]}
	bind:value={sizes}
/>
