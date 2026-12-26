<script lang="ts">
	import { brand } from '#lib/brand.ts';
	import { releases } from '#lib/docs/changelog.ts';
	import Head from '#lib/site/Head.svelte';
	import { link } from '#lib/site/link.ts';

	const day = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
</script>

{#snippet words(text: string)}
	{#each text.split('`') as part, i (i)}{#if i % 2}<code>{part}</code>{:else}{part}{/if}{/each}
{/snippet}

<Head title="Changelog" description="What is new, changed and fixed in each version of {brand.name}." />

<section>
	<h1>Changelog</h1>
	<p class="lede">
		What is new in each version. Only a new major version changes how a component you already use works.
	</p>
</section>

{#each releases as { version, date, note, groups } (version)}
	<section>
		<div class="head">
			<h2 id="v{version}">{version}</h2>
			{#if date}<time datetime={date}>{day.format(new Date(date))}</time>{/if}
		</div>
		{#if note}<p>{@render words(note)}</p>{/if}
		{#each groups as { title, items } (title)}
			<h3>{title}</h3>
			<ul>
				{#each items as item (item)}<li>{@render words(item)}</li>{/each}
			</ul>
		{/each}
	</section>
{/each}

<p>
	<a href="{brand.repository}/commits/main">Every change on GitHub</a>
	·
	<a href={link('/docs/changelog.md')} data-sveltekit-reload>Read this page as Markdown</a>
</p>

<style>
	.head {
		display: flex;
		align-items: baseline;
		gap: 0.75rem;
	}

	time {
		color: var(--kit-ink-muted);
		font-size: 0.875rem;
	}

	h3 {
		font-size: 0.9375rem;
		font-weight: 600;
	}

	ul {
		display: grid;
		gap: 0.5rem;
		max-width: 62ch;
		margin: 0;
		padding-left: 1.25rem;
	}

	a {
		color: inherit;
	}
</style>
