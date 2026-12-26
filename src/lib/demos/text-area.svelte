<script lang="ts">
	import { TextArea } from '#lib';

	let notes = $state('Please copy the chapter on inheritance first.\nLeave wide margins for my notes.');
</script>

<TextArea
	label="Notes for the scribe"
	name="notes"
	hint="The scribe reads this before starting."
	limit={200}
	placeholder="Anything we should know?"
	bind:value={notes}
/>
