<script lang="ts">
	import { page } from '$app/state';
	import { brand } from '../brand';
	import { groups } from '../docs/components';
	import { searchGroups } from '../docs/search';
	import { link } from './link';

	// The groups, not every component: that list only grows, and the docs already have it.
	const columns = [
		searchGroups[0],
		{
			label: 'Components',
			items: groups.map((group) => ({ value: `/docs#${group}`, label: group }))
		},
		{
			label: 'For coding agents',
			items: [
				{ value: '/llms.txt', label: 'llms.txt' },
				{ value: '/llms-full.txt', label: 'All docs in one file' },
				{ value: '/skill.md', label: 'Agent skill' }
			]
		}
	];
</script>

<footer class={{ plain: page.route.id === '/' }}>
	<div class="inner">
		<div class="about">
			<a class="name" href={link('/')}>{brand.name}</a>
			<p class="tagline">{brand.tagline}.</p>
		</div>
		<nav aria-label="Footer">
			{#each columns as column (column.label)}
				<div>
					<h2>{column.label}</h2>
					<ul>
						{#each column.items as item (item.value)}
							<li>
								<!-- Text files are not app pages, so the browser has to load them itself. -->
								<a
									href={link(item.value)}
									data-sveltekit-reload={/\.\w+$/.test(item.value) ? true : undefined}
								>
									{item.label}
								</a>
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</nav>
	</div>
	<p class="credit">
		Designed and built by <a href={brand.author.url}>{brand.author.name}</a>, in the open on
		<a href={brand.repository}>GitHub</a>.
	</p>
</footer>

<style>
	footer {
		margin-top: clamp(4rem, 9vw, 7.5rem);
		padding: 4rem 0;
		background: color-mix(in srgb, var(--kit-fill) 45%, var(--kit-bg));
		font-size: 0.875rem;
	}

	/* The landing page ends on a tinted section, so here the footer is the plain one. */
	.plain {
		margin-top: 0;
		background: none;
	}

	.inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 2.4fr);
		gap: 3rem 5rem;
	}

	.inner {
		max-width: 72rem;
		margin: 0 auto;
		padding: 0 1.5rem;
	}

	.name {
		font-size: 1.1875rem;
		font-weight: 700;
		letter-spacing: -0.022em;
		line-height: 1.2;
	}

	.tagline {
		margin: 0.75rem 0 0;
		color: var(--kit-ink-muted);
	}

	nav {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 2.5rem 2rem;
	}

	h2 {
		margin: 0 0 0.75rem;
		font-size: 0.8125rem;
		font-weight: 600;
		line-height: 1.4;
	}

	ul {
		display: grid;
		gap: 0.5rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		margin: 0;
	}

	a {
		color: var(--kit-ink);
		text-decoration: none;
	}

	li a {
		color: var(--kit-ink-muted);
	}

	.credit {
		margin: 4rem 0 0;
		padding: 0 1.5rem;
		color: var(--kit-ink-muted);
		text-align: center;
		text-wrap: balance;
	}

	.credit a {
		color: inherit;
		font-weight: 500;
		text-decoration: underline;
		text-underline-offset: 0.25em;
		white-space: nowrap;
	}

	a:focus-visible {
		outline: var(--kit-ring);
		outline-offset: 2px;
	}

	@media (hover: hover) and (pointer: fine) {
		li a:hover,
		.credit a:hover {
			color: var(--kit-ink);
		}
	}

	@media (pointer: coarse) {
		ul {
			gap: 0;
		}

		li a {
			display: block;
			padding-block: 0.625rem;
		}
	}

	@media (max-width: 60rem) {
		.inner {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (max-width: 40rem) {
		nav {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
