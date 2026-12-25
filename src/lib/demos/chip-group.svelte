<script lang="ts">
	import { ChipGroup } from '#lib';

	const books = [
		{ name: 'Canon of Medicine', tags: ['science', 'medicine', 'long'] },
		{ name: 'Book of Fixed Stars', tags: ['science', 'astronomy'] },
		{ name: 'Al-Jabr', tags: ['science', 'math', 'short'] },
		{ name: 'Masudic Canon', tags: ['science', 'astronomy', 'long'] },
		{ name: 'Rubaiyat', tags: ['poetry', 'short'] },
		{ name: 'Travels of Ibn Jubayr', tags: ['travel'] }
	];
	const options = ['Science', 'Poetry', 'Travel', 'Astronomy', 'Medicine', 'Math', 'Short', 'Long'].map(
		(label) => ({ value: label.toLowerCase(), label })
	);

	let tags = $state(['science']);
	const found = $derived(books.filter((book) => tags.every((tag) => book.tags.includes(tag))));
</script>

<div>
	<ChipGroup label="Filter books" {options} max={5} bind:value={tags} />
	<p role="status">
		<strong>{found.length} {found.length === 1 ? 'book' : 'books'}</strong>
		{found.map((book) => book.name).join(', ')}
	</p>
	<button type="button" class="kit-button small" disabled={!tags.length} onclick={() => (tags = [])}>
		Clear
	</button>
</div>

<style>
	div {
		display: grid;
		justify-items: start;
		gap: 1rem;
		width: 100%;
		max-width: 26rem;
		text-align: start;
	}

	p {
		margin: 0;
		font-size: 0.875rem;
	}
</style>
