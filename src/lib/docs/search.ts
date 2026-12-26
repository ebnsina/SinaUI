import { components, groups } from './components.ts';

type Result = { value: string; label: string; hint?: string; keywords?: string[] };

/** Every page the site search can open, used by the header and the landing page. */
export const searchGroups: { label: string; items: Result[] }[] = [
	{
		label: 'Guides',
		items: [
			{ value: '/docs', label: 'All components' },
			{ value: '/docs/install', label: 'Install' },
			{ value: '/docs/theming', label: 'Theming', keywords: ['colors', 'radius', 'dark'] },
			{ value: '/docs/ai', label: 'Use with AI', keywords: ['claude', 'agent', 'skill'] },
			{ value: '/docs/changelog', label: 'Changelog', keywords: ['versions', 'releases', 'new'] }
		]
	},
	...groups.map((group) => ({
		label: group as string,
		items: components
			.filter((doc) => doc.group === group)
			.map((doc) => ({ value: `/docs/${doc.slug}`, label: doc.name, hint: doc.summary }))
	}))
];
