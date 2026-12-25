<script lang="ts">
	import { toast } from '@ui-sdk/svelte/toast';
	import { CodeField } from '#lib';

	let code = $state('');
	let wrong = $state(false);

	function check(entered: string) {
		wrong = entered !== '482913';
		if (!wrong) toast('Signed in');
	}
</script>

<CodeField
	label="Code from your email"
	hint="It’s 482913 here. Try a wrong one too."
	error={wrong ? 'That code isn’t right. Check the email again.' : undefined}
	onfilled={check}
	bind:value={() => code, (next) => ((code = next), (wrong = false))}
/>
