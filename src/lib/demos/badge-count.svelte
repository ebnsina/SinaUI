<script lang="ts">
	import { Badge } from '#lib';

	let orders = $state(9);
</script>

<span class="orders">Orders <Badge label={String(orders)} variant="solid" /></span>
<button type="button" class="kit-button small" onclick={() => orders++}>Add one</button>
<button type="button" class="kit-button small" disabled={!orders} onclick={() => orders--}>
	Ship one
</button>

<style>
	.orders {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
	}
</style>
