<script lang="ts">
	import { BookOpen01Icon, Comment01Icon, PencilEdit02Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Timeline } from '#lib';
</script>

{#snippet book()}<HugeiconsIcon icon={BookOpen01Icon} />{/snippet}
{#snippet note()}<HugeiconsIcon icon={Comment01Icon} />{/snippet}
{#snippet pen()}<HugeiconsIcon icon={PencilEdit02Icon} />{/snippet}

<Timeline
	label="Activity"
	events={[
		{ id: 'note', title: 'Maryam left a note', time: '10 minutes ago', text: 'The second drawing is upside down.', icon: note },
		{ id: 'edit', title: 'Yusuf changed page 12', time: 'Yesterday', icon: pen },
		{ id: 'start', title: 'The book was opened', time: 'Monday', icon: book }
	]}
/>
