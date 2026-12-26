import { brand } from '../brand';
import {
	components,
	exampleOf,
	groups,
	helperFile,
	helpers,
	needs,
	packages,
	sourceOf,
	tokens,
	type ComponentDoc
} from './components';
import { accents, themeExample, themeTokens } from './theming';

const fence = (language: string, code: string) => '```' + language + '\n' + code + '\n```';
const list = (rows: [string, string][]) => rows.map(([a, b]) => `- **${a}**: ${b}`).join('\n');

/** The packages in their exact versions, for people who install by hand. */
export const installCommand = `npm install -E ${Object.entries(packages)
	.map(([name, version]) => `${name}@${version}`)
	.join(' ')}`;

export const buttonExample = `<script>
	import Button from '#lib/ui/Button.svelte';
</script>

<Button>Save</Button>`;

export const installMarkdown = `# Install

In a Svelte 5.33 or newer project:

${fence('sh', `npx ${brand.slug} add button`)}

This puts \`Button.svelte\` and every file it needs in \`src/lib/ui\`. The first time, it also adds \`kit.css\`, imports it in the root layout and installs the two packages the components run on. The code is yours from then on.

${fence('svelte', buttonExample)}

SvelteKit 2 and older write \`$lib\` instead of \`#lib\`.

- \`npx ${brand.slug} list\` shows every component. \`add --all\` adds them all, and \`init\` only the styles and packages.
- Files you changed are kept. \`--overwrite\` replaces them with the latest version.
- \`--dir <path>\` puts the files somewhere else.
- Some examples use icons: \`npm install @hugeicons/svelte @hugeicons/core-free-icons\`.

# By hand

1. Install the behavior layer:

${fence('sh', installCommand)}

2. Save the tokens below as \`src/lib/ui/kit.css\`, then import both stylesheets once in your global CSS:

${fence('css', "@import '@ui-sdk/core/web.css';\n@import './lib/ui/kit.css';")}

3. Copy a component's source into \`src/lib/ui\`. Copy the helpers it imports too.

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

${themeTokens.map(({ title, tokens }) => `## ${title}\n\n${list(tokens)}`).join('\n\n')}
`;

const needsText = (doc: ComponentDoc) =>
	needs(doc).length ? ` It also needs: ${needs(doc).map((name) => `\`${helperFile(name)}\``).join(', ')}.` : '';

export function componentMarkdown(doc: ComponentDoc) {
	return `# ${doc.name}

${doc.summary}

**Motion:** ${doc.motion}

## Install

${fence('sh', `npx ${brand.slug} add ${doc.slug}`)}

## Example

${fence('svelte', exampleOf(doc.slug))}
${(doc.examples ?? []).map(({ demo, title, text }) => `\n## ${title}\n\n${text}\n\n${fence('svelte', exampleOf(demo))}\n`).join('')}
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

1. Run \`npx ${brand.slug} add <component>\` in the project, like \`npx ${brand.slug} add button dialog\`. It adds every file and package it needs, and the styles the first time. \`npx ${brand.slug} list\` shows the names.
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
