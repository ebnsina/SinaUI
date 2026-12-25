<script lang="ts">
	import { DrawerClose } from '@ui-sdk/svelte/drawer';
	import { Drawer, Switch } from '#lib';
</script>

<Drawer trigger="Loom settings" title="Loom settings" description="Changes apply to the next row.">
	<Switch label="Even tension" checked />
	<Switch label="Stop on a broken thread" checked />
	{#snippet actions()}
		<DrawerClose class="kit-button solid">Done</DrawerClose>
	{/snippet}
</Drawer>
