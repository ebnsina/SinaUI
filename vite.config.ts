import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, type Plugin } from 'vite';

/** The folder the site is served from, like "/SinaUI" on GitHub Pages. Empty at the root of a domain. */
const base = (process.env.BASE_PATH ?? '') as '' | `/${string}`;

/** Examples show plain links like "/docs", as people would write them. This makes them work in a folder. */
const demoLinks: Plugin = {
	name: 'demo-links',
	enforce: 'pre',
	transform: (code, id) =>
		base && /\/demos\/[\w-]+\.svelte$/.test(id)
			? code.replace(/((?:href|src)(?:=|: )["'])\//g, `$1${base}/`)
			: undefined
};

export default defineConfig({
	// A build or test run must not reload the page someone has open.
	server: { watch: { ignored: ['**/build/**', '**/test-results/**', '**/data/**'] } },
	plugins: [
		demoLinks,
		sveltekit({
			compilerOptions: {
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({ fallback: '404.html' }),
			paths: { base, relative: false }
		})
	]
});
