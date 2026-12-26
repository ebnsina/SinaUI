<script lang="ts">
	import { Accordion } from '#lib';
	import { brand } from '#lib/brand.ts';
	import { components, groups } from '#lib/docs/components.ts';
	import Command from '#lib/site/Command.svelte';
	import Head from '#lib/site/Head.svelte';
	import HeroSearch from '#lib/site/HeroSearch.svelte';
	import { link } from '#lib/site/link.ts';
	import Loans from '#lib/site/Loans.svelte';
	import Reasons from '#lib/site/Reasons.svelte';
	import Wall from '#lib/site/Wall.svelte';

	const questions = [
		{
			value: 'versions',
			title: 'Which Svelte version do I need?',
			text: 'Svelte 5.33 or newer. The components use runes, snippets and attachments.'
		},
		{
			value: 'accessible',
			title: 'Does it work with a keyboard and a screen reader?',
			text: 'Yes. Roles, names and focus follow the W3C’s ARIA patterns, and tests cover each component.'
		},
		{
			value: 'library',
			title: 'Does it need an animation library?',
			text: 'No. Movement is almost all plain CSS. For people who turn motion off, it goes away and short fades stay.'
		},
		{
			value: 'agents',
			title: 'Can my coding agent use it?',
			text: 'Yes. Every component page has a Markdown version, and one skill teaches the whole set.'
		},
		{
			value: 'ready',
			title: 'Is it ready for production?',
			text: 'It is an early version, and the behavior layer underneath is still in beta. Pin its exact version.'
		}
	];
</script>

<Head
	description="{components.length} smooth, accessible Svelte 5 components. Copy one into your project and own the code."
/>

<section class="hero">
	<h1>Svelte components that <span>feel finished</span></h1>
	<p class="lede">
		Smooth, accessible and yours to keep. Copy one into your project and own the code: no package to
		update, nothing hidden.
	</p>
	<HeroSearch />
	<Wall />
</section>

<section aria-labelledby="together">
	<h2 id="together">Made to work together</h2>
	<p class="lede">A library’s loans desk, built only from these components. Open a book and change it.</p>
	<div class="desk"><Loans /></div>
</section>

<section aria-labelledby="why">
	<h2 id="why">See for yourself</h2>
	<p class="lede">Four things that are easier to feel than to read about.</p>
	<Reasons />
</section>

<section aria-labelledby="all">
	<h2 id="all">All {components.length} components</h2>
	<div class="index">
		{#each groups as group (group)}
			<h3 id="all-{group}">{group}</h3>
			<ul aria-labelledby="all-{group}">
				{#each components.filter((doc) => doc.group === group) as doc (doc.slug)}
					<li><a href={link(`/docs/${doc.slug}`)}>{doc.name}</a></li>
				{/each}
			</ul>
		{/each}
	</div>
</section>

<section class="faq" aria-labelledby="faq">
	<h2 id="faq">Questions people ask</h2>
	<Accordion items={questions}>
		{#snippet panel(item)}{item.text}{/snippet}
	</Accordion>
</section>

<section class="closing" aria-labelledby="closing">
	<h2 id="closing">Start with <span>one component</span></h2>
	<p class="lede">One command adds it to your project, with everything it needs.</p>
	<div class="command">
		<Command label="install command" kind="run" text="{brand.command.replace('npx ', '')} add button" />
	</div>
	<div class="actions">
		<a class="kit-button solid" href={link('/docs')}>Browse components</a>
		<a class="kit-button" href={link('/docs/install')}>Install</a>
	</div>
</section>

<style>
	/* Edge to edge, with the content held in a centered column. */
	section {
		padding: clamp(3.5rem, 6vw, 5.5rem) max(1.5rem, (100% - 72rem) / 2);
	}

	/* Every other section is tinted, so each one reads as its own. */
	section:nth-of-type(even) {
		background: color-mix(in srgb, var(--kit-fill) 45%, var(--kit-bg));
	}

	h1,
	h2,
	h3,
	p {
		margin: 0;
	}

	h1 {
		max-width: 14ch;
		font-size: clamp(34px, 5vw, 60px);
		font-weight: 700;
		line-height: 1.02;
		letter-spacing: -0.038em;
		text-wrap: balance;
	}

	h1 span,
	.closing h2 span {
		font-weight: 400;
	}

	h2 {
		font-size: clamp(22px, 2.4vw, 28px);
		font-weight: 700;
		line-height: 1.1;
		letter-spacing: -0.026em;
		text-align: center;
		text-wrap: balance;
	}

	.lede {
		max-width: 54ch;
		color: var(--kit-ink-muted);
		font-size: 1rem;
	}

	h2 + .lede {
		margin: 0.75rem auto 0;
		text-align: center;
		text-wrap: balance;
	}

	.hero,
	.closing {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: center;
		gap: 1.5rem;
		text-align: center;
	}

	.hero {
		padding-top: clamp(2.5rem, 5vw, 4rem);
	}

	.hero > :global(.wall) {
		margin-top: clamp(1rem, 3vw, 2.5rem);
	}

	.desk {
		margin-top: 2.5rem;
	}

	.index {
		display: grid;
		grid-template-columns: 8rem minmax(0, 1fr);
		gap: 2rem 3rem;
		margin-top: 2.5rem;
	}

	.index h3 {
		color: var(--kit-ink-muted);
		font-size: 0.9375rem;
		font-weight: 400;
		line-height: 1.75rem;
	}

	.index ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.375rem 1.75rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.index a {
		color: inherit;
		font-size: 1.125rem;
		font-weight: 500;
		letter-spacing: -0.014em;
		line-height: 1.75rem;
		text-decoration: underline transparent;
		text-underline-offset: 0.25em;
	}

	.index a:focus-visible {
		outline: var(--kit-ring);
		outline-offset: 2px;
	}

	@media (hover: hover) and (pointer: fine) {
		.index a:hover {
			text-decoration-color: currentColor;
		}
	}

	@media (pointer: coarse) {
		.index ul {
			gap: 0 1.5rem;
		}

		.index a {
			display: block;
			padding-block: 0.5rem;
		}
	}

	.faq :global(.kit-accordion) {
		max-width: 46rem;
		margin: 2rem auto 0;
	}

	/* Ends the page the way the hero starts it. */
	.closing {
		gap: 1.25rem;
	}

	.closing h2 {
		font-size: clamp(28px, 3.4vw, 40px);
		line-height: 1.02;
		letter-spacing: -0.032em;
	}

	.closing .lede {
		margin: 0;
		text-wrap: balance;
	}

	.command {
		width: 100%;
		max-width: 28rem;
		text-align: start;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.75rem;
	}

	@media (max-width: 48rem) {
		.index {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.5rem;
		}

		.index ul + h3 {
			margin-top: 1rem;
		}
	}
</style>
