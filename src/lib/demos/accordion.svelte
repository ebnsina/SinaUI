<script lang="ts">
	import { Accordion } from '#lib';

	const care = [
		{ value: 'wash', title: 'How do I wash linen?', text: 'Cool water, mild soap, no wringing.' },
		{ value: 'dry', title: 'Can it go in a dryer?', text: 'Hang it instead. Heat weakens fiber.' },
		{ value: 'store', title: 'How should I store it?', text: 'Rolled, not folded, away from sun.' }
	];
</script>

<Accordion items={care}>
	{#snippet panel(item)}{item.text}{/snippet}
</Accordion>
