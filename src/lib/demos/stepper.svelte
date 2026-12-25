<script lang="ts">
	import { RadioGroup, Stepper, TextField } from '#lib';

	let step = $state<string | null>('name');
	let size = $state<string | null>('medium');
	let name = $state('');
	let missing = $state(false);

	function check(current: { value: string }) {
		missing = current.value === 'name' && !name.trim();
		return !missing;
	}
</script>

<Stepper
	label="Order a copy"
	steps={[
		{ value: 'size', label: 'Size', note: 'How big' },
		{
			value: 'name',
			label: 'Name',
			note: 'Who it’s for',
			error: missing ? 'Needs a name' : undefined
		},
		{ value: 'send', label: 'Send', note: 'One last look' }
	]}
	doneLabel="Send order"
	onnext={check}
	ondone={() => {}}
	onrestart={() => ((size = 'medium'), (name = ''))}
	bind:value={step}
>
	{#snippet panel(current)}
		{#if current.value === 'size'}
			<RadioGroup
				label="Size"
				options={[
					{ value: 'small', label: 'Small' },
					{ value: 'medium', label: 'Medium' }
				]}
				bind:value={size}
			/>
		{:else if current.value === 'name'}
			<TextField
				label="Your name"
				hint="The scribe writes it on the first page."
				error={missing ? 'Add a name first.' : undefined}
				bind:value={() => name, (next) => ((name = next), (missing = false))}
			/>
		{:else}
			A {size} copy for {name}.
		{/if}
	{/snippet}
	{#snippet finished()}
		<strong>Order sent.</strong> The scribe starts your {size} copy tomorrow, {name}.
	{/snippet}
</Stepper>
