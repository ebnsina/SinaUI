<script lang="ts">
	import { ComputerIcon, Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { toast } from '@ui-sdk/svelte/toast';
	import { Menu } from '#lib';

	let theme = $state('system');
	const act = (value: string) => {
		if (value === 'out') toast('Logged out');
		else theme = value;
	};
</script>

{#snippet system()}<HugeiconsIcon icon={ComputerIcon} size={18} />{/snippet}
{#snippet light()}<HugeiconsIcon icon={Sun03Icon} size={18} />{/snippet}
{#snippet dark()}<HugeiconsIcon icon={Moon02Icon} size={18} />{/snippet}

<Menu
	label="Maryam Ali"
	items={[
		{
			value: 'theme',
			label: 'Theme',
			chosen: theme,
			choices: [
				{ value: 'system', label: 'System', icon: system },
				{ value: 'light', label: 'Light', icon: light },
				{ value: 'dark', label: 'Dark', icon: dark }
			]
		},
		{ value: 'out', label: 'Log out', separated: true }
	]}
	onaction={act}
/>
