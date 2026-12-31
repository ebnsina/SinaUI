<script lang="ts">
	import { Accordion } from '#lib';

	const questions = [
		{
			value: 'astrolabe',
			title: 'What is an astrolabe?',
			text: 'A brass map of the sky that tells the time from the height of a star.'
		},
		{
			value: 'algebra',
			title: 'Where does the word algebra come from?',
			text: 'From al-jabr, in the title of a book al-Khwarizmi wrote around 820.'
		},
		{
			value: 'camera',
			title: 'Who explained how we see?',
			text: 'Ibn al-Haytham. He tested light with lamps and a dark room.'
		}
	];
</script>

<div class="card">
	<Accordion padded items={questions}>
		{#snippet panel(item)}{item.text}{/snippet}
	</Accordion>
</div>

<style>
	.card {
		width: 100%;
		border: 1px solid var(--kit-line);
		border-radius: var(--kit-radius-panel);
		background: var(--kit-surface);
		overflow: hidden;
	}
</style>
