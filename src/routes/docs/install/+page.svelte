<script lang="ts">
	import { brand } from '#lib/brand.ts';
	import { helperFile, helpers, tokens } from '#lib/docs/components.ts';
	import { buttonExample, installCommand } from '#lib/docs/markdown.ts';
	import Code from '#lib/site/Code.svelte';
	import Head from '#lib/site/Head.svelte';
	import { link } from '#lib/site/link.ts';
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
	<Code label="install command" code="npx {brand.slug} add button" />
	<p>
		It puts <code>Button.svelte</code> and every file it needs in <code>src/lib/ui</code>. The first
		time, it also adds the stylesheet, imports it in your root layout and installs the two packages
		the components run on.
	</p>
	<Code label="button example" code={buttonExample} />
	<p>SvelteKit 2 and older write <code>$lib</code> instead of <code>#lib</code>.</p>
</section>

<section>
	<h2 id="options">More commands</h2>
	<ul>
		<li><code>npx {brand.slug} list</code> shows every component.</li>
		<li><code>npx {brand.slug} add --all</code> adds them all.</li>
		<li><code>npx {brand.slug} init</code> adds only the stylesheet and the packages.</li>
		<li>
			<code>--overwrite</code> replaces files you already have with the latest version. Without it,
			the ones you changed are kept.
		</li>
		<li><code>--dir src/ui</code> puts the files somewhere else.</li>
	</ul>
	<p>Some examples use icons. For those, add Hugeicons.</p>
	<Code label="icons command" code="npm install @hugeicons/svelte @hugeicons/core-free-icons" />
</section>

<section>
	<h2 id="by-hand">By hand</h2>
	<p>Prefer to copy and paste? First add the packages. They are in beta, so keep their exact version.</p>
	<Code label="packages command" code={installCommand} />
</section>

<section>
	<h2 id="tokens">The stylesheet</h2>
	<p>
		Save this as <code>src/lib/ui/kit.css</code>. Colors, corners and speed for every component are
		set here.
	</p>
	<Code label="kit.css" code={tokens} />
	<p>Then import both stylesheets once, in your global CSS.</p>
	<Code
		label="stylesheet imports"
		code={"@import '@ui-sdk/core/web.css';\n@import './lib/ui/kit.css';"}
	/>
</section>

<section>
	<h2 id="helpers">Shared files</h2>
	<p>Some components share these. Save them in <code>src/lib/ui</code>.</p>
	{#each helpers as { name, text, source } (name)}
		<h3 id={name}>{helperFile(name)}</h3>
		<p>{text}</p>
		<Code label={helperFile(name)} code={source} />
	{/each}
</section>

<section>
	<h2 id="copy">The components</h2>
	<p>
		Every <a href={link('/docs')}>component page</a> ends with its full source. Paste it into
		<code>src/lib/ui</code> and import it.
	</p>
</section>

<style>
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
