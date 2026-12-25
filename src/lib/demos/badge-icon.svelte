<script lang="ts">
	import { DeliveryTruck01Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Badge } from '#lib';

	const indigo =
		"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 4'%3E%3Cpath fill='%23334a8f' d='M0 0h4v4H0z'/%3E%3Cpath stroke='%239fb0e0' stroke-width='.6' d='M0 1h4M0 3h4'/%3E%3C/svg%3E";
</script>

{#snippet truck()}<HugeiconsIcon icon={DeliveryTruck01Icon} />{/snippet}
{#snippet cloth()}<img src={indigo} alt="" />{/snippet}

<Badge label="On its way" icon={truck} />
<Badge label="Indigo" icon={cloth} variant="outline" />
