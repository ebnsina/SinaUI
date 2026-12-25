<script lang="ts">
	import { DatePicker } from '#lib';

	let days = $state<[string, string] | null>(['2026-12-14', '2026-12-18']);
</script>

<DatePicker range label="Borrow it for" bind:value={days} />
