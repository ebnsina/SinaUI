import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { brand } from '../src/lib/brand.ts';
import { settle } from './settle.ts';
import { accents, themeTokens } from '../src/lib/docs/theming.ts';

const files = (dir: string): string[] =>
	readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
		entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)]
	);

const demos = readdirSync('src/lib/demos').map((file) => file.replace('.svelte', ''));
/** Every component has a page. Extra examples, like button-soft, sit on their component's page. */
const source = readFileSync('src/lib/docs/components.ts', 'utf8');
const found = (key: string) => [...source.matchAll(new RegExp(`\\b${key}: '([^']+)'`, 'g'))].map((m) => m[1]);
const slugs = found('slug');

test('the name is written in one file only', () => {
	const name = new RegExp(`\\b(${brand.name}|${brand.slug})\\b`, 'i');
	const others = files('src').filter(
		(file) =>
			/\.(svelte|ts|css|html|svg)$/.test(file) &&
			file !== join('src', 'lib', 'brand.ts') &&
			name.test(readFileSync(file, 'utf8'))
	);
	expect(others).toEqual([]);
});

test('every component file has a demo, a page and a Markdown twin', async ({ request }) => {
	// These two are parts of other components, listed with the helpers on the install page.
	const components = readdirSync('src/lib/ui').filter(
		(file) =>
			file.endsWith('.svelte') && !['CalendarMonths.svelte', 'DitherFill.svelte', 'FieldMessage.svelte', 'GlidingHeight.svelte', 'RollingNumber.svelte'].includes(file)
	);
	expect(slugs).toHaveLength(components.length);
	expect(demos.toSorted()).toEqual([...slugs, ...found('demo')].toSorted());
	const index = await (await request.get('/llms.txt')).text();
	const full = await (await request.get('/llms-full.txt')).text();
	for (const slug of slugs) {
		expect((await request.get(`/docs/${slug}`)).status()).toBe(200);
		const markdown = await (await request.get(`/docs/${slug}.md`)).text();
		expect(markdown).toContain('## Source');
		expect(index).toContain(`/docs/${slug}.md`);
		expect(full).toContain(markdown.trim());
	}
	expect(await (await request.get('/skill.md')).text()).toMatch(/^---\nname: /);
});

for (const colorScheme of ['light', 'dark'] as const) {
	for (const path of ['/', '/docs/morph-select', '/docs/install', '/docs/theming', '/docs/ai', '/docs/changelog', '/docs/data-table', '/docs/badge']) {
		test(`${colorScheme}: ${path} passes axe and fits a phone`, async ({ page }) => {
			await page.emulateMedia({ colorScheme });
			await page.goto(path);
			await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
			await settle(page);
			// Their contrast is measured in components.test.ts: axe can't see clip-path.
			const { violations } = await new AxeBuilder({ page }).exclude('.kit-tabs-list').exclude('.kit-segments').analyze();
			expect(
				violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)
			).toEqual([]);
			await page.setViewportSize({ width: 360, height: 740 });
			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
		});
	}
}

test('every token in kit.css is explained on the theming page', () => {
	const css = readFileSync('src/lib/ui/kit.css', 'utf8');
	const defined = new Set([...css.matchAll(/^\t(--kit-[\w-]+):/gm)].map((match) => match[1]));
	const explained = themeTokens.flatMap((group) => group.tokens.map(([name]) => name));
	expect(explained.sort()).toEqual([...defined].sort());
});

