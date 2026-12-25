<script lang="ts">
	import { DialogClose } from '@ui-sdk/svelte/dialog';
	import { Dialog } from '#lib';

	const steps = [
		['Wash the wool', 'Warm water and a little soap. Any grease left in keeps the dye out.'],
		['Prepare the bath', 'Simmer the madder root for an hour, then strain it. Boiling turns the red brown.'],
		['Add the wool', 'Lower it in slowly and keep it under the surface, so it takes the color evenly.'],
		['Wait', 'Two hours for a soft red. Overnight for a deep one.'],
		['Rinse', 'Cold water, until it runs clear. Never wring it.'],
		['Dry', 'In the shade, laid flat. Direct sun fades the color before it has set.'],
		['Rest', 'Give it a day before weaving. The last of the dye settles as it dries.']
	];
</script>

<Dialog trigger="Read the dye notes" title="Dyeing with madder" description="Seven steps, about a day.">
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
