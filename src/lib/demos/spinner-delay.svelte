<script lang="ts">
	import { Spinner } from '#lib';

	let working = $state(false);

	function work(time: number) {
		working = true;
		setTimeout(() => (working = false), time);
	}
</script>

<button type="button" class="kit-button" disabled={working} onclick={() => work(250)}>Quick work</button>
<button type="button" class="kit-button" disabled={working} onclick={() => work(2000)}>Slow work</button>
<span class="room">{#if working}<Spinner delay={400} />{/if}</span>

<style>
	.room {
		width: 1.25rem;
		height: 1.25rem;
	}
</style>
