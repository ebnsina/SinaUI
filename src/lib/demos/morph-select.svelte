<script lang="ts">
	import { MorphSelect } from '#lib';

	let fiber = $state<string | null>('linen');
</script>

<MorphSelect
	label="Fiber"
	options={[
		{ value: 'silk', label: 'Silk' },
		{ value: 'linen', label: 'Linen' },
		{ value: 'cotton', label: 'Cotton' },
		{ value: 'jute', label: 'Jute', disabled: true },
		{ value: 'wool', label: 'Wool' }
	]}
	bind:value={fiber}
/>
