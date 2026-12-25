<script lang="ts">
	import { Slider } from '#lib';

	let light = $state(0.6);
</script>

<Slider
	label="Lamp brightness"
	min={0}
	max={1}
	step={0.05}
	format={{ style: 'percent' }}
	bind:value={light}
/>
