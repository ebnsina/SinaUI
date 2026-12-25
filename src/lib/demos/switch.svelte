<script lang="ts">
	import { Switch } from '#lib';

	let numbers = $state(true);
</script>

<Switch label="Page numbers" bind:checked={numbers} />
<Switch label="Two columns" />