for (const colorScheme of ['light', 'dark'] as const)
	test(`every ready color is easy to read in ${colorScheme}, hovered too`, async ({ page }) => {
		await page.emulateMedia({ colorScheme });
		await page.goto('/docs/theming');
		await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
		for (const accent of accents) {
			const ratios = await page.evaluate(async (name) => {
				const root = document.documentElement;
				root.dataset.accent = name;
				const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
				const light = (token: string) => {
					const probe = document.body.appendChild(document.createElement('i'));
					probe.style.color = `var(${token})`;
					canvas.fillStyle = getComputedStyle(probe).color;
					probe.remove();
					canvas.fillRect(0, 0, 1, 1);
					const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data].map((part) =>
						part / 255 <= 0.03928 ? part / 255 / 12.92 : ((part / 255 + 0.055) / 1.055) ** 2.4
					);
					return 0.2126 * r + 0.7152 * g + 0.0722 * b;
				};
				const contrast = (a: string, b: string) => {
					const [x, y] = [light(a), light(b)].sort((x, y) => y - x);
					return (x + 0.05) / (y + 0.05);
				};
				return {
					text: [
						...['--kit-accent', '--kit-accent-active'].map((fill) => contrast('--kit-on-accent', fill)),
						...['--kit-accent-fill', '--kit-raised', '--kit-surface', '--kit-bg'].map((back) =>
							contrast('--kit-accent-ink', back)
						),
						...['--kit-surface', '--kit-bg', '--kit-fill'].map((back) => contrast('--kit-danger', back))
					],
					edge: ['--kit-bg', '--kit-surface', '--kit-fill'].map((back) => contrast('--kit-accent-edge', back))
				};
			}, accent);
			expect(Math.min(...ratios.text), `${accent} text`).toBeGreaterThanOrEqual(4.5);
			expect(Math.min(...ratios.edge), `${accent} edge`).toBeGreaterThanOrEqual(3);
		}
	});

test('the color reaches what is current or chosen, not only buttons', async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('accent', 'blue'));
	// Blue at 85% with black, on a 10% tint of white.
	const ink = 'color(srgb 0.123333 0.33 0.783333)';
	const tint = 'color(srgb 0.914510 0.938824 0.992157)';
	const seen = async (slug: string, selector: string, property: string) => {
		await page.goto(`/docs/${slug}`);
		await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
		await settle(page);
		const value = await page
			.locator(`.stage ${selector}`)
			.first()
			.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);
		return value.replace(/\d+\.\d+/g, (number) => (+number).toFixed(2));
	};
	const near = (color: string) => color.replace(/\d+\.\d+/g, (number) => (+number).toFixed(2));
	expect(await seen('pagination', '.kit-page[data-current]', 'color')).toBe(near(ink));
	expect(await seen('pagination', '.mark', 'background-color')).toBe(near(tint));
	expect(await seen('tabs', '.kit-tab[data-selected]', 'color')).toBe(near(ink));
	expect(await seen('segmented-control', '.kit-segment[data-checked]', 'color')).toBe(near(ink));
	expect(await seen('chip-group', '.kit-chip[data-pressed]', 'background-color')).toBe(near(tint));
	expect(await seen('avatar', '.kit-avatar', 'background-color')).toBe(near(tint));
	expect(await seen('avatar', '.status', 'background-color')).toBe('rgb(37, 99, 235)');
	expect(await seen('avatar-group', '.count', 'background-color')).toBe('rgb(37, 99, 235)');
	// Only a primary badge follows the accent. The others say what kind of news it is, or nothing.
	expect(await seen('badge', '.badge.primary', 'background-color')).toBe(near(tint));
	expect(await seen('badge', '.badge.outline:not(.error)', 'color')).toBe('rgb(17, 17, 17)');
	expect(await seen('badge', '.badge.warning', 'color')).toBe('rgb(138, 79, 0)');
	expect(await seen('tag-field', '.kit-tag, .tag', 'background-color')).toBe(near(tint));
	expect(await seen('multi-select', '.chip', 'background-color')).toBe(near(tint));
});

test('docs content sits on a sheet lighter than the page, with the same space on every side', async ({ page }) => {
	for (const colorScheme of ['light', 'dark'] as const) {
		await page.emulateMedia({ colorScheme });
		await page.goto('/docs/button');
		const seen = await page.evaluate(() => {
			const pixel = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
			const gray = (element: Element) => {
				pixel.fillStyle = getComputedStyle(element).backgroundColor;
				pixel.fillRect(0, 0, 1, 1);
				return pixel.getImageData(0, 0, 1, 1).data[0];
			};
			const sheet = document.querySelector('article')!;
			const outer = sheet.getBoundingClientRect();
			const first = sheet.querySelector('section')!.getBoundingClientRect();
			const last = sheet.lastElementChild!.getBoundingClientRect();
			return {
				page: gray(document.body),
				sheet: gray(sheet),
				space: [first.top - outer.top, first.left - outer.left, outer.right - first.right, outer.bottom - last.bottom]
			};
		});
		expect(seen.sheet).toBeGreaterThan(seen.page);
		if (colorScheme === 'light') expect(seen.sheet).toBe(255);
		// 3rem and the border.
		expect(seen.space.map(Math.round)).toEqual([49, 49, 49, 49]);
	}
});

