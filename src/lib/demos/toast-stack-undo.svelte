<script lang="ts">
	import { toast } from '@ui-sdk/svelte/toast';
	import { Button } from '#lib';

	async function restore() {
		await new Promise((resolve) => setTimeout(resolve, 1200));
		toast.success('Chapter restored');
	}
</script>

<Button
	variant="outline"
	onclick={() => void toast('Chapter deleted', { action: { label: 'Undo', onAction: restore } })}
>
	Delete a chapter
</Button>
