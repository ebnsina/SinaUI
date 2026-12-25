<script lang="ts">
	import { TextField } from '#lib';

	let notes = $state('');
</script>

<TextField
	label="Notes for the weaver"
	multiline
	maxlength={200}
	placeholder="Anything we should know?"
	bind:value={notes}
/>