test('the header has the same space above and below, and both docs lists start on one line', async ({ page }) => {
	// Narrower than this, the list on the right is hidden.
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/docs/changelog');
	const seen = await page.evaluate(() => {
		const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
		const row = box('header nav a');
		const middle = (rect: DOMRect) => rect.top + rect.height / 2;
		return {
			above: row.top,
			below: box('article').top - row.bottom,
			lists: middle(box('.pages-nav .list a')) - middle(box('.here h2'))
		};
	});
	expect(seen.below).toBeCloseTo(seen.above, 0);
	expect(Math.abs(seen.lists)).toBeLessThan(1);
	// Coming from another page, the list on the right is the new page's.
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	await page.locator('.pages-nav').getByRole('link', { name: 'Theming' }).click();
	await expect(page.locator('h1')).toHaveText('Theming');
	await expect(page.locator('.here li').first()).toHaveText('Override a token');
});

test('a color picked in the theme dropdown reaches buttons and is remembered', async ({ page }) => {
	await page.goto('/docs/theming');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	await page.getByRole('button', { name: 'Theme', exact: true }).click();
	const menu = page.getByRole('dialog', { name: 'Theme' });
	await expect(menu.getByRole('radio', { name: 'Plain' })).toBeChecked();
	await menu.getByRole('radio', { name: 'Emerald' }).check();
	const button = page.locator('.preview .kit-button.solid');
	await expect(button).toHaveCSS('background-color', 'rgb(4, 120, 87)');
	await page.goto('/docs/button');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	await expect(page.locator('.stage .kit-button.solid').first()).toHaveCSS('background-color', 'rgb(4, 120, 87)');
	await page.getByRole('button', { name: 'Theme', exact: true }).click();
	await menu.getByRole('radio', { name: 'Plain' }).check();
	await expect(page.locator('html')).not.toHaveAttribute('data-accent');
});

test('the theme dropdown changes the whole site and is remembered', async ({ page }) => {
	const root = page.locator('html');
	const ready = () => page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	await page.goto('/docs/theming');
	await ready();
	await page.getByRole('button', { name: 'Theme', exact: true }).click();
	const menu = page.getByRole('dialog', { name: 'Theme' });
	await expect(menu.getByRole('radio', { name: 'System' })).toBeChecked();
	await menu.getByRole('radio', { name: 'Dark' }).check();
	await expect(root).toHaveAttribute('data-theme', 'dark');
	await menu.getByRole('radio', { name: 'Soft' }).check();
	await expect(page.locator('.preview .kit-button').first()).toHaveCSS('border-top-left-radius', '8px');
	await page.keyboard.press('ArrowRight');
	await expect(menu.getByRole('radio', { name: 'Round' })).toBeChecked();
	const { violations } = await new AxeBuilder({ page }).include('.site-theme').analyze();
	expect(violations.map((v) => v.id)).toEqual([]);
	await page.keyboard.press('Escape');
	await expect(menu).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'Theme', exact: true })).toBeFocused();

	// Layers that open outside the page's own markup follow too.
	await page.getByRole('combobox', { name: 'Pen' }).click();
	await expect(page.locator('.kit-select-content')).toHaveCSS('border-top-left-radius', '14px');

	// Another page, loaded fresh, keeps both choices.
	await page.goto('/docs/install');
	await ready();
	await expect(root).toHaveAttribute('data-theme', 'dark');
	await expect(page.locator('.kit-button').first()).toHaveCSS('border-top-left-radius', '14px');
	await page.getByRole('button', { name: 'Theme', exact: true }).click();
	await expect(menu.getByRole('radio', { name: 'Round' })).toBeChecked();
	await menu.getByRole('radio', { name: 'System' }).check();
	await expect(root).not.toHaveAttribute('data-theme');
});

