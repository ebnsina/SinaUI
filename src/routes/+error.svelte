<script lang="ts">
	import { page } from '$app/state';
	import Head from '#lib/site/Head.svelte';
	import { link } from '#lib/site/link.ts';

	const missing = $derived(page.status === 404);
</script>

<Head
	title={missing ? 'Page not found' : 'Something went wrong'}
	description="This page didn’t load."
/>

<div class="page">
	<h1>{missing ? 'This page doesn’t exist' : 'Something went wrong'}</h1>
	<p>
		{missing
			? 'The link may be old, or the address may have a typo.'
			: 'This page didn’t load. Try again in a moment.'}
	</p>
	<a class="kit-button solid" href={link('/')}>Go to the home page</a>
</div>

<style>
	.page {
		display: grid;
		align-content: center;
		justify-items: start;
		gap: 1rem;
		max-width: 40rem;
		min-height: 60dvh;
		margin: 0 auto;
		padding: 1.5rem;
		box-sizing: border-box;
	}

	h1 {
		margin: 0;
		font-size: clamp(28px, 3.4vw, 40px);
		line-height: 1;
		letter-spacing: -0.032em;
	}

	p {
		margin: 0;
		color: var(--kit-ink-muted);
	}

	a {
		text-decoration: none;
	}
</style>
