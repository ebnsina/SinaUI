<script lang="ts">
	import { Badge } from '#lib';
	import DataTable, { type Column, type Sort } from '#lib/ui/DataTable.svelte';

	const books = [
		{ id: 'canon', title: 'The Canon of Medicine', author: 'Ibn Sina', year: 1025, status: 'On the shelf' },
		{ id: 'optics', title: 'Book of Optics', author: 'Ibn al-Haytham', year: 1021, status: 'On loan' },
		{ id: 'algebra', title: 'Algebra', author: 'al-Khwarizmi', year: 820, status: 'Late' },
		{ id: 'stars', title: 'Book of Fixed Stars', author: 'al-Sufi', year: 964, status: 'On the shelf' },
		{ id: 'devices', title: 'Ingenious Mechanical Devices', author: 'al-Jazari', year: 1206, status: 'On loan' }
	];
	const tones = { 'On loan': 'info', Late: 'warning' } as Record<string, 'info' | 'warning'>;

	const columns: Column<(typeof books)[number]>[] = [
		{ key: 'title', label: 'Title', width: '38%' },
		{ key: 'author', label: 'Author' },
		{ key: 'status', label: 'Status', cell: status },
		{ key: 'year', label: 'Written', number: true }
	];

	let sort = $state<Sort>({ key: 'year', direction: 'desc' });
	let selected = $state(['optics']);
</script>

{#snippet status(book: (typeof books)[number])}
	<Badge label={book.status} tone={tones[book.status]} />
{/snippet}

<DataTable label="Books" rowKey="id" rows={books} {columns} selectable bind:sort bind:selected />