test('the landing page search finds a component and opens it', async ({ page }) => {
	// A small laptop. In a shorter window the list opens above the field instead.
	await page.setViewportSize({ width: 1280, height: 800 });
	await page.goto('/');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	const search = page.getByRole('combobox', { name: 'Search components and guides' });
	await search.click();
	const list = page.getByRole('listbox');
	await expect(list).toBeVisible();
	// It drops down, and leaves the headline readable.
	const [field, results] = [await search.boundingBox(), await list.boundingBox()];
	expect(results!.y).toBeGreaterThan(field!.y + field!.height);

	await search.fill('zzzz');
	await expect(page.getByText('Nothing matches that. Try “menu” or “tabs”.').first()).toBeVisible();
	await search.fill('menu');
	await expect(page.getByRole('option', { name: /^Menu/ })).toBeVisible();
	const { violations } = await new AxeBuilder({ page }).exclude('.kit-tabs-list').analyze();
	expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL('/docs/menu');
});

test('every corner keeps its shape at any radius', async ({ page }) => {
	await page.goto('/docs');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	for (const radius of [0, 4, 8, 12, 20, 60]) {
		await page.evaluate(
			(value) => document.documentElement.style.setProperty('--kit-radius', `${value}px`),
			radius
		);
		const corner = (selector: string) =>
			page.locator(selector).first().evaluate((el) => {
				const { height } = el.getBoundingClientRect();
				return { radius: parseFloat(getComputedStyle(el).borderTopLeftRadius), height };
			});
		// Never more than a quarter of its size: a circle would read as a radio button.
		const box = await corner('.kit-checkbox');
		expect(box.radius).toBeLessThanOrEqual(box.height / 4);
		// Nested corners share a center with the one around them.
		for (const [outer, inner, gap] of [
			['.kit-tabs-frame', '.kit-tab', 3],
			['.kit-group', '.kit-group-item', 4],
			['.kit-switch', '.kit-switch-thumb', 4]
		] as const)
			expect((await corner(inner)).radius).toBeCloseTo(
				Math.max(0, (await corner(outer)).radius - gap),
				1
			);
	}
});

test('the agent skill has a name tools accept', async ({ request }) => {
	const skill = await (await request.get('/skill.md')).text();
	expect(skill.match(/^name: (.*)$/m)?.[1]).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
});

// Every component used to be listed here, until 43 of them made the footer taller than the screen.
test('the footer stays short, and each link works', async ({ page, request }) => {
	await page.goto('/');
	const links = page.getByRole('contentinfo').getByRole('link');
	const paths = await links.evaluateAll((all) => all.map((a) => a.getAttribute('href')!));
	for (const group of ['Actions', 'Inputs', 'Layers', 'Content']) {
		expect(paths).toContain(`/docs#${group}`);
	}
	expect(paths.length).toBeLessThan(16);
	for (const path of paths.filter((path) => path.startsWith('/')))
		expect((await request.get(path)).status(), path).toBe(200);
	await page.goto('/docs');
	for (const group of ['Actions', 'Inputs', 'Layers', 'Content'])
		await expect(page.locator(`#${group}`)).toHaveCount(1);
});

test('landing page: centered titles, tinted sections, one left edge, columns that end on one line', async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/');
	const look = await page.evaluate(() => {
		const box = (query: string) => document.querySelector(query)!.getBoundingClientRect();
		const bands = [...document.querySelectorAll('main section, footer')];
		return {
			titles: [...document.querySelectorAll('main section > h2')].map((h) => getComputedStyle(h).textAlign),
			colors: bands.map((band) => getComputedStyle(band).backgroundColor),
			lefts: ['.wall', '.app', '.reasons', '.index', 'footer a'].map((query) => box(query).left),
			ends: [...document.querySelectorAll('.wall .column')].map((column) =>
				Math.round(column.lastElementChild!.getBoundingClientRect().bottom)
			)
		};
	});
	expect(new Set(look.titles)).toEqual(new Set(['center']));
	look.colors.slice(1).forEach((color, i) => expect(color).not.toBe(look.colors[i]));
	expect(new Set(look.lefts).size).toBe(1);
	expect(new Set(look.ends).size).toBe(1);
});

