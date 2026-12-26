<script lang="ts">
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { GithubIcon } from '@hugeicons/core-free-icons';
	import { page } from '$app/state';
	import { brand } from '../brand';
	import { link } from './link';
	import ThemeMenu from './ThemeMenu.svelte';

	const links = [
		{ href: link('/docs'), label: 'Components' },
		{ href: link('/docs/install'), label: 'Install' },
		{ href: link('/docs/ai'), label: 'Use with AI' }
	];
</script>

<header>
	<a class="brand" href={link('/')}>{brand.name}</a>
	<nav aria-label="Main">
		{#each links as { href, label } (href)}
			<a {href} aria-current={page.url.pathname === href ? 'page' : undefined}>
				{label}
			</a>
		{/each}
	</nav>
	<div class="tools">
		<a class="github" href={brand.repository} aria-label="GitHub">
			<HugeiconsIcon icon={GithubIcon} size={18} />
		</a>
		<ThemeMenu />
	</div>
</header>

<style>
	header {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: 0 1rem;
		max-width: 88rem;
		margin: 0 auto;
		padding: 1rem 1.5rem;
	}

	a {
		color: inherit;
		text-decoration: none;
	}

	a:focus-visible {
		outline: var(--kit-ring);
		outline-offset: 2px;
	}

	.brand {
		padding-block: 0.25rem;
		justify-self: start;
		font-size: 1.1875rem;
		font-weight: 700;
		letter-spacing: -0.022em;
	}

	nav {
		display: flex;
		gap: 2rem;
		font-size: 0.875rem;
	}

	nav a {
		padding-block: 0.625rem;
		color: var(--kit-ink-muted);
	}

	nav a[aria-current] {
		color: var(--kit-accent-ink);
	}

	.tools {
		display: flex;
		align-items: center;
		justify-self: end;
	}

	.github {
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: var(--kit-radius-control);
	}

	@media (hover: hover) and (pointer: fine) {
		nav a:hover {
			color: var(--kit-ink);
		}

		.github:hover {
			background: color-mix(in srgb, var(--kit-ink) 5%, transparent);
		}
	}

	@media (max-width: 48rem) {
		header {
			grid-template-columns: 1fr auto;
		}

		nav {
			grid-row: 2;
			grid-column: 1 / -1;
		}
	}
</style>
