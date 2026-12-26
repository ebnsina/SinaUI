<script lang="ts">
	import { Carousel } from '#lib';

	const photos = [
		{ src: '/photos/valley-wide.jpg', alt: 'A river between tall cliffs at dawn' },
		{ src: '/photos/forest-wide.jpg', alt: 'Evening light between tall trees' },
		{ src: '/photos/hills-wide.jpg', alt: 'Green hills under low clouds' },
		{ src: '/photos/tree-wide.jpg', alt: 'Sunlight through the branches of an old tree' }
	];
</script>

<Carousel label="Photos" items={photos} pageLabel={(page) => `Photo ${page}`}>
	{#snippet slide(photo)}<img {...photo} draggable="false" />{/snippet}
</Carousel>

<style>
	img {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 9;
		border-radius: var(--kit-radius-panel);
		object-fit: cover;
	}
</style>
