<script lang="ts">
	import { MultiSelect } from '#lib';

	let weavers = $state(['leyla']);
</script>

<MultiSelect
	label="Weavers"
	placeholder="Nobody yet"
	search="Find a weaver"
	emptyLabel="No weaver by that name"
	options={[
		{ value: 'amina', label: 'Amina', group: 'Morning', note: '2 rugs' },
		{ value: 'leyla', label: 'Leyla', group: 'Morning', note: '4 rugs' },
		{ value: 'yusuf', label: 'Yusuf', group: 'Morning', note: '1 rug' },
		{ value: 'farah', label: 'Farah', group: 'Evening', note: '3 rugs' },
		{ value: 'idris', label: 'Idris', group: 'Evening', note: 'Away', disabled: true },
		{ value: 'zahra', label: 'Zahra', group: 'Evening', note: '5 rugs' }
	]}
	bind:value={weavers}
/>
