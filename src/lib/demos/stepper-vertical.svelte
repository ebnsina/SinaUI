<script lang="ts">
	import { Stepper } from '#lib';

	let step = $state<string | null>('write');
	const steps = [
		{ value: 'rule', label: 'Rule', note: 'Mark the lines', text: 'Press the paper on a corded board, so every line sits straight.' },
		{ value: 'write', label: 'Write', note: 'Page by page', text: 'Copy the text with a reed pen. Check each page against the original.' },
		{ value: 'sew', label: 'Sew', note: 'Into one block', text: 'Fold the pages into small groups, then sew the groups together.' },
		{ value: 'cover', label: 'Cover', note: 'In leather', text: 'Paste on the covers, and fold the flap over the front edge.' }
	];
</script>

<Stepper label="Make a book" {steps} orientation="vertical" ondone={() => {}} bind:value={step}>
	{#snippet panel(current)}{current.text}{/snippet}
	{#snippet finished()}<strong>Your book is ready.</strong> Keep it flat, away from sun and damp.{/snippet}
</Stepper>
