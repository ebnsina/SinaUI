<script lang="ts">
	import { Alert, Button } from '#lib';

	let saved = $state(false);

	async function reconnect() {
		await new Promise((done) => setTimeout(done, 1200));
		saved = !saved;
	}
</script>

<div>
	<Alert title={saved ? 'All pages saved' : 'You are offline'} tone={saved ? 'success' : 'warning'}>
		{saved ? 'The library has your latest copy.' : 'Three pages are waiting on this device.'}
	</Alert>
	<Button variant="outline" size="small" onclick={reconnect}>
		{saved ? 'Go offline' : 'Reconnect'}
	</Button>
</div>

<style>
	div {
		display: grid;
		justify-items: start;
		gap: 0.75rem;
		width: 100%;
		max-width: 26rem;
	}
</style>
