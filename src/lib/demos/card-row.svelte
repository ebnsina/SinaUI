<script lang="ts">
	import { Button, Card } from '#lib';

	const books = [
		{ title: 'Algebra', text: 'Al-Khwarizmi shows how to solve for what you don’t know.' },
		{
			title: 'The Canon of Medicine',
			text: 'Ibn Sina gathers what doctors knew in five books. Universities taught from it for centuries.'
		},
		{ title: 'Book of Optics', text: 'Ibn al-Haytham tests how we see.' }
	];
</script>

<div class="cards">
	{#each books as book (book.title)}
		<Card {...book}>
			{#snippet actions()}<Button variant="outline" size="small">Borrow</Button>{/snippet}
		</Card>
	{/each}
</div>

<style>
	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(13rem, 100%), 1fr));
		gap: 1rem;
		width: 100%;
	}
</style>
