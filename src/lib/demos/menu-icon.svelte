<script lang="ts">
	import { MoreHorizontalIcon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { toast } from '@ui-sdk/svelte/toast';
	import { Menu } from '#lib';
</script>

{#snippet more()}<HugeiconsIcon icon={MoreHorizontalIcon} size={18} />{/snippet}

<Menu
	label="More actions"
	class="ghost square"
	trigger={more}
	items={[
		{ value: 'Renamed', label: 'Rename' },
		{ value: 'Shared', label: 'Share' },
		{ value: 'Deleted', label: 'Delete', separated: true }
	]}
	onaction={(value) => void toast(value)}
/>
