<script lang="ts">
	import { helperFile, helpers, tokens } from '#lib/docs/components.ts';
	import Code from '#lib/site/Code.svelte';
	import Head from '#lib/site/Head.svelte';
	import { link } from '#lib/site/link.ts';
</script>

<Head
	title="Install"
	description="Add the components to a Svelte 5 project: two packages, one stylesheet, then copy the source you need."
/>

<section>
	<h1>Install</h1>
	<p class="lede">You copy the source into your project and own it from then on.</p>
</section>

<section>
	<h2 id="behavior">1. Add the behavior layer</h2>
	<p>You need Svelte 5.33 or newer. The layer is in beta, so keep its exact version.</p>
	<Code
		label="install command"
		code="npm install @ui-sdk/svelte@0.1.0-beta.26 @ui-sdk/core@0.1.0-beta.26"
	/>
</section>

<section>
	<h2 id="tokens">2. Add the tokens</h2>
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
	<h2 id="helpers">3. Add the helpers</h2>
	<p>Some components share these. Save them in <code>src/lib/ui</code>.</p>
	{#each helpers as { name, text, source } (name)}
		<h3 id={name}>{helperFile(name)}</h3>
		<p>{text}</p>
		<Code label={helperFile(name)} code={source} />
	{/each}
</section>

<section>
	<h2 id="copy">4. Copy a component</h2>
	<p>
		Every <a href={link('/docs')}>component page</a> ends with its full source. Paste it into
		<code>src/lib/ui</code> and import it.
	</p>
</section>

<style>
	a {
		color: inherit;
	}
</style>
