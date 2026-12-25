<script lang="ts">
	import { Copy01Icon, FlipHorizontalIcon, GridIcon, Link04Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { toast } from '@ui-sdk/svelte/toast';
	import { ButtonGroup } from '#lib';
</script>

{#snippet copy()}<HugeiconsIcon icon={Copy01Icon} size={18} />{/snippet}
{#snippet mirror()}<HugeiconsIcon icon={FlipHorizontalIcon} size={18} />{/snippet}
{#snippet repeat()}<HugeiconsIcon icon={GridIcon} size={18} />{/snippet}
{#snippet merge()}<HugeiconsIcon icon={Link04Icon} size={18} />{/snippet}

<ButtonGroup
	label="Quick actions"
	actions={[
		{ label: 'Duplicate', icon: copy, onclick: () => void toast('Pattern copied') },
		{ label: 'Flip', icon: mirror, square: true, onclick: () => void toast('Pattern mirrored') },
		{ label: 'Tile', icon: repeat, square: true, onclick: () => void toast('Pattern repeated') },
		{ label: 'Link', icon: merge, square: true, onclick: () => void toast('Link copied') }
	]}
/>