test('on a phone every book title in the loans desk starts on one line with its author', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 700 });
	await page.goto('/');
	const lefts = await page.getByRole('list', { name: 'Books' }).evaluate((list) =>
		[...list.querySelectorAll('.book')].flatMap((book) =>
			[...book.querySelectorAll('.kit-button, .author')].map((part) => {
				const text = document.createRange();
				text.selectNodeContents(part);
				return Math.round(text.getBoundingClientRect().left);
			})
		)
	);
	expect(lefts).toHaveLength(10);
	expect(new Set(lefts).size).toBe(1);
});

test('the loans desk on the landing page filters, saves and takes a change back', async ({ page }) => {
	await page.goto('/');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	const books = page.getByRole('list', { name: 'Books' }).getByRole('listitem');
	const status = page.getByRole('group', { name: 'Status' });
	await expect(books).toHaveCount(5);
	await status.getByRole('button', { name: /^Late/ }).click();
	await expect(books).toHaveText([/Canon of Medicine/]);
	await page.getByRole('searchbox', { name: 'Find a book' }).fill('zzz');
	await expect(books).toHaveCount(0);
	await page.getByRole('button', { name: 'Show all books' }).click();
	await expect(books).toHaveCount(5);

	const canon = books.filter({ hasText: 'Canon of Medicine' });
	await canon.getByRole('button', { name: 'The Canon of Medicine' }).click();
	const sheet = page.getByRole('dialog', { name: 'The Canon of Medicine' });
	const reader = sheet.getByRole('textbox', { name: 'Reader' });
	await reader.fill('Hunayn');
	await sheet.getByRole('button', { name: 'Cancel' }).click();
	await expect(canon).toContainText('Idris');
	await canon.getByRole('button', { name: 'The Canon of Medicine' }).click();
	await expect(reader).toHaveValue('Idris');
	await reader.fill('Hunayn');
	await sheet.getByRole('button', { name: 'Save' }).click();
	await expect(canon).toContainText('Hunayn');
	await page.getByRole('button', { name: 'Undo' }).click();
	await expect(canon).toContainText('Idris');
});

test('the corners tile on the landing page and the header menu are one setting', async ({ page }) => {
	await page.goto('/');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	const tile = page.getByRole('radiogroup', { name: 'Corners' });
	await tile.getByRole('radio', { name: 'Soft' }).check({ force: true });
	// 8px on a button of the usual height. This one is small, so it gets 0.7 of it, not a pill's corner.
	await expect(page.locator('.closing .kit-button').first()).toHaveCSS('border-top-left-radius', '5.6px');
	await page.getByRole('button', { name: 'Theme', exact: true }).click();
	await expect(page.getByRole('dialog', { name: 'Theme' }).getByRole('radio', { name: 'Soft' })).toBeChecked();
});

test('GitHub sits left of the theme button, and the credit line is centered last in the footer', async ({
	page
}) => {
	await page.goto('/');
	const header = page.getByRole('banner');
	const github = (await header.getByRole('link', { name: 'GitHub' }).boundingBox())!;
	const theme = (await header.getByRole('button', { name: 'Theme' }).boundingBox())!;
	expect(github.x + github.width).toBeLessThanOrEqual(theme.x);
	expect(Math.abs(github.y + github.height / 2 - theme.y - theme.height / 2)).toBeLessThan(1);

	const credit = page.getByRole('contentinfo').locator(':scope > :last-child');
	await expect(credit).toHaveText(/^Designed and built by Ebn Sina, in the open on GitHub\.$/);
	await expect(credit).toHaveCSS('text-align', 'center');
});

for (const path of ['/', '/docs/tabs', '/docs/button-group', '/docs/confirm-morph', '/docs/checkbox'])
	test(`every focus ring on ${path} is the same: 2px, in the main color, 2px away`, async ({ page }) => {
		await page.goto(path);
		await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
		for (let i = 0; i < 60; i++) {
			await page.keyboard.press('Tab');
			const { name, rings } = await page.evaluate(() => ({
				name: document.activeElement!.outerHTML.slice(0, 90),
				rings: [...document.querySelectorAll('body *')]
					.map((element) => getComputedStyle(element))
					.filter((style) => style.outlineStyle === 'solid' && style.outlineWidth !== '0px')
					.map((style) => `${style.outlineWidth} ${style.outlineColor} ${style.outlineOffset}`)
			}));
			if (name.startsWith('<body')) break;
			// A button inside a field keeps its ring close, so it stays within the box.
			expect(rings, name).toEqual([`2px rgb(17, 17, 17) ${name.includes('kit-date-button') ? '0px' : '2px'}`]);
		}
	});

