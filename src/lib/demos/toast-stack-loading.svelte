<script lang="ts">
	import { toast } from '@ui-sdk/svelte/toast';
	import { Button } from '#lib';

	let tries = 0;

	async function upload() {
		await new Promise((resolve) => setTimeout(resolve, 1600));
		tries += 1;
		if (tries % 2 === 0) throw new Error('Demo: every second try fails');
	}

	function start() {
		toast.promise(upload, {
			loading: { title: 'Uploading optics.pdf', description: '3 files, 24.6 MB' },
			success: { title: 'optics.pdf uploaded', description: 'Saved to The Book of Optics.' },
			error: {
				title: 'Upload failed',
				description: 'Check your connection.',
				// It asks for something, so it waits for an answer.
				duration: Infinity,
				action: { label: 'Try again', onAction: () => void start() }
			}
		});
	}
</script>

<Button variant="outline" onclick={start}>Upload a chapter</Button>
