<script lang="ts">
	import { FileDrop } from '#lib';

	const star =
		'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path fill="#7d2b25" d="M0 0h40v40H0z"/><path fill="#e8d9b8" d="M12 12h16v16H12zM20 8.7 31.3 20 20 31.3 8.7 20z"/><path fill="#1f3a5f" d="M20 14l6 6-6 6-6-6z"/></svg>';

	let files = $state([
		new File([star], 'star.svg', { type: 'image/svg+xml' }),
		new File([new Uint8Array(240_000)], 'measurements.pdf', { type: 'application/pdf' }),
		new File([new Uint8Array(1_600_000)], 'fringe.mov', { type: 'video/quicktime' })
	]);
	let dropped = false;

	/** Stands in for your server. The video loses its connection once. */
	async function upload(
		file: File,
		{ progress, signal }: { progress: (part: number) => void; signal: AbortSignal }
	) {
		for (let part = 0; part <= 1; part += 0.1) {
			signal.throwIfAborted();
			progress(part);
			await new Promise((next) => setTimeout(next, 160));
			if (file.name === 'fringe.mov' && !dropped && part > 0.5) {
				dropped = true;
				throw new Error('Connection lost');
			}
		}
	}
</script>

<FileDrop
	label="Files for the weaver"
	hint="Pictures, PDFs or videos, up to 10 MB"
	multiple
	accept={['image/*', 'video/*', '.pdf']}
	maxFiles={5}
	maxSize={10_000_000}
	{upload}
	bind:value={files}
/>
