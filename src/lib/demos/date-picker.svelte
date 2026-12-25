<script lang="ts">
	import { DatePicker } from '#lib';

	let day = $state<string | null>('2026-12-28');
</script>

<DatePicker label="Pick it up on" unavailable={[{ weekday: [5] }]} bind:value={day} />
