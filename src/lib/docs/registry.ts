import { components, helperFile, helpers, needs, packages, sourceOf, tokens } from './components';

type Item = { files: { name: string; content: string }[]; dependencies: Record<string, string> };

const sources = new Map([
	...components.map((doc) => [`${doc.file}.svelte`, sourceOf(doc)] as const),
	...helpers.map(({ name, source }) => [helperFile(name), source] as const)
]);

function file(name: string) {
	const content = sources.get(name);
	if (!content) throw new Error(`${name} is imported but is not in components.ts`);
	return { name, content: `${content}\n` };
}

/** What the command in cli/ downloads: one file for each component, one for the stylesheet and a list. */
export const registry: Record<string, Item | { items: string[] }> = {
	index: { items: components.map(({ slug }) => slug).sort() },
	kit: { files: [{ name: 'kit.css', content: `${tokens}\n` }], dependencies: packages },
	...Object.fromEntries(
		components.map((doc) => [
			doc.slug,
			{
				files: [`${doc.file}.svelte`, ...needs(doc).map(helperFile)].map(file),
				dependencies: packages
			}
		])
	)
};
