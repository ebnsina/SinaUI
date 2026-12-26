<script lang="ts">
	import { Card, Carousel } from '#lib';

	const books = [
		{ title: 'Algebra', text: 'Al-Khwarizmi, about 820' },
		{ title: 'Book of Fixed Stars', text: 'Al-Sufi, 964' },
		{ title: 'Book of Optics', text: 'Ibn al-Haytham, about 1021' },
		{ title: 'The Canon of Medicine', text: 'Ibn Sina, 1025' },
		{ title: 'Ingenious Mechanical Devices', text: 'Al-Jazari, 1206' }
	];
</script>

<Carousel label="Books" items={books} perPage={3}>
	{#snippet slide(book)}<Card {...book} />{/snippet}
</Carousel>
