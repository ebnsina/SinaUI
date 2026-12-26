<script lang="ts">
	import { FileDrop } from '#lib';
	// Any picture of yours.
	import lake from '#lib/assets/lake.jpg?inline';

	const photo = Uint8Array.from(atob(lake.split(',')[1]), (letter) => letter.charCodeAt(0));

	let files = $state([
		new File([photo], 'lake.jpg', { type: 'image/jpeg' }),
		new File([new Uint8Array(240_000)], 'star-tables.pdf', { type: 'application/pdf' }),
		new File([new Uint8Array(1_600_000)], 'lecture.mov', { type: 'video/quicktime' })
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
			if (file.name === 'lecture.mov' && !dropped && part > 0.5) {
				dropped = true;
				throw new Error('Connection lost');
			}
		}
	}
</script>

<FileDrop
	label="Files for the librarian"
	hint="Pictures, PDFs or videos, up to 10 MB"
	multiple
	accept={['image/*', 'video/*', '.pdf']}
	maxFiles={5}
	maxSize={10_000_000}
	{upload}
	bind:value={files}
/>
