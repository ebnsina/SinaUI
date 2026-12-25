<script lang="ts">
	import { Stepper } from '#lib';

	let step = $state<string | null>('weave');
	const steps = [
		{ value: 'warp', label: 'Warp', note: 'Tie the long threads', text: 'Tie 240 threads to the top beam, then pull them tight.' },
		{ value: 'weave', label: 'Weave', note: 'Row by row', text: 'Pass the wool over and under. Press each row down before the next.' },
		{ value: 'cut', label: 'Cut', note: 'Off the loom', text: 'Cut the threads a hand’s width from the edge.' },
		{ value: 'wash', label: 'Wash', note: 'Then dry it flat', text: 'Wash it in cold water, and dry it flat for two days.' }
	];
</script>

<Stepper label="Make a rug" {steps} orientation="vertical" ondone={() => {}} bind:value={step}>
	{#snippet panel(current)}{current.text}{/snippet}
	{#snippet finished()}<strong>Your rug is ready.</strong> Turn it around once a year so it wears evenly.{/snippet}
</Stepper>
