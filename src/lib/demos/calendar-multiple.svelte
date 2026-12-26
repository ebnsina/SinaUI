<script lang="ts">
	import { Calendar } from '#lib';

	let days = $state<string[] | null>(['2026-12-07', '2026-12-14', '2026-12-21']);
</script>

<Calendar label="Lesson days" mode="multiple" unavailable={{ weekday: [5] }} bind:value={days} />
