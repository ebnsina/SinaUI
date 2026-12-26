<script lang="ts">
	import { Badge, Button, Card } from '#lib';
</script>

<Card
	level={2}
	title="A walk before the lesson"
	text="Meet at the river gate. The path is flat and takes about an hour."
>
	{#snippet media()}<img src="/photos/valley-wide.jpg" alt="A river between tall cliffs at dawn" />{/snippet}
	{#snippet aside()}<Badge label="6 places left" size="small" />{/snippet}
	{#snippet actions()}
		<Button variant="ghost">Details</Button>
		<Button>Join</Button>
	{/snippet}
</Card>
