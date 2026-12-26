import { changelog } from '#lib/docs/changelog.ts';

export const prerender = true;

export const GET = () =>
	new Response(changelog, { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
