<script lang="ts">
	import { GridViewIcon, LeftToRightListBulletIcon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { SegmentedControl } from '#lib';

	let view = $state<string | null>('grid');
</script>

{#snippet grid()}<HugeiconsIcon icon={GridViewIcon} size={18} />{/snippet}
{#snippet list()}<HugeiconsIcon icon={LeftToRightListBulletIcon} size={18} />{/snippet}

<SegmentedControl
	label="View"
	options={[
		{ value: 'grid', label: 'Grid', icon: grid, square: true },
		{ value: 'list', label: 'List', icon: list, square: true }
	]}
	bind:value={view}
/>
