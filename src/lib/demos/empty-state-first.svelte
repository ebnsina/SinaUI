<script lang="ts">
	import { Bookmark02Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Button, EmptyState } from '#lib';
</script>

{#snippet bookmark()}<HugeiconsIcon icon={Bookmark02Icon} />{/snippet}

<EmptyState title="Nothing saved yet" text="Save a book while you read, and it waits for you here." icon={bookmark}>
	{#snippet actions()}<Button>Find a book</Button>{/snippet}
</EmptyState>
