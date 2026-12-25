<script lang="ts">
	import { Drawer } from '#lib';

	const rows = [
		['Border', '1 to 12', 'Plain indigo'],
		['First star', '13 to 40', 'Eight points, madder on cream'],
		['Vine', '41 to 58', 'Runs left to right'],
		['Medallion', '59 to 130', 'Mirrors at row 94'],
		['Vine', '131 to 148', 'Runs right to left'],
		['Second star', '149 to 176', 'Same as the first, turned'],
		['Border', '177 to 188', 'Plain indigo'],
		['Fringe', 'By hand', 'Knot every fourth thread']
	];
</script>

<Drawer
	side="bottom"
	stops={[0.5, 1]}
	trigger="See the whole pattern"
	title="Star and vine"
	description="188 rows, about six days."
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
