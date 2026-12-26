<script lang="ts">
	import { createDebouncer } from '@tanstack/svelte-pacer';
	import { createQuery, keepPreviousData, QueryClient } from '@tanstack/svelte-query';
	import { Alert, Button, TextField } from '#lib';
	import DataTable, { type Column, type Sort } from '#lib/ui/DataTable.svelte';

	type Star = { name: string; meaning: string; magnitude: number };
	type Ask = { page: number; sort?: Sort; search: string };

	const columns: Column<Star>[] = [
		{ key: 'name', label: 'Star' },
		{ key: 'meaning', label: 'From the Arabic for', sortable: false, width: '45%' },
		{ key: 'magnitude', label: 'Magnitude', number: true }
	];

	let page = $state(1);
	let sort = $state<Sort>();
	let typed = $state('');
	let search = $state('');

	// Asks once you stop typing, not on every letter.
	const find = createDebouncer((text: string) => ((search = text), (page = 1)), { wait: 300 });

	const client = new QueryClient();
	const stars = createQuery(
		() => ({
			queryKey: ['stars', { page, sort, search }],
			queryFn: () => askServer({ page, sort, search }),
			// The old rows stay until the new ones are here.
			placeholderData: keepPreviousData
		}),
		// Most apps have one QueryClientProvider in the root layout instead.
		() => client
	);
	/** Stands in for your API. */
	async function askServer({ page, sort, search }: Ask) {
		await new Promise((done) => setTimeout(done, 700));
		const found = catalog.filter(({ name }) => name.toLowerCase().includes(search.toLowerCase()));
		if (sort) {
			const key = sort.key as 'name' | 'magnitude';
			const way = sort.direction === 'asc' ? 1 : -1;
			found.sort((a, b) => (a[key] < b[key] ? -way : way));
		}
		return { rows: found.slice((page - 1) * 4, page * 4), total: found.length };
	}

	const catalog: Star[] = [
		{ name: 'Aldebaran', meaning: 'The follower', magnitude: 0.86 },
		{ name: 'Altair', meaning: 'The flying eagle', magnitude: 0.76 },
		{ name: 'Betelgeuse', meaning: 'The hand of al-Jawza', magnitude: 0.5 },
		{ name: 'Deneb', meaning: 'The tail', magnitude: 1.25 },
		{ name: 'Fomalhaut', meaning: 'The mouth of the fish', magnitude: 1.16 },
		{ name: 'Rigel', meaning: 'The foot', magnitude: 0.13 },
		{ name: 'Vega', meaning: 'The swooping eagle', magnitude: 0.03 },
		{ name: 'Algol', meaning: 'The ghoul', magnitude: 2.12 },
		{ name: 'Mizar', meaning: 'The apron', magnitude: 2.04 },
		{ name: 'Alphard', meaning: 'The solitary one', magnitude: 2 }
	];
</script>

<TextField
	label="Find a star"
	type="search"
	bind:value={() => typed, (text) => find.maybeExecute((typed = text))}
/>
{#if stars.isError}
	<Alert tone="error" title="The stars didn’t load">
		Check your connection, then try again.
		{#snippet actions()}<Button size="small" onclick={() => stars.refetch()}>Try again</Button>{/snippet}
	</Alert>
{:else}
	<DataTable
		label="Stars"
		rowKey="name"
		{columns}
		rows={stars.data?.rows ?? []}
		total={stars.data?.total ?? 0}
		loading={stars.isFetching}
		pageSize={4}
		empty="No star has that name"
		bind:page
		bind:sort
	/>
{/if}
