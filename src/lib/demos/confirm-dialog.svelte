<script lang="ts">
	import { toast } from '@ui-sdk/svelte/toast';
	import { ConfirmDialog } from '#lib';

	async function empty() {
		await new Promise((resolve) => setTimeout(resolve, 1200));
		void toast('Trash emptied');
	}
</script>

<ConfirmDialog
	trigger="Empty trash"
	title="Empty the trash?"
	description="12 chapters will be deleted for good. You can’t undo this."
	confirmLabel="Delete"
	danger
	onconfirm={empty}
/>
