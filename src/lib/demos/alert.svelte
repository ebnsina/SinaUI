<script lang="ts">
	import { Alert } from '#lib';

	let open = $state(true);
</script>

<div>
	<Alert title="Two threads are loose" tone="warning" dismissLabel="Dismiss" bind:open>
		Rows 41 and 58 need a second look before anyone cuts the fringe.
	</Alert>
	{#if !open}
		<button type="button" class="kit-button small" onclick={() => (open = true)}>
			Show it again
		</button>
	{/if}
</div>

<style>
	div {
		width: 100%;
		max-width: 26rem;
		text-align: start;
	}
</style>
