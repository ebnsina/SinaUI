<script lang="ts">
	import { toast } from '@ui-sdk/svelte/toast';
	import { Alert } from '#lib';
</script>

<div>
	<Alert title="The order didn’t go through" tone="error">
		Your card was not charged.
		{#snippet actions()}
			<button type="button" class="kit-button small solid" onclick={() => void toast('Order sent')}>
				Try again
			</button>
		{/snippet}
	</Alert>
</div>

<style>
	div {
		width: 100%;
		max-width: 26rem;
	}
</style>
