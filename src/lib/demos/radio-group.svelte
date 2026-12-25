<script lang="ts">
	import { RadioGroup } from '#lib';

	let cover = $state<string | null>('leather');
</script>

<RadioGroup
	label="Cover"
	options={[
		{ value: 'leather', label: 'Leather' },
		{ value: 'cloth', label: 'Cloth' },
		{ value: 'paper', label: 'Paper' }
	]}
	bind:value={cover}
/>
