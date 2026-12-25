<script lang="ts">
	import { toast } from '@ui-sdk/svelte/toast';
	import { Button } from '#lib';

	const messages = [
		() =>
			toast.success('Pattern saved', {
				action: { label: 'Undo', onAction: () => void toast('Undone') }
			}),
		() => toast.info('Order sent', { description: '12 meters of linen, arriving Friday.' }),
		() => toast.warning('Red wool is running low', { description: 'Enough for about 40 rows.' })
	];
	let sent = 0;
</script>

<!-- ToastStack itself sits once in the root layout. -->
<Button variant="outline" onclick={() => void messages[sent++ % messages.length]()}>
	Show a message
</Button>
