<script lang="ts">
	import DataTable, { type Column } from '#lib/ui/DataTable.svelte';
	import Drawer from '#lib/ui/Drawer.svelte';

	const loans = [
		{ id: '214', book: 'Book of Optics', reader: 'Al-Jazari', due: 'January 8', note: 'Asked to keep it a week longer.' },
		{ id: '215', book: 'Algebra', reader: 'Al-Kindi', due: 'January 12', note: 'Second copy, with notes in the margin.' },
		{ id: '216', book: 'The Canon of Medicine', reader: 'Ibn al-Nafis', due: 'January 20', note: 'Volume one only.' }
	];
	const columns: Column<(typeof loans)[number]>[] = [
		{ key: 'book', label: 'Book', width: '45%' },
		{ key: 'reader', label: 'Reader' },
		{ key: 'due', label: 'Due back', sortable: false }
	];

	let open = $state(false);
	let loan = $state(loans[0]);
</script>

<DataTable label="Loans" rowKey="id" rows={loans} {columns} onopen={(row) => ((loan = row), (open = true))} />

<Drawer side="auto" wide title={loan.book} description="Loan {loan.id}, due back on {loan.due}." bind:open>
	<p>{loan.reader} has it. {loan.note}</p>
</Drawer>

<style>
	p {
		margin: 0;
	}
</style>
