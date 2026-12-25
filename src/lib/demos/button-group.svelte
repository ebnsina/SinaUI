<script lang="ts">
	import { toast } from '@ui-sdk/svelte/toast';
	import { ButtonGroup } from '#lib';
</script>

<ButtonGroup
	label="Pattern actions"
	actions={[
		{ label: 'Copy', onclick: () => void toast('Pattern copied') },
		{ label: 'Mirror', onclick: () => void toast('Pattern mirrored') },
		{ label: 'Repeat', onclick: () => void toast('Pattern repeated') },
		{ label: 'Merge', onclick: () => {}, disabled: true }
	]}
/>
