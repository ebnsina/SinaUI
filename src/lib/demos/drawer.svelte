<script lang="ts">
	import { DrawerClose } from '@ui-sdk/svelte/drawer';
	import { Drawer, Switch } from '#lib';
</script>

<Drawer trigger="Reading settings" title="Reading settings" description="Changes apply to the next page.">
	<Switch label="Larger text" checked />
	<Switch label="Show the margin notes" checked />
	{#snippet actions()}
		<DrawerClose class="kit-button solid">Done</DrawerClose>
	{/snippet}
</Drawer>