test('each button variant has its own section, and the list on the right follows the page', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/docs/button');
	const list = page.getByRole('navigation', { name: 'On this page' });
	await expect(list.getByRole('link')).toHaveText([
		'Install', 'Example', 'Outline', 'Soft', 'Danger', 'Ghost', 'Link', 'With an icon', 'Sizes', 'Waiting', 'Disabled', 'Props', 'Keyboard'
	]);
	await list.getByRole('link', { name: 'Ghost' }).click();
	await expect(list.locator('[aria-current]')).toHaveText('Ghost');
	await expect(page.getByRole('heading', { name: 'Ghost' })).toBeInViewport();
});

test('on a phone: nothing scrolls sideways, fingers get 44px, and the docs menu works', async ({ browser }) => {
	const context = await browser.newContext({
		viewport: { width: 320, height: 700 },
		hasTouch: true,
		isMobile: true
	});
	const page = await context.newPage();
	for (const path of ['/', '/docs', ...slugs.map((slug) => `/docs/${slug}`)]) {
		await page.goto(path);
		const wide = await page.evaluate(() => document.documentElement.scrollWidth);
		expect(wide, path).toBe(320);
	}
	await page.goto('/docs/button');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	expect((await page.locator('.stage .kit-button').first().boundingBox())!.height).toBe(44);
	const menu = page.getByRole('navigation', { name: 'Docs' });
	await menu.getByRole('button', { name: 'Button' }).tap();
	await menu.getByRole('link', { name: 'Checkbox' }).tap();
	await expect(page).toHaveURL(/\/docs\/checkbox$/);
	await expect(menu.getByRole('button', { name: 'Checkbox' })).toHaveAttribute('aria-expanded', 'false');
	await context.close();
});

test('no example box is ever empty', async ({ page }) => {
	for (const slug of slugs) {
		await page.goto(`/docs/${slug}`);
		await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
		for (const demo of await page.locator('.stage .demo').all()) {
			expect(await demo.locator(':scope > *').count(), slug).toBeGreaterThan(0);
		}
	}
});

test('long code starts closed, opens in place, and copies without its line numbers', async ({ page }) => {
	await page.goto('/docs/menu');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	const code = page.getByRole('region', { name: 'example', exact: true });
	const block = page.locator('.code').filter({ has: code });
	/** The code itself, without the line above it that names the packages. */
	const head = await block.locator('.head').evaluate((element: HTMLElement) => element.offsetHeight);
	const height = () => block.evaluate((element, head) => element.clientHeight - head, head);
	/** Presses the button and collects every height the block passes through. */
	const press = async (name: string) => {
		const heights = block.evaluate(async (element, head) => {
			const seen: number[] = [];
			await new Promise((resolve) => element.addEventListener('click', resolve, { once: true }));
			const start = performance.now();
			while (performance.now() - start < 700) {
				seen.push(element.clientHeight - head);
				await new Promise(requestAnimationFrame);
			}
			return seen;
		}, head);
		await page.getByRole('button', { name: `${name} code: example`, exact: true }).click();
		return heights;
	};
	expect(await height()).toBeLessThan(130);
	const opening = await press('View');
	const full = await height();
	expect(full).toBeGreaterThan(300);
	expect(opening.some((value) => value > 140 && value < full - 20)).toBe(true);
	const copied = await code.evaluate((element) => {
		getSelection()!.selectAllChildren(element);
		return getSelection()!.toString();
	});
	expect(copied.trim().startsWith('<script lang="ts">')).toBe(true);
	expect(copied).not.toMatch(/^\s*\d+\s/m);
	const closing = await press('Hide');
	expect(await height()).toBeLessThan(130);
	expect(closing.some((value) => value > 140 && value < full - 20)).toBe(true);
	await expect(page.getByRole('button', { name: 'View code: example', exact: true })).toBeFocused();
});

