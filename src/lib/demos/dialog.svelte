<script lang="ts">
	import { DialogClose } from '@ui-sdk/svelte/dialog';
	import { toast } from '@ui-sdk/svelte/toast';
	import { Dialog } from '#lib';

	const form = $props.id();
	let name = $state('Eight-point star');
</script>

<Dialog
	trigger="Rename pattern"
	title="Rename pattern"
	description="Everyone on the loom sees the new name."
>
	<form id={form} method="dialog" onsubmit={() => void toast(`Renamed to ${name}`)}>
		<label class="kit-label">
			Name
			<input class="kit-input" required bind:value={name} />
		</label>
	</form>
	{#snippet actions()}
		<DialogClose class="kit-button">Cancel</DialogClose>
		<button class="kit-button solid" type="submit" {form}>Save</button>
	{/snippet}
</Dialog>
