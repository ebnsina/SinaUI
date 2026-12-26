<script lang="ts">
	import { Calendar } from '#lib';

	let day = $state<string | null>('2026-12-28');
</script>

<Calendar label="Day of your visit" bind:value={day} />
