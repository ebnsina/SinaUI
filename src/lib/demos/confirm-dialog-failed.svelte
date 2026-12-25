<script lang="ts">
	import { ConfirmDialog } from '#lib';

	let tries = 0;

	async function leave() {
		await new Promise((resolve) => setTimeout(resolve, 900));
		tries += 1;
		if (tries % 2) throw new Error('Demo: the first try always fails');
	}
</script>

<ConfirmDialog
	trigger="Leave library"
	title="Leave this library?"
	description="You’ll lose access to its books until someone invites you back."
	confirmLabel="Leave"
	failedLabel="We couldn’t reach the library. Please try again."
	onconfirm={leave}
/>
