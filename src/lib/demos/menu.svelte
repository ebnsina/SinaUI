<script lang="ts">
	import {
		Archive02Icon,
		Copy01Icon,
		MoreHorizontalIcon,
		PencilEdit02Icon,
		SquareLock02Icon
	} from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { toast } from '@ui-sdk/svelte/toast';
	import { Menu } from '#lib';
</script>

{#snippet more()}<HugeiconsIcon icon={MoreHorizontalIcon} size={18} />{/snippet}
{#snippet edit()}<HugeiconsIcon icon={PencilEdit02Icon} size={18} />{/snippet}
{#snippet duplicate()}<HugeiconsIcon icon={Copy01Icon} size={18} />{/snippet}
{#snippet lock()}<HugeiconsIcon icon={SquareLock02Icon} size={18} />{/snippet}
{#snippet archive()}<HugeiconsIcon icon={Archive02Icon} size={18} />{/snippet}

<Menu
	label="Pattern options"
	icon={more}
	items={[
		{ value: 'Renamed', label: 'Rename', icon: edit },
		{ value: 'Duplicated', label: 'Duplicate', icon: duplicate },
		{ value: 'Locked', label: 'Lock', icon: lock, disabled: true },
		{ value: 'Archived', label: 'Archive', icon: archive, separated: true }
	]}
	onaction={(value) => void toast(value)}
/>
