<script lang="ts">
	import { SegmentedControl } from '#lib';

	let size = $state<string | null>('medium');
</script>

<SegmentedControl
	label="Page size"
	options={[
		{ value: 'small', label: 'Small' },
		{ value: 'medium', label: 'Medium' },
		{ value: 'large', label: 'Large' }
	]}
	bind:value={size}
/>
