<script lang="ts">
	import { MorphSelect } from '#lib';

	let weaver = $state<string | null>('leyla');
</script>

<MorphSelect
	label="Weaver"
	search="Find a weaver"
	emptyLabel="No weaver by that name"
	options={[
		{ value: 'none', label: 'Nobody yet' },
		{ value: 'amina', label: 'Amina', group: 'Morning', note: '2 rugs' },
		{ value: 'leyla', label: 'Leyla', group: 'Morning', note: '4 rugs' },
		{ value: 'yusuf', label: 'Yusuf', group: 'Morning', note: '1 rug' },
		{ value: 'farah', label: 'Farah', group: 'Evening', note: '3 rugs' },
		{ value: 'idris', label: 'Idris', group: 'Evening', note: 'Away', disabled: true },
		{ value: 'zahra', label: 'Zahra', group: 'Evening', note: '5 rugs' }
	]}
	bind:value={weaver}
/>
