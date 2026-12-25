<script lang="ts">
	import { Drawer } from '#lib';

	const rows = [
		['How we see', 'Book 1', 'Light travels from things to the eye'],
		['What the eye notices', 'Book 2', 'Color, distance, size and shape'],
		['When sight is wrong', 'Book 3', 'Why far things look small'],
		['Mirrors', 'Book 4', 'Flat ones, curved ones, and how light bounces'],
		['Finding the reflection', 'Book 5', 'The puzzle now called Alhazen’s problem'],
		['When mirrors mislead', 'Book 6', 'Why a curved mirror bends a face'],
		['Light through glass and water', 'Book 7', 'How light bends as it passes through']
	];
</script>

<Drawer
	side="bottom"
	stops={[0.5, 1]}
	trigger="See all seven books"
	title="The Book of Optics"
	description="By Ibn al-Haytham, finished around 1021."
>
	<ul>
		{#each rows as [name, range, note] (range)}
			<li><strong>{name}</strong><span>{range}</span><p>{note}</p></li>
		{/each}
	</ul>
</Drawer>

<style>
	ul {
		display: grid;
		gap: 1.25rem;
		margin: 0;
		padding: 0;
		font-size: 0.9375rem;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 0.125rem 1rem;
	}

	strong {
		font-weight: 500;
	}

	span,
	p {
		margin: 0;
		color: var(--kit-ink-muted);
		font-size: 0.875rem;
	}
</style>
