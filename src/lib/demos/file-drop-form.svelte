<script lang="ts">
	import { FileDrop } from '#lib';
</script>

<FileDrop
	label="Photo of the room"
	chooseLabel="Choose a photo"
	hint="One picture, up to 10 MB"
	accept={['image/*']}
	maxSize={10_000_000}
	name="room"
/>
