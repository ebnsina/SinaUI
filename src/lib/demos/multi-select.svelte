<script lang="ts">
	import { MultiSelect } from '#lib';

	let subjects = $state(['optics', 'algebra', 'medicine', 'astronomy', 'poetry']);
</script>

<MultiSelect
	label="Subjects"
	options={[
		{ value: 'optics', label: 'Optics' },
		{ value: 'algebra', label: 'Algebra' },
		{ value: 'medicine', label: 'Medicine' },
		{ value: 'astronomy', label: 'Astronomy' },
		{ value: 'poetry', label: 'Poetry' },
		{ value: 'geography', label: 'Geography', note: 'Coming soon', disabled: true }
	]}
	bind:value={subjects}
/>
