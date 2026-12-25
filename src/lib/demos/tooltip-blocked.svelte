<script lang="ts">
	import { toast } from '@ui-sdk/svelte/toast';
	import { Tooltip } from '#lib';

	let name = $state('');
	const missing = $derived(!name.trim());
</script>

<div>
	<label class="kit-label">
		Pattern name
		<input class="kit-input" bind:value={name} />
	</label>
	<Tooltip
		text={missing ? 'Name the pattern first' : ''}
		blocked={missing}
		class="solid"
		onclick={() => void toast(`${name} published`)}
	>
		Publish
	</Tooltip>
</div>

<style>
	div {
		display: flex;
		align-items: flex-end;
		gap: 0.5rem;
	}

	label {
		min-width: 0;
	}
</style>
