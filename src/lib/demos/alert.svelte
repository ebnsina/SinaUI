<script lang="ts">
	import { Alert } from '#lib';

	let open = $state(true);
</script>

<div>
	<Alert title="Two pages are loose" tone="warning" dismissLabel="Dismiss" bind:open>
		Pages 41 and 58 need a stitch before anyone opens the book again.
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
