<script lang="ts">
	import { RadioGroup } from '#lib';

	let payment = $state<string | null>('delivery');
</script>

<RadioGroup
	cards
	mark="check"
	label="Payment"
	options={[
		{ value: 'delivery', label: 'On delivery', note: 'Look at the book first, then pay' },
		{ value: 'card', label: 'Card' },
		{ value: 'invoice', label: 'Invoice', note: 'For libraries, within 30 days' }
	]}
	bind:value={payment}
/>
