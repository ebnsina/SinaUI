<script lang="ts">
	import { untrack } from 'svelte';
	import { ArrowDown01Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { components, groups } from '#lib/docs/components.ts';
	import { searchGroups } from '#lib/docs/search.ts';
	import { link } from '#lib/site/link.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const guides = searchGroups[0].items.map(({ value, label }) => ({ href: link(value), label }));

	/** On phones the page list sits behind a button that names the current page. */
	let open = $state(false);
	const here = $derived(
		[...guides, ...components.map((doc) => ({ href: link(`/docs/${doc.slug}`), label: doc.name }))].find(
			(item) => item.href === page.url.pathname
		)?.label ?? 'All pages'
	);

	/** The bar at the edge of the window, level with the open page. It only travels once it has a place. */
	let list: HTMLElement;
	let listHeight = $state(0);
	let bar = $state<number>();
	let moving = $state(false);

	$effect(() => {
		void [page.url.pathname, listHeight];
		const open = list.querySelector<HTMLElement>('a[aria-current]');
		moving = untrack(() => bar) !== undefined;
		bar = open ? open.offsetTop + open.offsetHeight / 2 : undefined;
	});

	/** The page's own sections, listed on the right. */
	let article: HTMLElement;
	let sections = $state<{ id: string; title: string }[]>([]);
	let current = $state<string>();

	function track() {
		const headings = [...article.querySelectorAll('h2[id]')];
		const passed = headings.filter((h2) => h2.getBoundingClientRect().top < innerHeight / 3);
		current = (passed.at(-1) ?? headings[0])?.id;
	}

	afterNavigate(() => {
		open = false;
		sections = [...article.querySelectorAll('h2[id]')].map((h2) => ({
			id: h2.id,
			title: h2.textContent
		}));
		track();
	});
</script>

<svelte:window onscroll={track} />

{#snippet entry(href: string, label: string)}
	<li><a {href} aria-current={page.url.pathname === href ? 'page' : undefined}>{label}</a></li>
{/snippet}

<div class="docs">
	<nav class="pages-nav kit-fade" aria-label="Docs">
		{#if bar !== undefined}<span class={['bar', { moving }]} style:--at="{bar}px"></span>{/if}
		<button class="toggle" type="button" aria-expanded={open} aria-controls="docs-pages" onclick={() => (open = !open)}>
			{here}
			<HugeiconsIcon icon={ArrowDown01Icon} size={18} />
		</button>
		<div class={['pages', { open }]} id="docs-pages">
			<div class="list" bind:this={list} bind:clientHeight={listHeight}>
				<ul>
					{#each guides as guide (guide.href)}{@render entry(guide.href, guide.label)}{/each}
				</ul>
				{#each groups as group (group)}
					<h2>{group}</h2>
					<ul>
						{#each components.filter((doc) => doc.group === group) as doc (doc.slug)}
							{@render entry(link(`/docs/${doc.slug}`), doc.name)}
						{/each}
					</ul>
				{/each}
			</div>
		</div>
	</nav>
	<article bind:this={article}>{@render children()}</article>
	<nav class="here kit-fade" aria-labelledby="on-this-page">
		<h2 id="on-this-page">On this page</h2>
		<ul>
			{#each sections as section (section.id)}
				<li>
					<a href="#{section.id}" aria-current={section.id === current ? 'location' : undefined}>
						{section.title}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
</div>

<style>
	/* As wide as the window, so the list on the left reaches its edge. The content stays in 88rem. */
	.docs {
		--edge: max(1.5rem, (100% - 88rem) / 2);
		display: grid;
		grid-template-columns: calc(var(--edge) + 13rem) minmax(0, 1fr) calc(var(--edge) + 11rem);
		gap: 3.5rem;
		padding-top: 2rem;
	}

	nav {
		position: sticky;
		top: 1rem;
		align-self: start;
		max-height: calc(100dvh - 2rem);
		/* Room for the focus ring, which scrolling would cut off. */
		margin: -4px;
		padding: 4px;
	}

	.pages-nav {
		margin-left: 0;
		padding-left: 0;
	}

	.list {
		width: 13rem;
		margin-left: auto;
	}

	.here {
		width: 11rem;
	}

	/* Shorter than the row beside it, and flush with the window. */
	.bar {
		position: absolute;
		top: -0.625rem;
		left: 0;
		width: 3px;
		height: 1.25rem;
		border-radius: 0 var(--kit-radius-mark) var(--kit-radius-mark) 0;
		background: var(--kit-accent-edge);
		translate: 0 var(--at);
	}

	.bar.moving {
		transition: translate var(--kit-settle) var(--kit-spring);
	}

	@media (prefers-reduced-motion: reduce) {
		.bar.moving {
			transition: none;
		}
	}

	.toggle {
		display: none;
		align-items: center;
		justify-content: space-between;
		box-sizing: border-box;
		width: 100%;
		height: var(--kit-height);
		padding: 0 0.75rem;
		border: 1px solid var(--kit-line);
		border-radius: var(--kit-radius-control);
		background: var(--kit-surface);
		color: var(--kit-ink);
		font: inherit;
		font-size: 0.9375rem;
		font-weight: 500;
		cursor: pointer;
	}

	nav h2 {
		margin: 1.5rem 0 0.25rem;
		padding: 0 0.75rem;
		color: var(--kit-ink-muted);
		font-size: 0.8125rem;
		font-weight: 400;
	}

	ul {
		display: grid;
		gap: 2px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	a {
		display: block;
		padding: 0.3125rem 0.75rem;
		border-radius: var(--kit-radius-small);
		color: inherit;
		font-size: 0.875rem;
		text-decoration: none;
	}

	.here h2 {
		margin-top: 0;
	}

	.here a {
		color: var(--kit-ink-muted);
		font-size: 0.8125rem;
	}

	.here a[aria-current] {
		background: none;
		color: var(--kit-accent-ink);
	}

	a[aria-current] {
		background: var(--kit-accent-fill);
		color: var(--kit-accent-ink);
		font-weight: 500;
	}

	a:focus-visible,
	.toggle:focus-visible {
		outline: var(--kit-ring);
		outline-offset: 2px;
	}

	article {
		display: grid;
		gap: 3rem;
		min-width: 0;
		padding-bottom: 2rem;
	}

	/* The page itself fades at the top and bottom of the window. Neither takes any room. */
	article::before,
	article::after {
		content: '';
		position: sticky;
		z-index: 1;
		height: 2.5rem;
		pointer-events: none;
	}

	article::before {
		top: 0;
		margin-block: -2.5rem -3rem;
		background: linear-gradient(var(--kit-bg), transparent);
	}

	article::after {
		bottom: 0;
		margin-block: -3rem 0;
		background: linear-gradient(transparent, var(--kit-bg));
	}

	:global(html:has(.docs)) {
		scroll-padding-block: 3rem;
	}

	article :global(:is(h1, h2, h3, p)) {
		margin: 0;
	}

	article :global(h1) {
		font-size: clamp(26px, 2.6vw, 32px);
		font-weight: 700;
		line-height: 1.15;
		letter-spacing: -0.026em;
	}

	article :global(h2) {
		font-size: 1.125rem;
		font-weight: 700;
		line-height: 1.2;
		letter-spacing: -0.016em;
	}

	article :global(section) {
		display: grid;
		gap: 1rem;
		min-width: 0;
	}

	article :global(p) {
		max-width: 62ch;
	}

	article :global(.lede) {
		color: var(--kit-ink-muted);
		font-size: 1rem;
	}

	@media (hover: hover) and (pointer: fine) {
		a:hover {
			background: var(--kit-fill);
		}
	}

	@media (max-width: 80rem) {
		.docs {
			grid-template-columns: calc(var(--edge) + 13rem) minmax(0, 1fr);
			padding-right: 1.5rem;
		}

		.here {
			display: none;
		}
	}

	@media (max-width: 56rem) {
		.docs {
			grid-template-columns: minmax(0, 1fr);
			gap: 2.5rem;
			padding: 1rem 1.5rem 0;
		}

		/* The list is behind a button here. */
		.bar {
			display: none;
		}

		nav {
			position: static;
			max-height: none;
		}

		.toggle {
			display: flex;
		}

		.toggle :global(svg) {
			transition: rotate var(--kit-settle) var(--kit-spring);
		}

		.toggle[aria-expanded='true'] :global(svg) {
			rotate: 180deg;
		}

		.pages {
			display: grid;
			grid-template-rows: 0fr;
			visibility: hidden;
			opacity: 0;
			transition:
				grid-template-rows var(--kit-base) var(--kit-ease),
				opacity var(--kit-base) var(--kit-ease),
				visibility var(--kit-base);
		}

		.pages.open {
			grid-template-rows: 1fr;
			visibility: visible;
			opacity: 1;
			transition-duration: var(--kit-slow);
		}

		.list {
			min-height: 0;
			/* Room for focus rings, which the clipping would cut off. */
			width: auto;
			margin-inline: -4px;
			padding-inline: 4px;
			overflow: hidden;
		}

		.list > ul:first-child {
			margin-top: 0.5rem;
		}

		.list > ul:last-child {
			margin-bottom: 4px;
		}
	}

	@media (max-width: 56rem) and (prefers-reduced-motion: reduce) {
		.pages,
		.toggle :global(svg) {
			transition: none;
		}
	}

	@media (pointer: coarse) {
		a {
			padding-block: 0.625rem;
		}
	}
</style>
