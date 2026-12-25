<script lang="ts">
	import { Progress } from '#lib';

	let done = $state(35);
</script>

<Progress label="Uploading photos" value={done} />
<button type="button" class="kit-button" onclick={() => (done = done >= 100 ? 0 : Math.min(100, done + 13))}>
	{done >= 100 ? 'Start over' : 'Move it along'}
</button>
