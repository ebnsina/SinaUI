import { error } from '@sveltejs/kit';
import { components } from '#lib/docs/components.ts';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => components.map(({ slug }) => ({ slug }));

export const load: PageLoad = ({ params }) => {
	const doc = components.find(({ slug }) => slug === params.slug);
	if (!doc) error(404, 'No component has this name');
	return { doc };
};
