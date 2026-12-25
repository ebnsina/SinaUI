<script lang="ts">
	import { MorphSelect } from '#lib';

	let script = $state<string | null>('naskh');
</script>

<MorphSelect
	label="Script"
	options={[
		{ value: 'kufic', label: 'Kufic' },
		{ value: 'naskh', label: 'Naskh' },
		{ value: 'thuluth', label: 'Thuluth' },
		{ value: 'muhaqqaq', label: 'Muhaqqaq', disabled: true },
		{ value: 'maghribi', label: 'Maghribi' }
	]}
	bind:value={script}
/>
