<script lang="ts">
	import { Avatar } from '#lib';

	let online = $state(true);
	const status = $derived(online ? 'online' : 'offline');
</script>

<div>
	<Avatar name="Leyla Karimova" src="/people/leyla.svg" {status} decorative />
	<p><strong>Leyla Karimova</strong><br />{online ? 'At the loom' : 'Back tomorrow'}</p>
</div>
<button type="button" class="kit-button small" onclick={() => (online = !online)}>
	{online ? 'Go offline' : 'Go online'}
</button>

<style>
	div {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	p {
		margin: 0;
		font-size: 0.875rem;
		line-height: 1.25rem;
	}
</style>
