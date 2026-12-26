<script lang="ts">
	import { versions } from '#lib/docs/components.ts';

	let { names }: { names: string[] } = $props();
</script>

<ul>
	{#each names as name (name)}
		<li><a href="https://www.npmjs.com/package/{name}/v/{versions[name]}">{name} <b>{versions[name]}</b></a></li>
	{/each}
</ul>

<style>
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.125rem 1rem;
		margin: 0;
		padding: 0;
		font-family: 'Geist Mono Variable', monospace;
		font-size: 0.75rem;
		line-height: 1.25rem;
		list-style: none;
	}

	li {
		min-width: 0;
	}

	a {
		color: var(--kit-ink-muted);
		overflow-wrap: anywhere;
		text-decoration: none;
	}

	b {
		color: var(--kit-ink);
		font-weight: 500;
	}

	@media (hover: hover) and (pointer: fine) {
		a:hover {
			color: var(--kit-ink);
			text-decoration: underline;
			text-underline-offset: 0.25em;
		}
	}
</style>
