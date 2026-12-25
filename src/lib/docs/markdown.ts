import { brand } from '../brand';
import {
	components,
	exampleOf,
	groups,
	helperFile,
	helpers,
	needs,
	sourceOf,
	tokens,
	type ComponentDoc
} from './components';
import { accents, themeExample, themeTokens } from './theming';

const fence = (language: string, code: string) => '```' + language + '\n' + code + '\n```';
const list = (rows: [string, string][]) => rows.map(([a, b]) => `- **${a}**: ${b}`).join('\n');

export const installMarkdown = `# Install

You copy the source into your project and own it from then on.

1. Install the behavior layer in a Svelte 5.33 or newer project:

${fence('sh', 'npm install @ui-sdk/svelte@0.1.0-beta.26 @ui-sdk/core@0.1.0-beta.26')}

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

## Example

${fence('svelte', exampleOf(doc.slug))}
${(doc.examples ?? []).map(({ demo, title, text }) => `\n## ${title}\n\n${text}\n\n${fence('svelte', exampleOf(demo))}\n`).join('')}
## Props

${list(doc.props)}

${doc.keys.length ? `## Keyboard\n\n${list(doc.keys)}\n` : ''}${doc.pattern ? `\nFollows the WAI-ARIA pattern: ${doc.pattern}\n` : ''}
## Source

Save as \`src/lib/ui/${doc.file}.svelte\`.${needsText(doc)}

${fence('svelte', sourceOf(doc))}
`;
}

export const llmsIndex = `# ${brand.name}

> ${brand.tagline}. Accessible Svelte 5 components you copy into your project and own, built on ui-sdk behaviors.

- [Install](${brand.site}/docs/install.md): packages, tokens and the shared highlight.
- [Theming](${brand.site}/docs/theming.md): colors, corners and speed.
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

1. Read ${brand.site}/docs/install.md once, and set up kit.css before the first component.
2. Read ${brand.site}/docs/<component>.md for each component you need. It has the props, an example and the full source.
3. Copy the source into \`src/lib/ui\`. Copy the other files it imports too: its page lists them.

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
