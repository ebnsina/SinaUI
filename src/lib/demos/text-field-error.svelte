<script lang="ts">
	import { toast } from '@ui-sdk/svelte/toast';
	import { TextField } from '#lib';

	let email = $state('');
	let taken = $state(false);

	function save(event: SubmitEvent) {
		event.preventDefault();
		taken = email.startsWith('hello');
		if (!taken) toast('Email saved');
	}
</script>

<form onsubmit={save}>
	<TextField
		label="Email"
		type="email"
		name="email"
		autocomplete="email"
		hint="Try one that starts with “hello”."
		required
		error={taken ? 'Someone already uses this address.' : undefined}
		bind:value={() => email, (next) => ((email = next), (taken = false))}
	/>
	<button class="kit-button solid">Save</button>
</form>

<style>
	form {
		display: grid;
		gap: 1rem;
		justify-items: start;
		width: 100%;
		max-width: 22rem;
	}
</style>
