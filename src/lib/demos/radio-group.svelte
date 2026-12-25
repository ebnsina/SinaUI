<script lang="ts">
	import { RadioGroup } from '#lib';

	let knot = $state<string | null>('single');
</script>

<RadioGroup
	label="Knot"
	options={[
		{ value: 'single', label: 'Single' },
		{ value: 'double', label: 'Double' },
		{ value: 'flat', label: 'Flat weave' }
	]}
	bind:value={knot}
/>
