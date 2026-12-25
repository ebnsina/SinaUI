<script lang="ts">
	import { toast } from '@ui-sdk/svelte/toast';
	import { Button } from '#lib';

	async function restore() {
		await new Promise((resolve) => setTimeout(resolve, 1200));
		toast.success('Pattern restored');
	}
</script>

<Button
	variant="outline"
	onclick={() => void toast('Pattern deleted', { action: { label: 'Undo', onAction: restore } })}
>
	Delete a pattern
</Button>
