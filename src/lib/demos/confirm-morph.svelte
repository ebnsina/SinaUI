<script lang="ts">
	import { Delete02Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { ConfirmMorph } from '#lib';

	/** Your request goes here. */
	const remove = () => new Promise<void>((resolve) => setTimeout(resolve, 900));
</script>

{#snippet bin()}<HugeiconsIcon icon={Delete02Icon} size={18} />{/snippet}

<ConfirmMorph
	label="Delete pattern"
	icon={bin}
	question="Delete it?"
	confirmLabel="Delete"
	pendingLabel="Deleting…"
	doneLabel="Pattern deleted"
	failedLabel="Couldn’t delete"
	onconfirm={remove}
	onundo={() => {}}
/>
