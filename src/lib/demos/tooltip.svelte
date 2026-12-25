<script lang="ts">
	import {
		FlipHorizontalIcon,
		InsertRowDownIcon,
		RotateClockwiseIcon
	} from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { toast } from '@ui-sdk/svelte/toast';
	import { Tooltip } from '#lib';

	const tools = [
		{ text: 'Add a row', icon: InsertRowDownIcon },
		{ text: 'Flip the pattern', icon: FlipHorizontalIcon },
		{ text: 'Turn it clockwise', icon: RotateClockwiseIcon }
	];
</script>

{#each tools as { text, icon } (text)}
	<Tooltip {text} class="square" onclick={() => void toast(text)}>
		<HugeiconsIcon {icon} size={18} />
	</Tooltip>
{/each}
