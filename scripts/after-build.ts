import { copyFileSync, existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const base = process.env.BASE_PATH ?? '';

// GitHub Pages opens the docs/ folder for "/docs" and never looks at docs.html, so the folder needs a page too.
copyFileSync('build/docs.html', 'build/docs/index.html');

const isFile = (path: string) => existsSync(path) && statSync(path).isFile();
const broken = new Set<string>();
for (const name of readdirSync('build', { recursive: true, encoding: 'utf8' })) {
	if (!name.endsWith('.html') || name === '404.html') continue;
	// Code samples and scripts hold text that only looks like links.
	const page = readFileSync(join('build', name), 'utf8').replace(/<(pre|script)\b[\s\S]*?<\/\1>/g, '');
	for (const [, link] of page.matchAll(/\s(?:href|src)="(\/[^"#?]*)/g)) {
		const path = join('build', decodeURI(link.slice(base.length)));
		const found = [path, `${path}.html`, join(path, 'index.html')].some(isFile);
		// The licensed font is not in the repository, so a build without it is fine.
		const font = link.endsWith('/TimelessSansVF.woff2');
		if (!link.startsWith(`${base}/`) || (!found && !font)) broken.add(`${name}: ${link}`);
	}
}
if (broken.size) {
	console.error(`Links that lead nowhere:\n${[...broken].join('\n')}`);
	process.exit(1);
}
