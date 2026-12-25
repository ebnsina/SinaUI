<script lang="ts">
	import { toast } from '@ui-sdk/svelte/toast';
	import { Button } from '#lib';

	async function save() {
		await new Promise((resolve) => setTimeout(resolve, 1200));
		toast('Chapter saved');
	}
</script>

<Button onclick={save} pendingAnnouncement="Saving">Save chapter</Button>
