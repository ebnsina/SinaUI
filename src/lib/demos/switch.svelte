<script lang="ts">
	import { Switch } from '#lib';

	let snap = $state(true);
</script>

<Switch label="Snap to grid" bind:checked={snap} />
<Switch label="Mirror edges" />
