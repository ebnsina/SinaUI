<script lang="ts">
	import { Delete02Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { toast } from '@ui-sdk/svelte/toast';
	import { HoldButton } from '#lib';
</script>

{#snippet bin()}<HugeiconsIcon icon={Delete02Icon} size={18} />{/snippet}

<HoldButton
	label="Hold to clear the shelf"
	icon={bin}
	doneLabel="Shelf cleared"
	onheld={() => void toast('The shelf is empty')}
/>
