import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { build } from 'vite';

/** An empty project, inside this one so it finds the same packages. */
function project(files: Record<string, string> = {}) {
	mkdirSync('test-results', { recursive: true });
	const root = mkdtempSync(resolve('test-results', 'app-'));
	mkdirSync(join(root, 'src/routes'), { recursive: true });
	for (const [name, content] of Object.entries({ 'package.json': '{}', ...files }))
		writeFileSync(join(root, name), content);
	const read = (name: string) => readFileSync(join(root, name), 'utf8');
	const sinaui = (...args: string[]) =>
		execFileSync(process.execPath, [resolve('cli/index.js'), ...args], {
			cwd: root,
			encoding: 'utf8',
			stdio: 'pipe',
			env: { ...process.env, SINAUI_REGISTRY: 'http://localhost:4317' }
		});
	return { root, read, sinaui };
}

test('the command adds a component with every file, the styles and the exact packages', () => {
	const { root, read, sinaui } = project({
		'pnpm-lock.yaml': '',
		'src/routes/+layout.svelte': '<script lang="ts">\n\tlet { children } = $props();\n</script>\n\n{@render children()}\n'
	});
	const said = sinaui('add', 'SplitButton', '--no-install');
	expect(readdirSync(join(root, 'src/lib/ui')).sort()).toEqual([
		'Button.svelte',
		'Menu.svelte',
		'SplitButton.svelte',
		'glide.ts',
		'kit.css',
		'words.ts'
	]);
	expect(read('src/lib/ui/Button.svelte')).toBe(readFileSync('src/lib/ui/Button.svelte', 'utf8'));
	expect(said).toMatch(/pnpm add -E @ui-sdk\/core@[\d.]+\S* @ui-sdk\/svelte@[\d.]+/);
	const layout =
		'<script lang="ts">\n\timport \'@ui-sdk/core/web.css\';\n\timport \'../lib/ui/kit.css\';\n\tlet { children } = $props();\n</script>\n\n{@render children()}\n';
	expect(read('src/routes/+layout.svelte')).toBe(layout);
	// Again: nothing changes, and the styles are not imported twice.
	expect(sinaui('add', 'split-button', '--no-install')).not.toContain('added');
	expect(read('src/routes/+layout.svelte')).toBe(layout);
});

test('only the components that need TanStack install it', () => {
	const { sinaui } = project();
	expect(sinaui('add', 'button', '--no-install')).not.toContain('@tanstack');
	expect(sinaui('add', 'button', 'data-table', '--no-install')).toMatch(
		/npm install -E @ui-sdk\/core@\S+ @ui-sdk\/svelte@\S+ @tanstack\/svelte-table@\d\S+ @tanstack\/svelte-virtual@\d\S+/
	);
});

test('the command keeps files you changed until you ask it to replace them', () => {
	const { root, read, sinaui } = project();
	sinaui('add', 'button', '--no-install');
	// There was no layout, so it made one that still shows the page.
	expect(read('src/routes/+layout.svelte')).toContain('{@render children()}');
	const button = join(root, 'src/lib/ui/Button.svelte');
	writeFileSync(button, 'mine');
	expect(sinaui('add', 'button', '--no-install')).toMatch(/kept .*Button\.svelte/);
	expect(readFileSync(button, 'utf8')).toBe('mine');
	expect(sinaui('add', 'button', '--no-install', '--overwrite')).toMatch(/updated .*Button\.svelte/);
	expect(readFileSync(button, 'utf8')).toContain('kit-button');
});

test('a wrong name changes nothing and says how to see the right ones', () => {
	const { root, sinaui } = project();
	expect(() => sinaui('add', 'button', 'buton')).toThrow(/no component called "buton"[\s\S]*npx sinaui-cli list/);
	expect(readdirSync(join(root, 'src'))).toEqual(['routes']);
});

test('every component the command adds compiles in a new project', async () => {
	test.setTimeout(60_000);
	const { root, sinaui } = project();
	const names = sinaui('list').trim().split('\n');
	sinaui('add', '--all', '--no-install');
	const files = readdirSync(join(root, 'src/lib/ui')).filter((name) => name.endsWith('.svelte'));
	expect(files.length).toBeGreaterThanOrEqual(names.length);
	writeFileSync(
		join(root, 'src/main.ts'),
		`import '@ui-sdk/core/web.css';\nimport './lib/ui/kit.css';\n${files.map((name, i) => `import C${i} from './lib/ui/${name}';`).join('\n')}\nconsole.log(${files.map((_, i) => `C${i}`)});\n`
	);
	await build({
		root,
		configFile: false,
		logLevel: 'error',
		plugins: [svelte({ configFile: false })],
		build: { rollupOptions: { input: join(root, 'src/main.ts') } }
	});
});
