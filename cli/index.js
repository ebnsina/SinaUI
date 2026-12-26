#!/usr/bin/env node
// Copies Sina UI components into your project, with every file they need.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parseArgs } from 'node:util';

const SITE = 'https://ebnsina.github.io/SinaUI';
// Points at a local copy of the site while working on Sina UI itself.
const REGISTRY = process.env.SINAUI_REGISTRY || SITE;

const HELP = `Sina UI

  npx sinaui-cli add <name...>   Add components, like: add button dialog
  npx sinaui-cli add --all       Add everything
  npx sinaui-cli list            Show what can be added
  npx sinaui-cli init            Add only the stylesheet and the packages

Options
  --overwrite      Replace files you already have. Without it, yours are kept
  --dir <path>     Where files go (src/lib/ui by default)
  --no-install     Show the packages to install instead of installing them

See every component at ${SITE}/`;

const slash = (path) => path.replaceAll('\\', '/');
/** "SplitButton" and "split-button" are the same component. */
const slug = (name) => name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();

async function get(name) {
	let response;
	try {
		response = await fetch(`${REGISTRY}/r/${encodeURIComponent(name)}.json`);
	} catch {
		throw new Error(`Couldn't reach ${new URL(REGISTRY).host}. Check your connection and try again.`);
	}
	if (response.status === 404)
		throw new Error(`There is no component called "${name}". To see them all: npx sinaui-cli list`);
	if (!response.ok) throw new Error(`The Sina UI site has a problem (${response.status}). Try again in a minute.`);
	return response.json();
}

/** The command that installs exact versions, from the project's lockfile. */
function installer() {
	const found = [
		['pnpm-lock.yaml', ['pnpm', 'add', '-E']],
		['yarn.lock', ['yarn', 'add', '-E']],
		['bun.lock', ['bun', 'add', '-E']],
		['bun.lockb', ['bun', 'add', '-E']]
	].find(([lockfile]) => existsSync(lockfile));
	return found?.[1] ?? ['npm', 'install', '-E'];
}

function install(needed, skip) {
	const { dependencies, devDependencies } = JSON.parse(readFileSync('package.json', 'utf8'));
	const have = { ...dependencies, ...devDependencies };
	for (const [name, version] of Object.entries(needed))
		if (have[name] && have[name] !== version)
			console.log(`  note    You have ${name} ${have[name]}. These components are tested with ${version}.`);

	const missing = Object.entries(needed).filter(([name]) => !have[name]);
	if (!missing.length) return;
	const [program, ...rest] = [...installer(), ...missing.map(([name, version]) => `${name}@${version}`)];
	const command = [program, ...rest].join(' ');
	if (skip) return console.log(`\nInstall what they need:\n  ${command}`);
	console.log(`\n${command}`);
	const { status } = spawnSync(program, rest, { stdio: 'inherit', shell: process.platform === 'win32' });
	if (status !== 0) throw new Error(`The files are in, but installing failed. Run it yourself:\n  ${command}`);
}

/** Imports the stylesheets in the root layout, unless some file already does. */
function addStyles(dir) {
	const kit = slash(join(dir, 'kit.css'));
	const imported = readdirSync('src', { recursive: true })
		.map((file) => slash(join('src', file)))
		.some((file) => /\.(css|svelte|js|ts)$/.test(file) && !file.startsWith(`${slash(join(dir))}/`) &&
			readFileSync(file, 'utf8').includes('kit.css'));
	if (imported) return;

	const layout = 'src/routes/+layout.svelte';
	const lines = (from) => {
		const path = slash(relative(from, kit));
		return ["import '@ui-sdk/core/web.css';", `import '${path.startsWith('.') ? path : `./${path}`}';`];
	};
	if (!existsSync('src/routes'))
		return console.log(`\nImport the styles once, in a file directly in src:\n  ${lines('src').join('\n  ')}`);

	const imports = lines('src/routes').map((line) => `\t${line}\n`).join('');
	const old = existsSync(layout) ? readFileSync(layout, 'utf8') : '';
	const script = old.match(/<script(?![^>]*\ssrc=)[^>]*>\r?\n?/)?.[0];
	writeFileSync(
		layout,
		!old
			? `<script>\n${imports}\n\tlet { children } = $props();\n</script>\n\n{@render children()}\n`
			: script
				? old.replace(script, () => `${script.trimEnd()}\n${imports}`)
				: `<script>\n${imports}</script>\n\n${old}`
	);
	console.log(`  added   the styles to ${layout}`);
}

async function main() {
	const { values: options, positionals } = parseArgs({
		allowPositionals: true,
		options: {
			all: { type: 'boolean' },
			overwrite: { type: 'boolean' },
			dir: { type: 'string', default: 'src/lib/ui' },
			'no-install': { type: 'boolean' },
			help: { type: 'boolean', short: 'h' }
		}
	});
	const [command, ...names] = positionals;
	if (!command || options.help) return console.log(HELP);
	if (command === 'list') return console.log((await get('index')).items.join('\n'));
	if (command !== 'add' && command !== 'init') throw new Error(`There is no "${command}" command.\n\n${HELP}`);
	if (command === 'add' && !names.length && !options.all)
		throw new Error('Name at least one component, like: npx sinaui-cli add button');
	if (!existsSync('package.json') || !existsSync('src'))
		throw new Error("Run this in your Svelte project's folder, the one with package.json and src.");

	const wanted = command === 'init' ? [] : options.all ? (await get('index')).items : names.map(slug);
	// Everything is fetched first, so a wrong name leaves the project as it was.
	const items = await Promise.all(['kit', ...wanted].map(get));
	const files = new Map(items.flatMap((item) => item.files.map((file) => [file.name, file.content])));

	mkdirSync(options.dir, { recursive: true });
	for (const [name, content] of files) {
		if (!/^\w+\.(svelte|ts|css)$/.test(name)) throw new Error(`The site sent a file with a wrong name: ${name}`);
		const path = join(options.dir, name);
		const mine = existsSync(path) ? readFileSync(path, 'utf8') : undefined;
		if (mine === content) continue;
		if (mine !== undefined && !options.overwrite) {
			console.log(`  kept    ${path} (yours is different; --overwrite replaces it)`);
			continue;
		}
		writeFileSync(path, content);
		console.log(`  ${(mine === undefined ? 'added' : 'updated').padEnd(8)}${path}`);
	}
	addStyles(options.dir);
	install(Object.assign({}, ...items.map((item) => item.dependencies)), options['no-install']);

	console.log('\nDone.');
	if (wanted.length && !options.all)
		console.log(`How to use ${wanted.length > 1 ? 'them' : 'it'}:\n${wanted.map((name) => `  ${SITE}/docs/${name}`).join('\n')}`);
}

main().catch((error) => {
	console.error(`\n${error.message}\n`);
	process.exit(1);
});
