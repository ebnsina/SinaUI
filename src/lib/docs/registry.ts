import { components, filesOf, packagesOf, tokens, versions } from './components';

type Item = { files: { name: string; content: string }[]; dependencies: Record<string, string> };

const exact = (names: string[]) => Object.fromEntries(names.map((name) => [name, versions[name]]));
const line = ({ name, content }: { name: string; content: string }) => ({ name, content: `${content}\n` });

/** What the command in cli/ downloads: one file for each component, one for the stylesheet and a list. */
export const registry: Record<string, Item | { items: string[] }> = {
	index: { items: components.map(({ slug }) => slug).sort() },
	kit: { files: [line({ name: 'kit.css', content: tokens })], dependencies: exact(['@ui-sdk/core', '@ui-sdk/svelte']) },
	...Object.fromEntries(
		components.map((doc) => [
			doc.slug,
			{
				files: filesOf(doc).filter(({ name }) => name !== 'kit.css').map(line),
				dependencies: exact(packagesOf(doc))
			}
		])
	)
};
