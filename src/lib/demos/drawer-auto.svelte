<script lang="ts">
	import { DrawerClose } from '@ui-sdk/svelte/drawer';
	import { Drawer, MorphSelect } from '#lib';

	let weaver = $state<string | null>('leyla');
	let size = $state<string | null>('m');
</script>

<Drawer side="auto" trigger="Order details" title="Order 214" description="Star and vine, in madder red.">
	<MorphSelect
		compact
		label="Weaver"
		options={[
			{ value: 'amina', label: 'Amina' },
			{ value: 'leyla', label: 'Leyla' },
			{ value: 'yusuf', label: 'Yusuf' }
		]}
		bind:value={weaver}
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
