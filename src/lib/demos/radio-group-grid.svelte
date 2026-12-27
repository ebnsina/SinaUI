<script lang="ts">
	import RadioGroup from '#lib/ui/RadioGroup.svelte';

	let site = $state<string | null>('store');
</script>

<RadioGroup
	label="What is your site for?"
	cards
	grid
	mark="check"
	bind:value={site}
	options={[
		{ value: 'store', label: 'Online store', note: 'Products, orders and delivery' },
		{ value: 'food', label: 'Restaurant', note: 'A menu with prices' },
		{ value: 'school', label: 'School', note: 'Courses and teachers' },
		{ value: 'work', label: 'Portfolio', note: 'Your finished work' }
	]}
/>
