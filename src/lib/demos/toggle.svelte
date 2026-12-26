<script lang="ts">
	import { StarIcon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Toggle } from '#lib';

	let starred = $state(true);
</script>

{#snippet star()}<HugeiconsIcon icon={StarIcon} size={18} />{/snippet}

<Toggle label="Star" icon={star} bind:pressed={starred} />
