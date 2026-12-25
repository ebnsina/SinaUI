<script lang="ts">
	import { toast } from '@ui-sdk/svelte/toast';
	import { Button } from '#lib';

	const messages = [
		() =>
			toast.success('Chapter saved', {
				action: { label: 'Undo', onAction: () => void toast('Undone') }
			}),
		() => toast.info('Order sent', { description: 'Two books, arriving Friday.' }),
		() => toast.warning('Ink is running low', { description: 'Enough for about 40 pages.' })
	];
	let sent = 0;
</script>

<!-- ToastStack itself sits once in the root layout. -->
<Button variant="outline" onclick={() => void messages[sent++ % messages.length]()}>
	Show a message
</Button>
