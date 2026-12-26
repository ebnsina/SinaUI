<script lang="ts">
	import { brand } from '#lib/brand.ts';
	import { tokens } from '#lib/docs/components.ts';
	import { buttonExample, builtWith } from '#lib/docs/markdown.ts';
	import Code from '#lib/site/Code.svelte';
	import Command from '#lib/site/Command.svelte';
	import Head from '#lib/site/Head.svelte';
	import { link } from '#lib/site/link.ts';
	import Packages from '#lib/site/Packages.svelte';

	const command = brand.command.replace('npx ', '');
</script>

<Head
	title="Install"
	description="Add accessible components to a Svelte 5 project with one command, or copy them by hand."
/>

<section>
	<h1>Install</h1>
	<p class="lede">One command copies a component into your project. The code is yours from then on.</p>
</section>

<section>
	<h2 id="command">Add a component</h2>
	<p>Run this in your project. You need Svelte 5.33 or newer.</p>
	<Command label="install command" kind="run" text="{command} add button" />
	<p>
		It puts <code>Button.svelte</code> and every file it needs in <code>src/lib/ui</code>. The first
		time, it also adds the stylesheet, imports it in your root layout and installs the packages
		it runs on.
	</p>
	<Code label="button example" code={buttonExample} />
	<p>SvelteKit 2 and older write <code>$lib</code> instead of <code>#lib</code>.</p>
</section>

<section>
	<h2 id="options">More commands</h2>
	<ul>
		<li><code>{brand.command} list</code> shows every component.</li>
		<li><code>{brand.command} add --all</code> adds them all.</li>
		<li><code>{brand.command} init</code> adds only the stylesheet and the packages.</li>
		<li>
			<code>--overwrite</code> replaces files you already have with the latest version. Without it,
			the ones you changed are kept.
		</li>
		<li><code>--dir src/ui</code> puts the files somewhere else.</li>
	</ul>
	<p>Some examples use icons. For those, add Hugeicons.</p>
	<Command label="icons command" kind="add" text="@hugeicons/svelte @hugeicons/core-free-icons" />
</section>

<section>
	<h2 id="by-hand">By hand</h2>
	<p>
		Every <a href={link('/docs')}>component page</a> has a By hand tab with the packages, all the files and
		where they go.
	</p>
</section>

<section>
	<h2 id="built-with">Built with</h2>
	<p>These are the exact versions everything here is tested with.</p>
	<dl>
		{#each builtWith as [name, use] (name)}
			<div>
				<dt><Packages names={[name]} /></dt>
				<dd>{use}</dd>
			</div>
		{/each}
	</dl>
</section>

<section>
	<h2 id="tokens">The stylesheet</h2>
	<p>Colors, corners and speed for every component are set here.</p>
	<Code label="kit.css" file="src/lib/ui/kit.css" lang="css" code={tokens} />
</section>

<style>
	dl {
		margin: 0;
	}

	dl div {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		align-items: baseline;
		gap: 0.25rem 2rem;
		padding: 0.75rem 0;
		border-top: 1px solid var(--kit-line);
	}

	dd {
		margin: 0;
		color: var(--kit-ink-muted);
	}

	@media (max-width: 40rem) {
		dl div {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	ul {
		display: grid;
		gap: 0.375rem;
		margin: 0;
		padding-left: 1.25rem;
	}

	a {
		color: inherit;
	}
</style>
