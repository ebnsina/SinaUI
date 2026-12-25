import { skill } from '#lib/docs/markdown.ts';

export const prerender = true;

export const GET = () =>
	new Response(skill, { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
