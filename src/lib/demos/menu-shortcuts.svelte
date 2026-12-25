<script lang="ts">
	import { toast } from '@ui-sdk/svelte/toast';
	import { Menu } from '#lib';
</script>

<Menu
	label="File"
	items={[
		{ value: 'New pattern', label: 'New pattern', shortcut: 'mod+n' },
		{ value: 'Opened', label: 'Open…', shortcut: 'mod+o' },
		{ value: 'Saved', label: 'Save', shortcut: 'mod+s', separated: true },
		{ value: 'Exported', label: 'Export…', shortcut: 'mod+shift+e' }
	]}
	onaction={(value) => void toast(value)}
/>
