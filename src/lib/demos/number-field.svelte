<script lang="ts">
	import { NumberField } from '#lib';

	let rows = $state<number | null>(48);
</script>

<NumberField label="Rows" min={1} max={50} bind:value={rows} />
