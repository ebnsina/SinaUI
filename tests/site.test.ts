import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { brand } from '../src/lib/brand.ts';
import { themeTokens } from '../src/lib/docs/theming.ts';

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
			file.endsWith('.svelte') && !['FieldMessage.svelte', 'GlidingHeight.svelte'].includes(file)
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
	for (const path of ['/', '/docs/morph-select', '/docs/install', '/docs/theming', '/docs/ai']) {
		test(`${colorScheme}: ${path} passes axe and fits a phone`, async ({ page }) => {
			await page.emulateMedia({ colorScheme });
			await page.goto(path);
			// Tab contrast is measured in components.test.ts: axe can't see clip-path.
			const { violations } = await new AxeBuilder({ page }).exclude('.kit-tabs-list').analyze();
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
	await page.getByRole('combobox', { name: 'Thread' }).click();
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
			['.kit-tabs-list', '.kit-tab', 3],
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

test('landing page: centered titles, tinted sections, one left edge, even space in the demo card', async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/');
	const look = await page.evaluate(() => {
		const box = (query: string) => document.querySelector(query)!.getBoundingClientRect();
		const bands = [...document.querySelectorAll('main section, footer')];
		const bench = box('.bench');
		return {
			titles: [...document.querySelectorAll('main section > h2')].map((h) => getComputedStyle(h).textAlign),
			colors: bands.map((band) => getComputedStyle(band).backgroundColor),
			lefts: [box('.reasons').left, box('.steps').left, box('footer a').left],
			top: box('.bench .kit-tabs-list').top - bench.top,
			bottom: bench.bottom - box('.bench .kit-number').bottom
		};
	});
	expect(new Set(look.titles)).toEqual(new Set(['center']));
	look.colors.slice(1).forEach((color, i) => expect(color).not.toBe(look.colors[i]));
	expect(new Set(look.lefts).size).toBe(1);
	expect(Math.abs(look.top - look.bottom)).toBeLessThan(2);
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
			expect(rings, name).toEqual(['2px rgb(17, 17, 17) 2px']);
		}
	});

test('each button variant has its own section, and the list on the right follows the page', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/docs/button');
	const list = page.getByRole('navigation', { name: 'On this page' });
	await expect(list.getByRole('link')).toHaveText([
		'Example', 'Outline', 'Soft', 'Ghost', 'Link', 'With an icon', 'Sizes', 'Waiting', 'Disabled', 'Props', 'Keyboard', 'Source'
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
	const height = () => block.evaluate((element) => element.clientHeight);
	/** Presses the button and collects every height the block passes through. */
	const press = async (name: string) => {
		const heights = block.evaluate(async (element) => {
			const seen: number[] = [];
			await new Promise((resolve) => element.addEventListener('click', resolve, { once: true }));
			const start = performance.now();
			while (performance.now() - start < 700) {
				seen.push(element.clientHeight);
				await new Promise(requestAnimationFrame);
			}
			return seen;
		});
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
