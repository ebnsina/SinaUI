<script lang="ts">
	import { Combobox } from '#lib';

	/** Stands in for your server, which has 5,000 readers. */
	const readers = Array.from({ length: 5000 }, (_, i) => ({ value: String(i + 1), label: `Reader ${(i + 1).toLocaleString('en-US')}` }));
	const find = async (query: string) => {
		await new Promise((done) => setTimeout(done, 200));
		return readers.filter(({ label }) => label.replace(',', '').toLowerCase().includes(query.replace(',', '').toLowerCase())).slice(0, 20);
	};
	let reader = $state<string | null>('4120');
</script>

<Combobox label="Reader" placeholder="Search 5,000 readers" options={[readers[4119]]} {find} bind:value={reader} />
