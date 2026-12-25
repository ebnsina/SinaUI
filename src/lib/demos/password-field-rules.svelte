<script lang="ts">
	import { PasswordField } from '#lib';

	let password = $state('');
</script>

<PasswordField
	label="New password"
	fresh
	rules={[
		{ label: 'At least 12 characters', test: (value) => value.length >= 12 },
		{ label: 'A number', test: (value) => /\d/.test(value) },
		{ label: 'A space or symbol', test: (value) => /[^\p{L}\d]/u.test(value) }
	]}
	bind:value={password}
/>
