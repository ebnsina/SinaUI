<script lang="ts">
	import { Notification01Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Popover } from '#lib';

	const news = ['Safiya answered your letter', 'The ink arrived', 'Your notebook is ready'];
</script>

{#snippet bell()}<HugeiconsIcon icon={Notification01Icon} size={18} />{/snippet}

<Popover icon={bell} iconOnly wide align="center" class="ghost" trigger="Notifications" title="Notifications">
	<ul>
		{#each news as item (item)}<li>{item}</li>{/each}
	</ul>
</Popover>

<style>
	ul {
		display: grid;
		gap: 0.75rem;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 0.875rem;
	}
</style>
