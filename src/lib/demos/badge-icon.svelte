<script lang="ts">
	import { DeliveryTruck01Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Badge } from '#lib';
</script>

{#snippet truck()}<HugeiconsIcon icon={DeliveryTruck01Icon} />{/snippet}
{#snippet photo()}<img src="/photos/forest.jpg" alt="" />{/snippet}

<Badge label="On its way" icon={truck} />
<Badge label="Forest" icon={photo} variant="outline" />
