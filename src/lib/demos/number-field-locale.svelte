<script lang="ts">
	import { NumberField } from '#lib';

	let budget = $state<number | null>(420000);
</script>

<NumberField label="Budget" min={0} step={1000} locale="en-IN" bind:value={budget} />
