<script lang="ts">
	import { Delete02Icon, File02Icon, Notification01Icon, SentIcon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { toast } from '@ui-sdk/svelte/toast';
	import { SplitButton } from '#lib';
</script>

{#snippet send()}<HugeiconsIcon icon={SentIcon} size={18} />{/snippet}
{#snippet notify()}<HugeiconsIcon icon={Notification01Icon} size={18} />{/snippet}
{#snippet draft()}<HugeiconsIcon icon={File02Icon} size={18} />{/snippet}
{#snippet remove()}<HugeiconsIcon icon={Delete02Icon} size={18} />{/snippet}

<SplitButton
	variant="outline"
	label="Publish"
	icon={send}
	onclick={() => void toast('Chapter published')}
	items={[
		{ value: 'Published, and followers told', label: 'Publish and notify', icon: notify },
		{ value: 'Saved as a draft', label: 'Save as draft', icon: draft },
		{ value: 'Draft deleted', label: 'Delete draft', icon: remove, separated: true }
	]}
	onaction={(value) => void toast(value)}
/>
