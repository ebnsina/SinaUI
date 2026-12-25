<script lang="ts">
	import { TagField } from '#lib';

	let dyes = $state(['Madder', 'Indigo']);
</script>

<TagField
	label="Dyes"
	hint="Press Enter after each one, or paste a list."
	placeholder="Add a dye"
	bind:value={dyes}
/>
