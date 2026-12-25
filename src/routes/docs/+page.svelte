<script lang="ts">
	import { components, groups } from '#lib/docs/components.ts';
	import Head from '#lib/site/Head.svelte';
	import { link } from '#lib/site/link.ts';
	import Demo from './Demo.svelte';
</script>

<Head
	title="Components"
	description="Try all {components.length} Svelte components live, with a mouse or only a keyboard."
/>

<section>
	<h1>Components</h1>
	<p class="lede">Everything here is live. Try each one with a mouse, then with only a keyboard.</p>
</section>

{#each groups as group (group)}
	<section aria-labelledby={group}>
		<h2 id={group}>{group}</h2>
		<ul>
			{#each components.filter((doc) => doc.group === group) as doc (doc.slug)}
				<li>
					<div class="about">
						<h3><a href={link(`/docs/${doc.slug}`)}>{doc.name}</a></h3>
						<p>{doc.summary}</p>
					</div>
					<Demo slug={doc.slug} />
				</li>
			{/each}
		</ul>
	</section>
{/each}

<style>
	ul {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr);
		gap: 1rem 3rem;
		padding: 2rem 0;
		border-top: 1px solid var(--kit-line);
	}

	h3 {
		font-size: 1rem;
		font-weight: 600;
	}

	.about p {
		margin-top: 0.25rem;
		color: var(--kit-ink-muted);
		font-size: 0.875rem;
	}

	a {
		color: inherit;
		text-underline-offset: 0.25em;
		text-decoration-color: var(--kit-control);
	}

	@media (pointer: coarse) {
		h3 a {
			display: block;
			padding-block: 0.625rem;
		}
	}

	@media (max-width: 48rem) {
		li {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
