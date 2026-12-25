<script lang="ts">
	import {
		Add01Icon,
		Copy01Icon,
		Medicine01Icon,
		Share08Icon,
		StarIcon,
		UserAdd01Icon
	} from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { toast } from '@ui-sdk/svelte/toast';
	import { CommandPalette } from '#lib';
</script>

{#snippet add()}<HugeiconsIcon icon={Add01Icon} size={18} />{/snippet}
{#snippet copy()}<HugeiconsIcon icon={Copy01Icon} size={18} />{/snippet}
{#snippet share()}<HugeiconsIcon icon={Share08Icon} size={18} />{/snippet}
{#snippet invite()}<HugeiconsIcon icon={UserAdd01Icon} size={18} />{/snippet}
{#snippet star()}<HugeiconsIcon icon={StarIcon} size={18} />{/snippet}
{#snippet medicine()}<HugeiconsIcon icon={Medicine01Icon} size={18} />{/snippet}

<CommandPalette
	title="Search the library"
	placeholder="Try “star” or “share”"
	groups={[
		{
			label: 'Do',
			items: [
				{ value: 'New book', label: 'New book', note: 'Start from a blank page', icon: add, shortcut: 'mod+e' },
				{ value: 'Copy', label: 'Duplicate', note: 'Same text and margins', icon: copy, shortcut: 'mod+d' },
				{ value: 'Share link', label: 'Share', note: 'Anyone with the link can look', icon: share },
				{ value: 'Invitation', label: 'Invite a scholar', icon: invite, keywords: ['add', 'people'] }
			]
		},
		{
			label: 'Open',
			items: [
				{ value: 'Book of Fixed Stars', label: 'Book of Fixed Stars', icon: star },
				{ value: 'Canon of Medicine', label: 'Canon of Medicine', icon: medicine, keywords: ['doctor'] }
			]
		}
	]}
	shortcut="mod+k"
	onselect={(value) => void toast(`${value} opened`)}
>
	Find a book
</CommandPalette>
