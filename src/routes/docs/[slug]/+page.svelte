<script lang="ts">
	import { brand } from '#lib/brand.ts';
	import { components, exampleOf, helperFile, needs, sourceOf } from '#lib/docs/components.ts';
	import Code from '#lib/site/Code.svelte';
	import Head from '#lib/site/Head.svelte';
	import { link } from '#lib/site/link.ts';
	import Demo from '../Demo.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const doc = $derived(data.doc);

	/** Where to find another file this component imports. */
	function sourcePage(name: string) {
		const other = components.find(({ file }) => name === `${file}.svelte`);
		return link(other ? `/docs/${other.slug}#source` : `/docs/install#${name}`);
	}
</script>

{#snippet rows(title: string, list: [string, string][], code: boolean)}
	<section>
		<h2 id={title.toLowerCase()}>{title}</h2>
		<dl>
			{#each list as [name, meaning] (name)}
				<div>
					<dt>{#if code}<code>{name}</code>{:else}{name}{/if}</dt>
					<dd>{meaning}</dd>
				</div>
			{/each}
		</dl>
	</section>
{/snippet}

<Head title="{doc.name} for Svelte" description="{doc.summary} {doc.motion}" />

<section>
	<h1>{doc.name}</h1>
	<p class="lede">{doc.summary}</p>
</section>

{#key doc.slug}
	<section aria-label="Live example">
		<div class="stage"><Demo slug={doc.slug} /></div>
		<p class="motion">{doc.motion}</p>
	</section>

	<section>
		<h2 id="install">Install</h2>
		<Code label="install command" code="npx {brand.slug} add {doc.slug}" />
	</section>

	<section>
		<h2 id="example">Example</h2>
		<Code label="example" code={exampleOf(doc.slug)} />
	</section>

	{#each doc.examples ?? [] as example (example.demo)}
		<section>
			<h2 id={example.demo}>{example.title}</h2>
			<p class="motion">{example.text}</p>
			<div class="stage short"><Demo slug={example.demo} /></div>
			<Code label="{example.title} example" code={exampleOf(example.demo)} />
		</section>
	{/each}
{/key}

{@render rows('Props', doc.props, true)}
{#if doc.keys.length}{@render rows('Keyboard', doc.keys, false)}{/if}

{#if doc.pattern}
	<p>
		Follows the <a href={doc.pattern}>WAI-ARIA pattern</a> for this kind of control.
	</p>
{/if}

<section>
	<h2 id="source">Source</h2>
	<p>
		To add it by hand, save it as <code>src/lib/ui/{doc.file}.svelte</code>.
		{#if needs(doc).length}
			It also needs
			{#each needs(doc) as name, i (name)}
				{i ? ', ' : ''}<a href={sourcePage(name)}>{helperFile(name)}</a>{/each}.
		{/if}
	</p>
	{#key doc.slug}<Code label="component source" code={sourceOf(doc)} />{/key}
	<p><a href={link(`/docs/${doc.slug}.md`)} data-sveltekit-reload>Read this page as Markdown</a></p>
</section>

<style>
	.stage {
		display: grid;
		place-items: center;
		box-sizing: border-box;
		min-height: 16rem;
		padding: 2.5rem 1.5rem;
		border: 1px solid var(--kit-line);
		border-radius: var(--kit-radius-panel);
	}

	.short {
		min-height: 9rem;
	}

	.stage :global(.demo) {
		align-items: center;
		justify-content: center;
	}

	.motion {
		color: var(--kit-ink-muted);
	}

	dl {
		margin: 0;
	}

	dl div {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
		gap: 0.25rem 2rem;
		padding: 0.75rem 0;
		border-top: 1px solid var(--kit-line);
	}

	dt {
		font-weight: 500;
	}

	dt code {
		font-size: 0.875rem;
	}

	dd {
		margin: 0;
		color: var(--kit-ink-muted);
	}

	a {
		color: inherit;
	}

	@media (max-width: 40rem) {
		dl div {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
