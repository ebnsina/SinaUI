<script lang="ts">
	import { ChipGroup } from '#lib';

	let languages = $state(['persian']);
</script>

<ChipGroup
	label="Language"
	options={[
		{ value: 'persian', label: 'Persian', count: 12 },
		{ value: 'arabic', label: 'Arabic', count: 48 },
		{ value: 'syriac', label: 'Syriac', count: 0, disabled: true }
	]}
	bind:value={languages}
/>
