<script lang="ts">
	import { PasswordField } from '#lib';

	let password = $state('madder-and-indigo');
</script>

<PasswordField label="Password" bind:value={password} />