test('scrolling areas fade only on the sides with more to see', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 500 });
	await page.goto('/docs/menu');
	const fades = () =>
		page.getByRole('navigation', { name: 'Docs' }).evaluate((nav) => {
			const style = getComputedStyle(nav);
			return [style.getPropertyValue('--fade-top'), style.getPropertyValue('--fade-bottom')].map(
				(value) => parseFloat(value) > 0
			);
		});
	await expect.poll(fades).toEqual([false, true]);
	const nav = page.getByRole('navigation', { name: 'Docs' });
	await nav.evaluate((element) => element.scrollTo(0, 60));
	await expect.poll(fades).toEqual([true, true]);
	await nav.evaluate((element) => element.scrollTo(0, element.scrollHeight));
	await expect.poll(fades).toEqual([true, false]);
	await page.setViewportSize({ width: 1440, height: 2600 });
	await expect.poll(fades).toEqual([false, false]);
});

test('nothing that scrolls in a column can vanish in Safari', () => {
	// Chrome can't show this one, so it reads the source: `flex: 1` there means no height of its own.
	const folder = new URL('../src/lib/ui/', import.meta.url);
	for (const name of readdirSync(folder).filter((name) => name.endsWith('.svelte'))) {
		const rules = readFileSync(new URL(name, folder), 'utf8').match(/\{[^{}]*\}/g) ?? [];
		const risky = rules.filter((rule) => /flex: 1;/.test(rule) && /min-height: 0;/.test(rule));
		expect(risky, name).toEqual([]);
	}
});

