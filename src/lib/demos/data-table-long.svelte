<script lang="ts">
	import DataTable, { type Column } from '#lib/ui/DataTable.svelte';

	const subjects = ['Astronomy', 'Medicine', 'Optics', 'Algebra', 'Geography', 'Mechanics', 'Music'];
	const shelves = Array.from({ length: 10_000 }, (_, i) => ({
		id: `MS-${String(i + 1).padStart(5, '0')}`,
		subject: subjects[(i * 5) % subjects.length],
		folios: 40 + ((i * 37) % 360)
	}));

	const columns: Column<(typeof shelves)[number]>[] = [
		{ key: 'id', label: 'Manuscript' },
		{ key: 'subject', label: 'Subject' },
		{ key: 'folios', label: 'Folios', number: true }
	];
</script>

<DataTable label="Manuscripts" rowKey="id" rows={shelves} {columns} selectable height="22rem" />
