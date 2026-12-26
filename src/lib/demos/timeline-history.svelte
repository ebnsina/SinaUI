<script lang="ts">
	import { Button } from '#lib';
	import Timeline, { type TimelineEvent } from '#lib/ui/Timeline.svelte';

	const all: TimelineEvent[] = [
		{ id: '4', title: 'Ibn al-Shatir made a sundial for a minaret in Damascus', time: '1371', datetime: '1371' },
		{ id: '3', title: 'The observatory at Maragha was begun', time: '1259', datetime: '1259' },
		{ id: '2', title: 'Al-Jazari finished his book of machines', time: '1206', datetime: '1206' },
		{ id: '1', title: 'Al-Sufi finished the Book of Fixed Stars', time: '964', datetime: '0964' }
	];
	let shown = $state(3);
</script>

<div class="history">
	<Button variant="outline" size="small" onclick={() => (shown = shown === 4 ? 2 : shown + 1)}>
		{shown === 4 ? 'Take two away' : 'Add one'}
	</Button>
	<Timeline label="Science, by year" events={all.slice(4 - shown)} />
</div>

<style>
	.history {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: 1.5rem;
		width: 100%;
		min-height: 19rem;
	}
</style>
