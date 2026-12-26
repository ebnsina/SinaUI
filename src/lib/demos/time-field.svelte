<script lang="ts">
	import { TimeField } from '#lib';

	let time = $state<string | null>('09:30');
</script>

<TimeField label="Lesson starts at" bind:value={time} />
