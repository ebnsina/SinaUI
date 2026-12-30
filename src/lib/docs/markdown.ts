import { brand } from '../brand';
import {
	components,
	exampleOf,
	groups,
	helperFile,
	helpers,
	needs,
	packagesIn,
	packagesOf,
	sourceOf,
	tokens,
	versions,
	type ComponentDoc
} from './components';
import { accents, themeExample, themeTokens, wordsExample } from './theming';

const fence = (language: string, code: string) => '```' + language + '\n' + code + '\n```';
const list = (rows: [string, string][]) => rows.map(([a, b]) => `- **${a}**: ${b}`).join('\n');

/** Exact versions, for people who install by hand. */
const add = (names: string[]) => `npm install -E ${names.map((name) => `${name}@${versions[name]}`).join(' ')}`;

/** The styles, once in the root layout. */
export const styleImports = `<script>
	import '@ui-sdk/core/web.css';
	import '#lib/ui/kit.css';

	let { children } = $props();
</script>

{@render children()}`;

/** Everything the code here runs on, and what for. */
export const builtWith: [name: string, use: string][] = [
	['@ui-sdk/core', 'The base styles and dates under every component.'],
	['@ui-sdk/svelte', 'Focus, keyboard and screen reader behavior.'],
	['@tanstack/svelte-table', 'Sorting, searching, pages and choosing rows in the data table.'],
	['@tanstack/svelte-virtual', 'Draws only the rows in view in a long data table.'],
	['@tanstack/charts', 'Scales, shapes and the pointer in the chart.'],
	['@tanstack/svelte-query', 'Loads the rows in the data table’s server example.'],
	['@tanstack/svelte-pacer', 'Waits until you stop typing in the same example.'],
	['@tanstack/highlight', 'Colors the code on this site.'],
	['@hugeicons/svelte', 'Shows the icons in some examples.'],
	['@hugeicons/core-free-icons', 'The icons themselves.']
];

export const buttonExample = `<script>
	import Button from '#lib/ui/Button.svelte';
</script>

<Button>Save</Button>`;

export const installMarkdown = `# Install

In a Svelte 5.33 or newer project:

${fence('sh', `${brand.command} add button`)}

This puts \`Button.svelte\` and every file it needs in \`src/lib/ui\`. The first time, it also adds \`kit.css\`, imports it in the root layout and installs the packages it runs on. The code is yours from then on.

${fence('svelte', buttonExample)}

SvelteKit 2 and older write \`$lib\` instead of \`#lib\`.

- \`${brand.command} list\` shows every component. \`add --all\` adds them all, and \`init\` only the styles and packages.
- Files you changed are kept. \`--overwrite\` replaces them with the latest version.
- \`--dir <path>\` puts the files somewhere else.
- Some examples use icons: \`npm install @hugeicons/svelte @hugeicons/core-free-icons\`.

# By hand

1. Install the behavior layer:

${fence('sh', add(['@ui-sdk/core', '@ui-sdk/svelte']))}

Some components need more. Their page has the full command.

2. Save the tokens below as \`src/lib/ui/kit.css\`, then import both stylesheets once in your global CSS:

${fence('css', "@import '@ui-sdk/core/web.css';\n@import './lib/ui/kit.css';")}

3. Copy a component's source into \`src/lib/ui\`. Copy the helpers it imports too.

## Built with

${list(builtWith.map(([name, use]) => [`${name} ${versions[name]}`, use]))}

## kit.css

${fence('css', tokens)}

${helpers.map(({ name, text, source }) => `## ${helperFile(name)}

${text}

${fence('ts', source)}`).join('\n\n')}
`;

export const themingMarkdown = `# Theming

Every component reads its look from \`kit.css\`. Override only the tokens you want to change:

${fence('css', themeExample)}

The theme follows the system. To force one, put \`data-theme="light"\` or \`data-theme="dark"\` on the \`html\` element.

## Ready colors

Put \`data-accent\` on the \`html\` element: ${accents.map((name) => `\`${name}\``).join(', ')}. Without it, the accent is black in light and white in dark.

