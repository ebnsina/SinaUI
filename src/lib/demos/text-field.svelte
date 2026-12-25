<script lang="ts">
	import { TextField } from '#lib';

	let name = $state('');
</script>

<TextField
	label="Chapter name"
	placeholder="On mirrors"
	hint="Readers see this in the contents."
	bind:value={name}
/>
