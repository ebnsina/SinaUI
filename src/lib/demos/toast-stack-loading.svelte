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
			loading: { title: 'Uploading lattice.svg', description: '3 files, 24.6 MB' },
			success: { title: 'lattice.svg uploaded', description: 'Saved to Spring patterns.' },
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

<Button variant="outline" onclick={start}>Upload a pattern</Button>
