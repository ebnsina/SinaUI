import source from '../../../CHANGELOG.md?raw';

export const changelog = source;

type Release = { version: string; date?: string; note: string; groups: { title: string; items: string[] }[] };

/** Every version in CHANGELOG.md, newest first. */
export const releases: Release[] = source
	.split(/^## /m)
	.slice(1)
	.map((block) => {
		const [intro, ...groups] = block.split(/^### /m);
		const [heading, ...note] = intro.split('\n');
		const [, version, date] = heading.match(/^\[(.+)\](?: - (\d{4}-\d\d-\d\d))?$/) ?? [];
		if (!version) throw new Error(`CHANGELOG.md has a heading that is not "[version] - date": ${heading}`);
		return {
			version,
			date,
			note: note.join('\n').trim(),
			groups: groups.map((group) => {
				const [title, ...lines] = group.trim().split('\n');
				return { title, items: lines.filter((line) => line.startsWith('- ')).map((line) => line.slice(2)) };
			})
		};
	});
