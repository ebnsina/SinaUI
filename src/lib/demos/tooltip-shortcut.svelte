<script lang="ts">
	import { Redo03Icon, Undo03Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { useShortcut } from '@ui-sdk/svelte/shortcuts';
	import { toast } from '@ui-sdk/svelte/toast';
	import { Tooltip } from '#lib';

	const undo = () => void toast('Undone');
	const redo = () => void toast('Redone');

	useShortcut('mod+z', undo);
	useShortcut('mod+shift+z', redo);
</script>

<Tooltip text="Undo" shortcut="mod+z" class="square" onclick={undo}>
	<HugeiconsIcon icon={Undo03Icon} size={18} />
</Tooltip>
<Tooltip text="Redo" shortcut="mod+shift+z" class="square" onclick={redo}>
	<HugeiconsIcon icon={Redo03Icon} size={18} />
</Tooltip>
