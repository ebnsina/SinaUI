<script lang="ts">
	import { ConfirmMorph } from '#lib';

	let tries = 0;

	async function publish() {
		await new Promise((resolve) => setTimeout(resolve, 900));
		if (tries++ % 2 === 0) throw new Error('Demo failure');
	}
</script>

<ConfirmMorph
	label="Publish pattern"
	question="Show it to everyone?"
	confirmLabel="Publish"
	pendingLabel="Publishing…"
	doneLabel="Pattern published"
	failedLabel="Couldn’t publish"
	onconfirm={publish}
/>
