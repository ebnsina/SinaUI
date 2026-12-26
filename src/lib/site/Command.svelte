<script lang="ts">
	import { SegmentedControl } from '#lib';
	import Code from './Code.svelte';
	import { manager, managers } from './manager.svelte.ts';

	type Props = {
		label: string;
		/** Run a package once, or add packages to the project. */
		kind: 'run' | 'add';
		/** What follows npx or npm install. */
		text: string;
	};
	let { label, kind, text }: Props = $props();

	$effect(() => manager.restore());
</script>

<Code {label} lang="shell" code="{managers[manager.name][kind]} {text}">
	{#snippet head()}
		<SegmentedControl
			label="Package manager"
			options={Object.keys(managers).map((name) => ({ value: name, label: name }))}
			bind:value={() => manager.name, (name) => name && manager.pick(name)}
		/>
	{/snippet}
</Code>
