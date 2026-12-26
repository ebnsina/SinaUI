<script lang="ts">
	import { WifiDisconnected01Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Button, EmptyState } from '#lib';

	const again = () => new Promise((done) => setTimeout(done, 1200));
</script>

{#snippet offline()}<HugeiconsIcon icon={WifiDisconnected01Icon} />{/snippet}

<EmptyState
	tone="error"
	title="Your books didn’t load"
	text="You seem to be offline. Nothing is lost."
	icon={offline}
>
	{#snippet actions()}<Button variant="outline" onclick={again}>Try again</Button>{/snippet}
</EmptyState>
