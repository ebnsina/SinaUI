<script lang="ts">
	import { PasswordField } from '#lib';

	let password = $state('ink-and-paper');
</script>

<PasswordField label="Password" bind:value={password} />