test('the bars at the edges of the window spring to the open page and to the section in view', async ({ page }) => {
	await page.goto('/docs/button');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	const left = page.getByRole('navigation', { name: 'Docs' }).locator('.edge-bar');
	const right = page.getByRole('navigation', { name: 'On this page' }).locator('.edge-bar');
	/** Its distance from the window's edge and from the middle of the current row, and whether it is the shorter one. */
	const place = (bar: typeof left) =>
		bar.evaluate((el) => {
			const mark = el.getBoundingClientRect();
			const row = el.closest('nav')!.querySelector('a[aria-current]')!.getBoundingClientRect();
			const gap = el.classList.contains('left') ? mark.left : document.documentElement.clientWidth - mark.right;
			return [gap, Math.abs(Math.round(mark.top + mark.height / 2 - row.top - row.height / 2)), mark.height < row.height];
		});
	for (const width of [1000, 1300, 1920]) {
		await page.setViewportSize({ width, height: 900 });
		await expect.poll(() => place(left)).toEqual([0, 0, true]);
		if (width > 1280) await expect.poll(() => place(right)).toEqual([0, 0, true]);
	}
	// The heading and the links under it end on one line.
	const ends = await page.locator('.here').evaluate((nav) =>
		[...nav.querySelectorAll('h2, a')].map((el) => {
			const text = document.createRange();
			text.selectNodeContents(el);
			return Math.round(text.getBoundingClientRect().right);
		})
	);
	expect(Math.max(...ends) - Math.min(...ends)).toBeLessThanOrEqual(1);
	expect(await right.evaluate((el) => el.offsetWidth)).toBeLessThan(await left.evaluate((el) => el.offsetWidth));
	for (const bar of [left, right])
		await bar.evaluate((el) => el.addEventListener('transitionrun', () => (el.dataset.ran = '')));
	await page.getByRole('navigation', { name: 'On this page' }).getByRole('link', { name: 'Sizes' }).click();
	await expect(right).toHaveAttribute('data-ran');
	await expect.poll(() => place(right)).toEqual([0, 0, true]);
	await page.getByRole('navigation', { name: 'Docs' }).getByRole('link', { name: 'Hold button' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hold button');
	await expect(left).toHaveAttribute('data-ran');
	await expect.poll(() => place(left)).toEqual([0, 0, true]);
	await expect.poll(() => place(right)).toEqual([0, 0, true]);
});

test('the changelog page shows every version, the newest being the one people install', async ({ page }) => {
	const { name, version } = JSON.parse(readFileSync('cli/package.json', 'utf8'));
	expect(brand.command).toBe(`npx ${name}`);
	const written = [...readFileSync('CHANGELOG.md', 'utf8').matchAll(/^## \[(.+?)\]/gm)].map((match) => match[1]);
	expect(written.find((name) => name !== 'Unreleased')).toBe(version);
	await page.goto('/docs/changelog');
	await expect(page.locator('article h2')).toHaveText(written);
	await expect(page.locator('article time').first()).toHaveText(/^[A-Z][a-z]{2} \d{1,2}, \d{4}$/);
});

test('install shows the command and every step by hand, for the package manager you pick', async ({ page }) => {
	await page.goto('/docs/data-table');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	const command = page.getByRole('region', { name: 'install command' });
	await expect(command).toHaveText('npx sinaui-cli add data-table');
	await page.getByRole('radio', { name: 'pnpm' }).click();
	await expect(command).toHaveText('pnpm dlx sinaui-cli add data-table');

	await page.getByRole('tab', { name: 'By hand' }).click();
	const { version } = JSON.parse(readFileSync('node_modules/@tanstack/svelte-table/package.json', 'utf8'));
	const packages = page.getByRole('region', { name: 'packages command' });
	await expect(packages).toContainText('pnpm add -E');
	await expect(packages).toContainText(`@tanstack/svelte-table@${version}`);
	const source = page.getByRole('region', { name: 'DataTable.svelte' });
	expect((await source.textContent())!.trim()).toBe(readFileSync('src/lib/ui/DataTable.svelte', 'utf8').trim());
	await page.getByRole('tab', { name: 'kit.css' }).click();
	await expect(page.getByText('src/lib/ui/kit.css')).toBeVisible();
	const { violations } = await new AxeBuilder({ page }).exclude('.kit-tabs-list').exclude('.kit-segments').analyze();
	expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);

	// The choice stays, and code names what it uses.
	await page.goto('/docs/install');
	await expect(page.getByRole('region', { name: 'install command' })).toHaveText('pnpm dlx sinaui-cli add button');
});

test('the versions in the docs are the ones installed', async ({ request }) => {
	const markdown = await (await request.get('/docs/install.md')).text();
	const named = [...markdown.matchAll(/\*\*(@[\w-]+\/[\w-]+) (\S+)\*\*/g)];
	expect(named.length).toBeGreaterThan(6);
	for (const [, name, version] of named)
		expect(JSON.parse(readFileSync(`node_modules/${name}/package.json`, 'utf8')).version, name).toBe(version);
});

test('everything that scrolls uses the shared fade', () => {
	const folder = new URL('../src/', import.meta.url);
	const files = readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter((name) => name.endsWith('.svelte'));
	const own = files.filter((name) => /overflow(-[xy])?: (auto|scroll)/.test(readFileSync(new URL(name, folder), 'utf8')));
	expect(own).toEqual([]);
});

test('tabs that do not fit fade on the side with more, and the marker reaches the last one', async ({ page }) => {
	await page.goto('/docs/data-table');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	await page.getByRole('tab', { name: 'By hand' }).click();
	const list = page.getByRole('tablist', { name: 'Files' });
	const row = page.locator('.kit-tabs-scroll', { has: list }).last();
	const fades = () =>
		row.evaluate((el) =>
			['--fade-start', '--fade-end'].map((side) => parseFloat(getComputedStyle(el).getPropertyValue(side)) > 0)
		);
	await expect.poll(fades).toEqual([false, true]);
	await list.getByRole('tab', { name: 'kit.css' }).click();
	await expect.poll(fades).toEqual([true, false]);
	// The marker is painted behind the tab only if its box is as wide as all tabs together.
	const [marker, last] = await Promise.all([
		list.locator('.kit-tabs-indicator').boundingBox(),
		list.getByRole('tab', { name: 'kit.css' }).boundingBox()
	]);
	expect(marker!.x + marker!.width).toBeGreaterThanOrEqual(last!.x + last!.width);
});

test('no component keeps an English word of its own, or an app in another language could not change it', () => {
	const own = readdirSync('src/lib/ui')
		.filter((file) => file.endsWith('.svelte'))
		.filter((file) =>
			/aria-label="[A-Z]|(?:[lL]abel|placeholder|empty|prompt|Error) = ['`][A-Za-z]/.test(readFileSync(join('src/lib/ui', file), 'utf8'))
		);
	expect(own).toEqual([]);
});
