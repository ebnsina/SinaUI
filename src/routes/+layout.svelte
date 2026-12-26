<script lang="ts">
	import '../app.css';
	import font from '@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2?url';
	import favicon from '#lib/assets/favicon.svg';
	import { ToastStack } from '#lib';
	import Footer from '#lib/site/Footer.svelte';
	import Header from '#lib/site/Header.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// Tells the browser tests that the page answers to input.
	$effect(() => {
		document.documentElement.dataset.ready = '';
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="preload" href={font} as="font" type="font/woff2" crossorigin="anonymous" />
</svelte:head>

<a class="skip" href="#content">Skip to content</a>
<Header />
<main id="content" tabindex="-1">{@render children()}</main>
<Footer />
<ToastStack />

<style>
	main {
		outline: none;
	}

	.skip {
		position: fixed;
		top: 0.5rem;
		left: 0.5rem;
		z-index: 10;
		padding: 0.5rem 1rem;
		background: var(--kit-accent);
		color: var(--kit-on-accent);
	}

	.skip:focus-visible {
		outline: var(--kit-ring);
		outline-offset: 2px;
	}

	.skip:not(:focus) {
		clip-path: inset(50%);
	}
</style>
