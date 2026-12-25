<script lang="ts">
	import { InformationCircleIcon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Tooltip } from '#lib';
</script>

<div>
	Folios
	<Tooltip
		label="About folios"
		text="One sheet, written on both sides. Scribes counted sheets, not pages."
		class="ghost small square"
	>
		<HugeiconsIcon icon={InformationCircleIcon} size={18} />
	</Tooltip>
</div>

<style>
	div {
		display: flex;
		align-items: center;
		gap: 0.125rem;
		font-size: 0.875rem;
		font-weight: 500;
	}
</style>
