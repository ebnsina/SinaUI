<script lang="ts">
	import { TagField } from '#lib';

	let subjects = $state(['Algebra', 'Optics']);
</script>

<TagField
	label="Subjects"
	hint="Press Enter after each one, or paste a list."
	placeholder="Add a subject"
	bind:value={subjects}
/>
