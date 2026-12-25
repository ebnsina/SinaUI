<script lang="ts">
	import { Search01Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { TextField } from '#lib';

	let query = $state('');
</script>

{#snippet glass()}<HugeiconsIcon icon={Search01Icon} size={18} />{/snippet}

<TextField label="Find an order" type="search" icon={glass} placeholder="Name or number" bind:value={query} />
