<script lang="ts">
	import { Stepper, TextField } from '#lib';

	let code = $state('INK-10');
	let error = $state<string>();

	// Stands in for your server.
	async function check() {
		await new Promise((answer) => setTimeout(answer, 1200));
		error = code.trim() === 'INK-20' ? undefined : 'Code has ended';
		return !error;
	}
</script>

<Stepper
	label="Pay for the copy"
	steps={[
		{ value: 'code', label: 'Discount', note: 'If you have a code', error },
		{ value: 'pay', label: 'Pay', note: 'When it arrives' }
	]}
	doneLabel="Place order"
	onnext={check}
	ondone={() => {}}
>
	{#snippet panel(current)}
		{#if current.value === 'code'}
			<TextField
				label="Discount code"
				hint="Try INK-20."
				error={error && 'This code has ended. Try INK-20.'}
				bind:value={() => code, (next) => ((code = next), (error = undefined))}
			/>
		{:else}
			You pay $192 instead of $240.
		{/if}
	{/snippet}
	{#snippet finished()}<strong>Order placed.</strong> We write to you when it ships.{/snippet}
</Stepper>
