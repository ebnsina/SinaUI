<script lang="ts">
	import { DrawerClose } from '@ui-sdk/svelte/drawer';
	import { Drawer, MorphSelect } from '#lib';

	let reader = $state<string | null>('haytham');
	let size = $state<string | null>('m');
</script>

<Drawer side="auto" trigger="Loan details" title="Loan 214" description="Due back on January 8.">
	<MorphSelect
		compact
		label="Reader"
		options={[
			{ value: 'jazari', label: 'Al-Jazari' },
			{ value: 'haytham', label: 'Ibn al-Haytham' },
			{ value: 'kindi', label: 'Al-Kindi' }
		]}
		bind:value={reader}
	/>
	<MorphSelect
		compact
		label="Size"
		options={[
			{ value: 's', label: 'Small' },
			{ value: 'm', label: 'Medium' },
			{ value: 'l', label: 'Large' }
		]}
		bind:value={size}
	/>
	{#snippet actions()}
		<DrawerClose class="kit-button">Cancel</DrawerClose>
		<DrawerClose class="kit-button solid">Save</DrawerClose>
	{/snippet}
</Drawer>
