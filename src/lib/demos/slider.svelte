<script lang="ts">
	import { Slider } from '#lib';

	let tension = $state(0.6);
</script>

<Slider
	label="Thread tension"
	min={0}
	max={1}
	step={0.05}
	format={{ style: 'percent' }}
	bind:value={tension}
/>
