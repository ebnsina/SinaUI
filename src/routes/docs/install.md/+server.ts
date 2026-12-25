import { installMarkdown } from '#lib/docs/markdown.ts';

export const prerender = true;

export const GET = () =>
	new Response(installMarkdown, { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
