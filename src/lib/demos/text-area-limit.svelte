<script lang="ts">
	import { TextArea } from '#lib';

	let summary = $state(
		'Al-Khwarizmi shows how to solve equations step by step, then uses them for trade and land.'
	);
</script>

<TextArea label="Summary for the shelf card" name="summary" limit={80} bind:value={summary} />
