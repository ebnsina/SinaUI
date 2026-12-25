<script lang="ts">
	import { InformationCircleIcon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { PopoverClose } from '@ui-sdk/svelte/popover';
	import { Popover } from '#lib';
</script>

{#snippet info()}<HugeiconsIcon icon={InformationCircleIcon} size={18} />{/snippet}

<Popover
	icon={info}
	side="top"
	align="center"
	class="ghost"
	trigger="Why the wait?"
	title="Ink dries slowly"
	description="A fresh page needs a few hours in the shade before anyone can turn it."
>
	<PopoverClose class="kit-button small">Got it</PopoverClose>
</Popover>
