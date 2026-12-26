<script lang="ts">
	import { brand } from '#lib/brand.ts';
	import { filesOf, packagesOf, versions, type ComponentDoc } from '#lib/docs/components.ts';
	import { styleImports } from '#lib/docs/markdown.ts';
	import { Tabs } from '#lib';
	import Code from './Code.svelte';
	import Command from './Command.svelte';
	import Packages from './Packages.svelte';

	let { doc }: { doc: ComponentDoc } = $props();

	const files = $derived(filesOf(doc));
	const names = $derived(packagesOf(doc));
	const language = (file: string) => file.split('.').at(-1) as 'svelte' | 'ts' | 'css';
</script>

<Tabs
	label="How to install"
	tabs={[
		{ value: 'command', label: 'Command' },
		{ value: 'hand', label: 'By hand' }
	]}
>
	{#snippet panel({ value })}
		{#if value === 'command'}
			<div class="way">
				<Command label="install command" kind="run" text="{brand.command.replace('npx ', '')} add {doc.slug}" />
				<p>It copies every file into <code>src/lib/ui</code> and installs what they run on:</p>
				<Packages {names} />
			</div>
		{:else}
			<ol>
				<li>
					<h3>Install the packages</h3>
					<Command label="packages command" kind="add" text={names.map((name) => `${name}@${versions[name]}`).join(' ')} />
				</li>
				<li>
					<h3>Copy the files</h3>
					<Tabs label="Files" tabs={files.map(({ name }) => ({ value: name, label: name }))}>
						{#snippet panel({ value })}
							<Code
								label={value}
								file="src/lib/ui/{value}"
								lang={language(value)}
								code={files.find(({ name }) => name === value)!.content}
							/>
						{/snippet}
					</Tabs>
				</li>
				<li>
					<h3>Import the styles once</h3>
					<Code label="style imports" file="src/routes/+layout.svelte" code={styleImports} />
				</li>
			</ol>
		{/if}
	{/snippet}
</Tabs>

<style>
	.way {
		display: grid;
		gap: 0.75rem;
		min-width: 0;
	}

	p {
		margin: 0.25rem 0 0;
		color: var(--kit-ink-muted);
	}

	ol {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
		counter-reset: step;
	}

	li {
		position: relative;
		display: grid;
		gap: 0.75rem;
		min-width: 0;
		padding: 0 0 2rem 2.75rem;
		counter-increment: step;
	}

	li:last-child {
		padding-bottom: 0;
	}

	li::before {
		content: counter(step);
		position: absolute;
		top: 0;
		left: 0;
		display: grid;
		place-items: center;
		box-sizing: border-box;
		width: 1.75rem;
		height: 1.75rem;
		border: 1px solid var(--kit-line);
		border-radius: var(--kit-radius-small);
		font-size: 0.8125rem;
		font-weight: 500;
	}

	/* From one number to the next, with the same space on both ends. */
	li:not(:last-child)::after {
		content: '';
		position: absolute;
		top: 2.25rem;
		bottom: 0.5rem;
		left: calc(0.875rem - 0.5px);
		width: 1px;
		background: var(--kit-line);
	}

	h3 {
		margin: 0;
		font-size: 0.9375rem;
		font-weight: 600;
		line-height: 1.75rem;
	}

	@media (max-width: 40rem) {
		li {
			padding-left: 0;
		}

		li::before {
			position: static;
			grid-area: 1 / 1;
		}

		li:not(:last-child)::after {
			display: none;
		}

		h3 {
			grid-area: 1 / 1;
			padding-left: 2.5rem;
		}
	}
</style>
