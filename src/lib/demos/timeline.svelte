<script lang="ts">
	import { Button } from '#lib';
	import Timeline, { type TimelineEvent } from '#lib/ui/Timeline.svelte';

	const steps = [
		{ id: 'asked', title: 'You asked for it', time: 'Dec 14', datetime: '2026-12-14' },
		{ id: 'copied', title: 'A copy is made', time: 'Dec 18', datetime: '2026-12-18', text: 'By hand, 40 pages a day.' },
		{ id: 'bound', title: 'It is bound', time: 'Dec 27', datetime: '2026-12-27' },
		{ id: 'ready', title: 'Ready to pick up', time: 'Dec 29', datetime: '2026-12-29' }
	];
	let at = $state(1);
	const events = $derived(
		steps.map((step, i): TimelineEvent => ({
			...step,
			status: i < at ? 'done' : i === at ? 'current' : 'upcoming'
		}))
	);
</script>

<div class="order">
	<Timeline label="Your order" {events} />
	<Button variant="outline" size="small" onclick={() => (at = at > steps.length - 1 ? 0 : at + 1)}>
		{at > steps.length - 1 ? 'Start over' : 'Next step'}
	</Button>
</div>

<style>
	.order {
		display: grid;
		justify-items: start;
		gap: 1.5rem;
		width: min(24rem, 100%);
	}
</style>
