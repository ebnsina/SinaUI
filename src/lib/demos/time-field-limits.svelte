<script lang="ts">
	import { TimeField } from '#lib';

	let time = $state<string | null>('19:15');
	const closed = $derived(time !== null && (time < '09:00' || time > '18:00'));
</script>

<TimeField
	label="Your visit"
	bind:value={time}
	min="09:00"
	max="18:00"
	hint="We are open from 9 to 6."
	error={closed ? 'We are closed then. Pick a time from 9 to 6.' : undefined}
/>
