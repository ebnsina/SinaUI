import { error } from '@sveltejs/kit';
import { components } from '#lib/docs/components.ts';
import { componentMarkdown } from '#lib/docs/markdown.ts';
import type { EntryGenerator, RequestHandler } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => components.map(({ slug }) => ({ slug }));

export const GET: RequestHandler = ({ params }) => {
	const doc = components.find(({ slug }) => slug === params.slug);
	if (!doc) error(404, 'No component has this name');
	return new Response(componentMarkdown(doc), {
		headers: { 'content-type': 'text/markdown; charset=utf-8' }
	});
};
