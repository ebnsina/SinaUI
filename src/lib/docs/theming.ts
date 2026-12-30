type Token = [name: string, meaning: string];

export const themeTokens: { title: string; tokens: Token[] }[] = [
	{
		title: 'Color',
		tokens: [
			['--kit-bg', 'The page.'],
			['--kit-surface', 'Fields, menus, dialogs and drawers.'],
			['--kit-fill', 'Highlights, tab lists and quiet buttons.'],
			['--kit-danger', 'Something is wrong: the message, the field around it and its focus ring. Red in every theme.'],
			['--kit-on-danger', 'Text on a red button, the one that deletes.'],
			['--kit-info', 'Good to know, on badges. Blue in every theme.'],
			['--kit-success', 'It worked, on badges. Green in every theme.'],
			['--kit-warning', 'Needs a look, on badges. Amber in every theme.'],
			['--kit-series-1', 'The first line or bar of a chart. Follows your color.'],
			['--kit-series-2', 'The second.'],
			['--kit-series-3', 'The third. Lines are dashed as well, so nobody has to tell the shades apart.'],
			['--kit-raised', 'The marker behind the open tab.'],
			['--kit-ink', 'Text, icons and tooltips.'],
			['--kit-accent', 'What people act on: main buttons, checks and switches. The same as the ink by default.'],
			['--kit-accent-active', 'The accent while it is pointed at or pressed.'],
			['--kit-accent-fill', 'A soft tint behind what is current or chosen: the open page, a picked chip, tags, avatars and badges.'],
			['--kit-accent-ink', 'Text on that tint, and check marks and links.'],
			['--kit-on-accent', 'Text on the accent. Keep it at 4.5:1.'],
			['--kit-accent-edge', 'Thin parts: borders, sliders, progress and the focus ring. The same as the accent. Set a darker one if yours is very light.'],
			['--kit-ink-muted', 'Secondary text.'],
			['--kit-on-ink', 'Text on the ink.'],
			['--kit-line', 'Borders and dividers.'],
			['--kit-control', 'Empty checkboxes and switches. Keep it at 3:1 against the surface.'],
			['--kit-overlay', 'The shade behind dialogs and drawers.'],
			['--kit-ring', 'Keyboard focus. Drawn 2px away from the control.'],
			['--kit-selection', 'Behind selected text.'],
			['--kit-on-selection', 'Selected text.'],
			['--kit-shadow', 'The shadow under floating layers.']
		]
	},
	{
		title: 'Corners',
		tokens: [
			['--kit-radius', 'The one to set. 0px by default. The rest follow it, each up to its own limit.'],
			['--kit-radius-mark', 'Checkboxes. Up to 5px, so one never looks like a radio button.'],
			['--kit-radius-small', 'Icon buttons and tooltips. Up to 10px.'],
			['--kit-radius-control', 'Buttons, fields and tabs. Up to 20px, which is fully round.'],
			['--kit-radius-layer', 'Menus, lists and toasts. Up to 14px.'],
			['--kit-radius-panel', 'Dialogs, drawers and the command palette. Up to 20px.']
		]
	},
	{
		title: 'Size',
		tokens: [
			['--kit-height', 'Buttons, fields and tabs. 40px with a mouse, 44px for fingers.'],
			['--kit-row', 'Rows in menus and lists. 36px with a mouse, 44px for fingers.'],
			['--kit-pad', 'Beside the words in a field, a button, a row or a table cell. 12px.'],
			['--kit-gap', 'Between a label and its field, and between words and an icon. 8px.'],
			['--kit-field-text', 'What people type. 14px, like a select. With a finger it is 16px, or iPhones zoom in.']
		]
	},
	{
		title: 'Speed',
		tokens: [
			['--kit-ease', 'The curve for fades and for things leaving.'],
			['--kit-spring', 'The curve for anything that moves. It settles like a spring.'],
			['--kit-settle', 'How long a spring takes to come to rest.'],
			['--kit-press', 'Pressing a button.'],
			['--kit-fast', 'Small changes, and layers closing.'],
			['--kit-base', 'Layers fading in. The drawer keeps its own speed, matched to swiping.'],
			['--kit-slow', 'Progress moving on, and messages changing height.']
		]
	}
];

/** How big everything is. */
export const densities = ['compact', 'normal', 'roomy'];

/** The colors kit.css has ready. */
export const accents = ['blue', 'violet', 'pink', 'orange', 'emerald', 'sky', 'lime'];

export const themeExample = `/* After the kit.css import */
:root {
	--kit-radius: 8px;
}

/* Your own color: <html data-accent="brand"> */
[data-accent='brand'] {
	--kit-accent: light-dark(#0f766e, #0d7f76);
}`;

export const wordsExample = `// Once, before the app starts, for example in your root layout.
import { words } from '#lib/ui/words.ts';

Object.assign(words, {
	close: 'বন্ধ করুন',
	invalid: { valueMissing: 'এই ঘরটা পূরণ করুন।', typeMismatch: 'আরেকবার দেখে ঠিক করে লিখুন।' },
	noMatch: 'কিছু পাওয়া যায়নি।',
	pageOf: (page: number, count: number) => \`\${count}টির মধ্যে \${page} নম্বর পাতা\`
});`;
