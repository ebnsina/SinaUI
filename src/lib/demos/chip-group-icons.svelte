<script lang="ts">
	import { DeliveryTruck01Icon, GiftIcon, Store01Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { ChipGroup } from '#lib';

	let extras = $state(['gift']);
</script>

{#snippet truck()}<HugeiconsIcon icon={DeliveryTruck01Icon} />{/snippet}
{#snippet gift()}<HugeiconsIcon icon={GiftIcon} />{/snippet}
{#snippet store()}<HugeiconsIcon icon={Store01Icon} />{/snippet}

<ChipGroup
	label="Extras"
	options={[
		{ value: 'delivery', label: 'Free delivery', icon: truck },
		{ value: 'gift', label: 'Gift wrap', icon: gift },
		{ value: 'pickup', label: 'Pick up', icon: store }
	]}
	bind:value={extras}
/>
