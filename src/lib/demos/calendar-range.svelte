<script lang="ts">
	import { Calendar } from '#lib';

	let stay = $state<[string, string] | null>(['2026-12-28', '2027-01-06']);
</script>

<Calendar label="Your stay" mode="range" months={2} bind:value={stay} />
