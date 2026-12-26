import { error, json } from '@sveltejs/kit';
import { registry } from '#lib/docs/registry.ts';
import type { EntryGenerator, RequestHandler } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => Object.keys(registry).map((name) => ({ name }));

export const GET: RequestHandler = ({ params }) => {
	if (!Object.hasOwn(registry, params.name)) error(404, 'No component has this name');
	return json(registry[params.name]);
};
