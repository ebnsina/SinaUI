<script lang="ts">
	import { NumberField } from '#lib';

	let copies = $state<number | null>(48);
</script>

<NumberField label="Copies" min={1} max={50} bind:value={copies} />