## Another language

Words the components say on their own, like "Close" and "Next page", are in \`words.ts\`. Replace any of them once. A label you pass to a component still wins. \`add --overwrite\` brings back the file, so keep your words in one of your own:

${fence('ts', wordsExample)}

${themeTokens.map(({ title, tokens }) => `## ${title}\n\n${list(tokens)}`).join('\n\n')}
`;

const needsText = (doc: ComponentDoc) =>
	needs(doc).length ? ` It also needs: ${needs(doc).map((name) => `\`${helperFile(name)}\``).join(', ')}.` : '';

const uses = (code: string) => {
	const names = packagesIn(code);
	return names.length ? `Uses ${names.map((name) => `\`${name}\` ${versions[name]}`).join(', ')}.\n\n` : '';
};

export function componentMarkdown(doc: ComponentDoc) {
	return `# ${doc.name}

${doc.summary}

**Motion:** ${doc.motion}

## Install

${fence('sh', `${brand.command} add ${doc.slug}`)}

Or by hand:

${fence('sh', add(packagesOf(doc)))}

## Example

${fence('svelte', exampleOf(doc.slug))}
${(doc.examples ?? []).map(({ demo, title, text }) => `\n## ${title}\n\n${text}\n\n${uses(exampleOf(demo))}${fence('svelte', exampleOf(demo))}\n`).join('')}
## Props

${list(doc.props)}

${doc.keys.length ? `## Keyboard\n\n${list(doc.keys)}\n` : ''}${doc.pattern ? `\nFollows the WAI-ARIA pattern: ${doc.pattern}\n` : ''}
## Source

By hand: save as \`src/lib/ui/${doc.file}.svelte\`.${needsText(doc)}

${fence('svelte', sourceOf(doc))}
`;
}

export const llmsIndex = `# ${brand.name}

> ${brand.tagline}. Accessible Svelte 5 components you copy into your project and own, built on ui-sdk behaviors.

- [Install](${brand.site}/docs/install.md): one command, or by hand.
- [Theming](${brand.site}/docs/theming.md): colors, corners and speed.
- [Changelog](${brand.site}/docs/changelog.md): what is new in each version.
- [Agent skill](${brand.site}/skill.md): teaches a coding agent to use the components.

${groups
	.map(
		(group) =>
			`## ${group}\n\n` +
			components
				.filter((doc) => doc.group === group)
				.map((doc) => `- [${doc.name}](${brand.site}/docs/${doc.slug}.md): ${doc.summary}`)
				.join('\n')
	)
	.join('\n\n')}
`;

export const llmsFull = [llmsIndex, installMarkdown, themingMarkdown, ...components.map(componentMarkdown)].join(
	'\n\n---\n\n'
);

export const skill = `---
name: ${brand.slug}
description: Add and use ${brand.name} components in a Svelte 5 app. Use when a project has src/lib/ui/kit.css or the user asks for ${brand.name} components.
---

# ${brand.name}

1. Run \`${brand.command} add <component>\` in the project, like \`${brand.command} add button dialog\`. It adds every file and package it needs, and the styles the first time. \`${brand.command} list\` shows the names.
2. Read ${brand.site}/docs/<component>.md for each one. It has the props and an example.
3. Import from \`#lib/ui/<File>.svelte\`, or \`$lib/ui/<File>.svelte\` in SvelteKit 2 and older.

## Rules

- Change colors, corners and speed through the \`--kit-*\` tokens, not by editing components.
- Use \`bind:\` for values. There are no change callbacks to mirror state by hand.
- Render \`ToastStack\` once, in the root layout.
- Keep every \`label\`, \`title\` and \`text\`: they are the names screen readers use.
- Don't add movement to keyboard actions, and keep the reduced-motion rules.

## Check the result

Run svelte-check. Then use the component with only the keyboard: every key on its docs page should work, and focus should return to the button that opened a layer.

## Components

${components.map((doc) => `- ${doc.name} (\`${doc.file}\`): ${doc.summary}`).join('\n')}
`;
