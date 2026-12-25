<script lang="ts">
	import { DialogClose } from '@ui-sdk/svelte/dialog';
	import { Dialog } from '#lib';

	const steps = [
		['Crush the galls', 'Break oak galls into small pieces. Finer pieces give a darker ink.'],
		['Soak them', 'Cover them with rain water and leave them overnight.'],
		['Heat it slowly', 'Keep it below a boil until a third of the water is gone.'],
		['Strain it', 'Pour it through cloth twice, so nothing blocks the pen.'],
		['Add the iron salt', 'Stir in a little at a time. The ink turns dark as you watch.'],
		['Thicken it', 'Gum arabic keeps it on the pen and gives it a shine on the page.'],
		['Rest', 'Give it a day before writing. It darkens as it meets the air.']
	];
</script>

<Dialog trigger="Read the ink recipe" title="Making gall ink" description="Seven steps, about two days.">
	<ol>
		{#each steps as [title, text] (title)}
			<li><strong>{title}</strong>{text}</li>
		{/each}
	</ol>
	{#snippet actions()}
		<DialogClose class="kit-button solid">Done</DialogClose>
	{/snippet}
</Dialog>

<style>
	ol {
		display: grid;
		gap: 1.25rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		color: var(--kit-ink-muted);
		font-size: 0.9375rem;
		line-height: 1.6;
	}

	strong {
		display: block;
		color: var(--kit-ink);
		font-weight: 600;
	}
</style>
