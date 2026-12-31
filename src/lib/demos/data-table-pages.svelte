<script lang="ts">
	import { Button, TextField } from '#lib';
	import DataTable, { type Column } from '#lib/ui/DataTable.svelte';

	const scholars = $state([
		{ name: 'al-Khwarizmi', field: 'Mathematics', century: 9 },
		{ name: 'al-Kindi', field: 'Philosophy', century: 9 },
		{ name: 'Thabit ibn Qurra', field: 'Mathematics', century: 9 },
		{ name: 'al-Farghani', field: 'Astronomy', century: 9 },
		{ name: 'al-Battani', field: 'Astronomy', century: 10 },
		{ name: 'al-Farabi', field: 'Philosophy', century: 10 },
		{ name: 'al-Sufi', field: 'Astronomy', century: 10 },
		{ name: 'al-Zahrawi', field: 'Medicine', century: 10 },
		{ name: 'Ibn al-Haytham', field: 'Optics', century: 11 },
		{ name: 'al-Biruni', field: 'Astronomy', century: 11 },
		{ name: 'Ibn Sina', field: 'Medicine', century: 11 },
		{ name: 'al-Zarqali', field: 'Astronomy', century: 11 },
		{ name: 'al-Idrisi', field: 'Geography', century: 12 },
		{ name: 'Ibn Rushd', field: 'Philosophy', century: 12 },
		{ name: 'Nasir al-Din al-Tusi', field: 'Astronomy', century: 13 },
		{ name: 'Ibn al-Nafis', field: 'Medicine', century: 13 }
	]);

	const columns: Column<(typeof scholars)[number]>[] = [
		{ key: 'name', label: 'Name', width: '50%' },
		{ key: 'field', label: 'Field' },
		{ key: 'century', label: 'Century', number: true }
	];

	let search = $state('');
	let page = $state(1);
</script>

<TextField label="Find a scholar" type="search" bind:value={search} />
<DataTable label="Scholars" rowKey="name" rows={scholars} {columns} {search} pageSize={5} pageSizes={[5, 10]} bind:page>
	{#snippet empty()}
		<p>No scholar matches that.</p>
		<Button variant="outline" size="small" onclick={() => (search = '')}>Show everyone</Button>
		<Button size="small" onclick={() => scholars.push({ name: search.trim(), field: 'Not known', century: 13 })}>Add this scholar</Button>
	{/snippet}
</DataTable>
