<script lang="ts">
	import {
		Add01Icon,
		Copy01Icon,
		DashboardSquare01Icon,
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
{#snippet diamond()}<HugeiconsIcon icon={DashboardSquare01Icon} size={18} />{/snippet}

<CommandPalette
	title="Search patterns"
	placeholder="Try “star” or “share”"
	groups={[
		{
			label: 'Do',
			items: [
				{ value: 'New pattern', label: 'New pattern', note: 'Start from a blank grid', icon: add, shortcut: 'mod+e' },
				{ value: 'Copy', label: 'Duplicate', note: 'Same colors and size', icon: copy, shortcut: 'mod+d' },
				{ value: 'Share link', label: 'Share', note: 'Anyone with the link can look', icon: share },
				{ value: 'Invitation', label: 'Invite a weaver', icon: invite, keywords: ['add', 'people'] }
			]
		},
		{
			label: 'Open',
			items: [
				{ value: 'Eight-point star', label: 'Eight-point star', icon: star },
				{ value: 'Stepped diamond', label: 'Stepped diamond', icon: diamond, keywords: ['rhombus'] }
			]
		}
	]}
	shortcut="mod+k"
	onselect={(value) => void toast(`${value} opened`)}
>
	Find a pattern
</CommandPalette>
