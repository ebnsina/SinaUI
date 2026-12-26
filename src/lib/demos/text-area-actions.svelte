<script lang="ts">
	import { toast } from '@ui-sdk/svelte/toast';
	import { Button, TextArea } from '#lib';

	let message = $state('');

	function send(event: SubmitEvent) {
		event.preventDefault();
		message = '';
		toast.success('Message sent');
	}
</script>

<form onsubmit={send}>
	<TextArea
		label="Message to the librarian"
		name="message"
		hint="Ctrl Enter sends it, or ⌘ Enter on a Mac."
		placeholder="Which book are you looking for?"
		rows={2}
		required
		bind:value={message}
	>
		{#snippet actions()}
			<Button type="submit" size="small">Send</Button>
		{/snippet}
	</TextArea>
</form>

<style>
	form {
		width: 100%;
		max-width: 22rem;
	}
</style>
