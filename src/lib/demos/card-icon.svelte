<script lang="ts">
	import { BookOpen01Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Badge, Card } from '#lib';
</script>

<Card title="Book of Fixed Stars" text="Al-Sufi drew each constellation twice, as seen from the ground and from outside.">
	{#snippet icon()}<HugeiconsIcon icon={BookOpen01Icon} />{/snippet}
	{#snippet aside()}<Badge label="On the shelf" tone="success" />{/snippet}
</Card>
