<script lang="ts">
	import { TextField } from '#lib';

	let name = $state('');
</script>

<TextField
	label="Pattern name"
	placeholder="Eight-point star"
	hint="Weavers see this on the order."
	bind:value={name}
/>
