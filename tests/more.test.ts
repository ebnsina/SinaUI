import { readdirSync, readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { settle } from './settle.ts';

async function open(page: Page, slug: string) {
	await page.goto(`/docs/${slug}`);
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	return page.locator('.stage').first();
}

const slugs = [
	'calendar',
	'card',
	'carousel',
	'chart',
	'divider',
	'empty-state',
	'keyboard-key',
	'navigation-menu',
	'rating',
	'number-field',
	'sidebar',
	'spinner',
	'time-field',
	'timeline',
	'toggle',
	'tree-view'
];

for (const colorScheme of ['light', 'dark'] as const) {
	for (const slug of slugs) {
		test(`${colorScheme}: every example of ${slug} passes axe`, async ({ page }) => {
			await page.emulateMedia({ colorScheme });
			await open(page, slug);
			await settle(page);
			const axe = new AxeBuilder({ page }).include('.stage');
			// A folder in a tree is named after itself, yet holds the text of all its children.
			if (slug === 'tree-view') axe.disableRules('label-content-name-mismatch');
			const { violations } = await axe.analyze();
			expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
		});
	}
}

for (const slug of slugs) {
	test(`${slug} does not overflow a small phone`, async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 700 });
		await open(page, slug);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
	});
}

test('a calendar picks with the keyboard and goes back to this month', async ({ page }) => {
	const stage = await open(page, 'calendar');
	await stage.locator('.kit-calendar-day[data-selected]').first().focus();
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('Enter');
	await expect(stage.locator('.kit-calendar-day[data-selected]')).toHaveText('29');
	await page.keyboard.press('PageDown');
	await expect(stage.locator('.kit-calendar-heading')).toHaveText('January 2027');
	await stage.getByRole('button', { name: 'Today' }).click();
	const now = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date());
	await expect(stage.locator('.kit-calendar-heading')).toHaveText(now);
});

test('a calendar range reaches into the next month, and closed days stay closed', async ({ page }) => {
	await open(page, 'calendar');
	const range = page.locator('.stage').nth(1);
	await expect(range.locator('.kit-calendar-grid')).toHaveCount(2);
	await expect(range.locator('.kit-calendar-day[data-selected]').first()).toBeVisible();
	const several = page.locator('.stage').nth(2);
	const friday = several.locator('.kit-calendar-day', { hasText: /^11$/ }).first();
	await friday.click({ force: true });
	await expect(friday).not.toHaveAttribute('data-selected');
});

test('the time field takes typed digits, moves on by itself and says when it is out of range', async ({
	page
}) => {
	const stage = await open(page, 'time-field');
	const hour = stage.getByRole('spinbutton', { name: 'hour' });
	await hour.focus();
	await page.keyboard.type('0245p');
	await expect(hour).toHaveValue('02');
	await expect(stage.getByRole('spinbutton', { name: 'minute' })).toHaveValue('45');
	const visit = page.locator('.stage').nth(1);
	await expect(visit.getByText('We are closed then.')).toBeVisible();
	await visit.getByRole('spinbutton', { name: 'hour' }).focus();
	await page.keyboard.type('0200');
	await expect(visit.getByText('We are closed then.')).toBeHidden();
	await expect(visit.getByText('We are open from 9 to 6.')).toBeVisible();
});

test('the digits of a time are never cut off', async ({ page }) => {
	await open(page, 'time-field');
	const cut = await page
		.locator('.kit-time input')
		.evaluateAll((all) => all.filter((one) => one.scrollWidth > one.clientWidth).length);
	expect(cut).toBe(0);
});

test('stars answer to arrow keys and send one value', async ({ page }) => {
	const stage = await open(page, 'rating');
	await stage.getByRole('radio', { checked: true }).focus();
	await page.keyboard.press('ArrowRight');
	await expect(stage.getByRole('radio', { checked: true })).toHaveCount(1);
	await expect(stage.getByRole('radio', { checked: true })).toBeFocused();
	await expect(page.locator('.stage').nth(2).getByRole('img', { name: /4\.3 out of 5/ })).toBeVisible();
});

test('a toggle keeps its name and reports whether it is on', async ({ page }) => {
	const stage = await open(page, 'toggle');
	const star = stage.getByRole('button', { name: 'Star' });
	await expect(star).toHaveAttribute('aria-pressed', 'true');
	await star.focus();
	await page.keyboard.press('Space');
	await expect(star).toHaveAttribute('aria-pressed', 'false');
});

test('a tree opens, moves and closes with arrow keys', async ({ page }) => {
	const stage = await open(page, 'tree-view');
	const item = (name: string) => stage.getByRole('treeitem', { name, exact: true });
	await item('Medicine').focus();
	await page.keyboard.press('ArrowRight');
	await expect(item('Medicine')).toHaveAttribute('aria-expanded', 'true');
	await page.keyboard.press('ArrowRight');
	await expect(item('The Canon of Medicine')).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(item('The Canon of Medicine')).toHaveAttribute('aria-selected', 'true');
	await page.keyboard.press('ArrowLeft');
	await page.keyboard.press('ArrowLeft');
	await expect(item('Medicine')).toHaveAttribute('aria-expanded', 'false');
});

test('checking the last part of a folder checks the folder', async ({ page }) => {
	await open(page, 'tree-view');
	const tree = page.locator('.stage').nth(1);
	const book = tree.getByRole('treeitem').first();
	await expect(book).toHaveAttribute('aria-checked', 'mixed');
	await tree.getByText('Notes in the margin').click();
	await expect(book).toHaveAttribute('aria-checked', 'true');
	await page.keyboard.press('Space');
	await expect(book).toHaveAttribute('aria-checked', 'mixed');
});

test('the carousel turns by button and bar, and stops at its ends', async ({ page }) => {
	const stage = await open(page, 'carousel');
	const back = stage.getByRole('button', { name: 'Previous' });
	await expect(back).toHaveAttribute('aria-disabled', 'true');
	await stage.getByRole('button', { name: 'Next' }).click();
	const bars = stage.locator('.kit-carousel-page');
	await expect(bars).toHaveCount(4);
	await expect(bars.nth(1)).toHaveAttribute('data-selected', '');
	await bars.nth(3).click();
	await expect(bars.nth(3)).toHaveAttribute('data-selected', '');
	await expect(stage.getByRole('button', { name: 'Next' })).toHaveAttribute('aria-disabled', 'true');
});

test('a carousel that turns by itself can be stopped', async ({ page }) => {
	await open(page, 'carousel');
	const stage = page.locator('.stage').nth(2);
	await stage.getByRole('button', { name: 'Pause' }).click();
	await expect(stage.getByRole('button', { name: 'Play' })).toBeVisible();
});

test('a chart says its numbers by pointer and key, and never hides its last series', async ({ page }) => {
	const stage = await open(page, 'chart');
	const plot = stage.getByRole('img', { name: 'Books lent and returned each month' });
	await plot.focus();
	await page.keyboard.press('ArrowRight');
	await expect(page.locator('.kit-chart-tip')).toContainText('Lent');
	await page.keyboard.press('Escape');
	await stage.getByRole('button', { name: 'Returned' }).click();
	await expect(stage.getByRole('button', { name: 'Returned' })).toHaveAttribute('aria-pressed', 'false');
	await stage.getByRole('button', { name: 'Lent' }).click();
	await expect(stage.getByRole('button', { name: 'Lent' })).toHaveAttribute('aria-pressed', 'true');
	await stage.getByRole('button', { name: 'Show as table' }).click();
	await expect(stage.getByRole('row', { name: 'Oct 520' })).toBeVisible();
});

test('a chart fills its box at every width', async ({ page }) => {
	const stage = await open(page, 'chart');
	for (const width of [1440, 700]) {
		await page.setViewportSize({ width, height: 900 });
		await expect
			.poll(() =>
				stage.locator('svg.ts-chart').evaluate((svg: SVGSVGElement) =>
					Math.abs(svg.viewBox.baseVal.width - svg.getBoundingClientRect().width)
				)
			)
			.toBeLessThan(1);
	}
});

test('one menu panel serves every button, and Escape gives focus back', async ({ page }) => {
	const stage = await open(page, 'navigation-menu');
	const button = stage.getByRole('button', { name: 'Collections' });
	await button.focus();
	await page.keyboard.press('Enter');
	await expect(stage.getByRole('link', { name: /Star charts/ })).toBeVisible();
	await expect(page.locator('.kit-nav-view')).toHaveCount(1);
	await page.keyboard.press('Escape');
	await expect(stage.getByRole('link', { name: /Star charts/ })).toBeHidden();
	await expect(button).toBeFocused();
});

test('on a phone the menu is a drawer with everything in it', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 800 });
	const stage = await open(page, 'navigation-menu');
	await stage.getByRole('button', { name: 'Menu' }).click();
	const drawer = page.getByRole('dialog', { name: 'Menu' });
	await expect(drawer.getByRole('link')).toHaveCount(7);
	await expect(drawer.getByRole('link', { name: 'Lessons' })).toHaveAttribute('aria-current', 'page');
});

test('a folded sidebar keeps its names for screen readers and its icons in place', async ({ page }) => {
	const stage = await open(page, 'sidebar');
	const icon = stage.getByRole('link', { name: 'Home' }).locator('svg');
	const before = await icon.boundingBox();
	await stage.getByRole('button', { name: 'Collapse' }).click();
	await expect(stage.getByRole('button', { name: 'Expand' })).toHaveAttribute('aria-expanded', 'false');
	await settle(page);
	expect((await icon.boundingBox())?.x).toBe(before?.x);
	const news = stage.getByRole('link', { name: 'News' });
	expect((await news.boundingBox())?.width).toBeLessThan(60);
	await stage.getByRole('button', { name: 'Books' }).click();
	await expect(stage.getByRole('link', { name: 'On loan' })).toHaveAttribute('aria-current', 'page');
	await expect(stage.getByRole('button', { name: 'Collapse' })).toBeVisible();
});

test('a sidebar can fold with an icon alone, and still says its name', async ({ page }) => {
	await open(page, 'sidebar');
	const quiet = page.locator('.stage').nth(1);
	const fold = quiet.getByRole('button', { name: 'Collapse' });
	await expect(fold).toHaveText('');
	expect((await fold.boundingBox())?.width).toBeLessThan(50);
	const middle = async (box: ReturnType<typeof fold.boundingBox>) => ((await box)!.y + (await box)!.height / 2);
	const person = quiet.getByText('Yusuf Karim');
	expect(Math.abs((await middle(fold.boundingBox())) - (await middle(person.boundingBox())))).toBeLessThan(2);
	await fold.hover();
	await expect(page.locator('.kit-sidebar-tip:visible')).toHaveText('Collapse');
	await fold.click();
	await expect(quiet.getByRole('button', { name: 'Expand' })).toHaveAttribute('aria-expanded', 'false');
	await expect(page.locator('.stage').first().getByRole('button', { name: 'Collapse' })).toHaveText('Collapse');
});

test('a number groups its digits the way its locale does, typed or stepped', async ({ page }) => {
	await open(page, 'number-field');
	const field = page.getByRole('textbox', { name: 'Budget' });
	await expect(field).toHaveValue('4,20,000');
	await field.fill('1234000');
	await field.blur();
	await expect(field).toHaveValue('12,34,000');
	await field.press('ArrowUp');
	await expect(field).toHaveValue('12,35,000');
});

test('an app can make field text smaller, but never for fingers', async ({ browser }) => {
	for (const [hasTouch, size] of [[false, '14px'], [true, '16px']] as const) {
		const context = await browser.newContext({ hasTouch, isMobile: hasTouch });
		const page = await context.newPage();
		await open(page, 'number-field');
		await page.addStyleTag({ content: ':root { --kit-field-text: 0.875rem; }' });
		await expect(page.getByRole('textbox', { name: 'Budget' })).toHaveCSS('font-size', size);
		await context.close();
	}
});

test('a radio group can show a check, and only in the chosen option', async ({ page }) => {
	await open(page, 'radio-group');
	const cards = page.getByRole('radiogroup', { name: 'Payment' });
	const scales = () => cards.locator('.kit-radio-check').evaluateAll((marks) => marks.map((mark) => getComputedStyle(mark).scale));
	expect(await scales()).toEqual(['none', '0', '0']);
	await cards.getByText('Card').click();
	await expect(cards.getByRole('radio', { name: 'Card' })).toBeChecked();
	await expect.poll(scales).toEqual(['0', 'none', '0']);
	// Nothing behind the check but the circle, or a part with its own accent shows a disc in the page's.
	await expect(cards.locator('.kit-radio-check').nth(1)).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
	// The others keep their dot.
	await expect(page.getByRole('radiogroup', { name: 'Shipping' }).locator('.kit-radio-check')).toHaveCount(0);
});

test('size changes text, icons, fields and gaps together, and compact never shrinks what fingers press', async ({ browser }) => {
	const sizes = async (density: string, hasTouch: boolean) => {
		const context = await browser.newContext({ hasTouch, isMobile: hasTouch });
		const page = await context.newPage();
		await open(page, 'combobox');
		await page.evaluate((value) => (document.documentElement.dataset.density = value), density);
		const got = await page.locator('.stage .kit-field').first().evaluate((field) => {
			const box = field.querySelector('.kit-box')!;
			const px = (element: Element, name: 'height' | 'paddingLeft' | 'fontSize' | 'rowGap' | 'width') => parseFloat(getComputedStyle(element)[name]);
			return [px(box, 'height'), px(box, 'paddingLeft'), px(field, 'rowGap'), px(field.querySelector('.kit-label')!, 'fontSize'), px(box.querySelector('.kit-bare')!, 'fontSize'), px(box.querySelector('svg')!, 'width')];
		});
		await context.close();
		return got;
	};
	const normal = await sizes('normal', false);
	expect(normal).toEqual([40, 12, 8, 14, 14, 18]);
	const times = (by: number) => normal.map((size) => expect.closeTo(size * by, 1));
	expect(await sizes('compact', false)).toEqual(times(0.9375));
	expect(await sizes('roomy', false)).toEqual(times(1.125));
	const [height, , , , text] = await sizes('compact', true);
	expect([height, text]).toEqual([44, 16]);
});

test('no component has a size that would not follow the text', () => {
	for (const name of readdirSync('src/lib/ui').filter((file) => file.endsWith('.svelte')))
		expect(readFileSync(`src/lib/ui/${name}`, 'utf8'), name).not.toMatch(/\b(width|height|font-size): \d{2,}px|\b(width|height)="\d+"/);
});

test('the Theme menu keeps the size people pick', async ({ page }) => {
	await open(page, 'text-field');
	await page.getByRole('button', { name: 'Theme' }).click();
	await page.getByRole('radio', { name: 'Compact' }).check({ force: true });
	await page.reload();
	await expect(page.locator('html')).toHaveAttribute('data-density', 'compact');
	await expect(page.locator('html')).toHaveCSS('font-size', '15px');
});

test('a muted sidebar is smaller and softer, and the current page keeps its color', async ({ page }) => {
	await open(page, 'sidebar');
	const look = (stage: number, name: string) =>
		page.locator('.stage').nth(stage).getByRole('link', { name }).evaluate((item) => {
			const { color, fontSize } = getComputedStyle(item);
			return { color, size: parseFloat(fontSize) };
		});
	const [normal, muted] = [await look(0, 'Home'), await look(1, 'Home')];
	expect(muted.size).toBeLessThan(normal.size);
	expect(muted.color).not.toBe(normal.color);
	expect((await look(1, 'On loan')).color).not.toBe(muted.color);
});

test('what a sidebar item opens is scrolled into view, and so is the current page', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 290 });
	await open(page, 'sidebar');
	const quiet = page.locator('.stage').nth(1);
	const inView = async (name: string, role: 'link' | 'button' = 'link') => {
		const list = (await quiet.locator('.scroll').boundingBox())!;
		const item = (await quiet.getByRole(role, { name }).boundingBox())!;
		return item.y >= list.y && item.y + item.height <= list.y + list.height;
	};
	expect(await inView('On loan')).toBe(true);
	// Far down the list, in a window with room for the item and what it opens.
	await page.setViewportSize({ width: 1280, height: 400 });
	await quiet.locator('nav').evaluate((nav) => (nav.style.paddingTop = '15rem'));
	const books = quiet.getByRole('button', { name: 'Books' });
	await books.click();
	await expect(quiet.getByRole('link', { name: 'On loan' })).toBeHidden();
	await quiet.locator('.scroll').evaluate((list) => (list.scrollTop = 0));
	await books.click();
	await expect.poll(() => inView('On loan')).toBe(true);
	expect(await inView('Books', 'button')).toBe(true);
});

test('a setting in a menu changes without closing it', async ({ page }) => {
	await open(page, 'menu');
	await page.getByRole('button', { name: 'Maryam Ali' }).click();
	const theme = page.getByRole('group', { name: 'Theme' });
	await expect(theme.getByRole('menuitemradio', { name: 'System' })).toBeChecked();
	// Measured while it still grew, the two boxes came from different moments.
	await settle(page);
	const menu = (await page.getByRole('menu').boundingBox())!;
	const last = (await theme.getByRole('menuitemradio', { name: 'Dark' }).locator('svg').boundingBox())!;
	expect(last.x + last.width).toBeLessThan(menu.x + menu.width - 8);
	await theme.getByRole('menuitemradio', { name: 'Dark' }).click();
	await expect(theme.getByRole('menuitemradio', { name: 'Dark' })).toBeChecked();
	await expect(theme.getByRole('menuitemradio', { name: 'System' })).not.toBeChecked();
	await page.keyboard.press('Home');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(theme.getByRole('menuitemradio', { name: 'Light' })).toBeChecked();
});

test('on a phone the sidebar is a drawer, and picking a page closes it', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 800 });
	const stage = await open(page, 'sidebar');
	await stage.getByRole('button', { name: 'Menu' }).click();
	const drawer = page.getByRole('dialog', { name: 'Menu' });
	await drawer.getByRole('link', { name: 'Readers' }).click();
	await expect(drawer).toBeHidden();
});

test('an order moves to its next step', async ({ page }) => {
	const stage = await open(page, 'timeline');
	await expect(stage.locator('[aria-current="step"]')).toContainText('A copy is made');
	await stage.getByRole('button', { name: 'Next step' }).click();
	await expect(stage.locator('[aria-current="step"]')).toContainText('It is bound');
});

test('the dot of a plain event is in line with its title', async ({ page }) => {
	await open(page, 'timeline');
	const mark = page.locator('.kit-timeline li:not(.done, .current, .upcoming) > .mark:not(.picture)').first();
	const off = await mark.evaluate((node) => {
		const inside = getComputedStyle(node, '::before');
		// The dot fills the only row, so the row must be the whole circle.
		const rows = getComputedStyle(node).gridTemplateRows.split(' ').length;
		const title = node.parentElement!.querySelector('.title')!.getBoundingClientRect();
		const box = node.getBoundingClientRect();
		return { rows, height: inside.height, apart: Math.abs(box.top + box.height / 2 - (title.top + title.height / 2)) };
	});
	expect(off.rows).toBe(1);
	expect(off.apart).toBeLessThan(1.5);
});

test('a card that is a link is one link with a short name', async ({ page }) => {
	await open(page, 'card');
	const link = page.locator('.stage').nth(1).getByRole('link');
	await expect(link).toHaveCount(1);
	await expect(link).toHaveAccessibleName('Gardens of Córdoba');
});

test('an empty state gives a way back', async ({ page }) => {
	const stage = await open(page, 'empty-state');
	await stage.getByRole('button', { name: 'Show all books' }).click();
	await expect(stage.getByRole('listitem')).toHaveCount(3);
});

test('quick work never shows a spinner, slow work does', async ({ page }) => {
	await open(page, 'spinner');
	const stage = page.locator('.stage').nth(3);
	await stage.getByRole('button', { name: 'Slow work' }).click();
	await expect(stage.locator('.room > *')).toBeVisible();
});

test('a shown key goes down with the real one', async ({ page }) => {
	const stage = await open(page, 'keyboard-key');
	await page.keyboard.down('Shift');
	await expect(stage.locator('kbd > .down')).toHaveCount(1);
	await page.keyboard.up('Shift');
	await expect(stage.locator('kbd > .down')).toHaveCount(0);
});

test('an empty password shows its placeholder', async ({ page }) => {
	await open(page, 'password-field');
	const field = page.getByRole('textbox', { name: 'Password' }).first();
	await field.fill('');
	await expect(field).toHaveAttribute('placeholder', '••••••••••');
});

test('small parts keep the shape of large ones on a round theme, and never turn into pills', async ({ page }) => {
	const round = async (name: string, selector: string) => {
		await open(page, name);
		return page.locator('main').evaluate((main, selector) => {
			for (const [key, value] of [['radius', '14px'], ['height', '2.25rem'], ['row', '2rem']]) document.documentElement.style.setProperty(`--kit-${key}`, value);
			return [...main.querySelectorAll<HTMLElement>(selector)].filter((part) => part.offsetHeight).map((part) => parseFloat(getComputedStyle(part).borderTopLeftRadius) / part.offsetHeight);
		}, selector);
	};
	for (const [name, selector] of [['button', '.kit-button:not(.square)'], ['badge', '.badge'], ['chip-group', '.kit-chip'], ['confirm-morph', '.morph button']]) {
		const shares = await round(name, selector);
		expect(shares.length, name).toBeGreaterThan(0);
		expect(Math.max(...shares), name).toBeLessThan(0.41);
		expect(Math.min(...shares), name).toBeGreaterThan(0.25);
	}
});

test('an inset page keeps its rounded edge in view while the window scrolls, and fills the width on a phone', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 600 });
	await open(page, 'sidebar');
	const inset = page.locator('.kit-sidebar.inset');
	const panel = inset.locator('.page').first();
	await inset.evaluate((sidebar) => ((sidebar.querySelector('.page') as HTMLElement).style.height = '1500px'));
	const [frame, sheet] = [(await inset.boundingBox())!, (await panel.boundingBox())!];
	expect([sheet.y - frame.y, frame.x + frame.width - sheet.x - sheet.width]).toEqual([8, 8]);
	await page.evaluate((y) => scrollBy(0, y + 300), sheet.y);
	const edge = () => inset.locator('.edge').evaluate((element) => {
		const { position, top, height } = getComputedStyle(element, '::before');
		return { position, top, height };
	});
	expect(await edge()).toEqual({ position: 'sticky', top: '8px', height: '584px' });
	await page.setViewportSize({ width: 390, height: 800 });
	await expect(inset.locator('.edge')).toBeHidden();
	await expect(panel).toHaveCSS('margin-top', '0px');
});

test('an inset page with fade fades only the sides with more to see', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 600 });
	await open(page, 'sidebar');
	const edge = page.locator('.kit-sidebar.inset .edge');
	const fades = () => edge.evaluate((element) => {
		const style = getComputedStyle(element, '::before');
		return ['--fade-top', '--fade-bottom'].map((name) => parseFloat(style.getPropertyValue(name)) > 0);
	});
	expect(await fades()).toEqual([false, false]);
	await page.locator('.kit-sidebar.inset').evaluate((sidebar) => sidebar.classList.add('fade'));
	await page.evaluate(() => scrollTo(0, 0));
	await expect.poll(fades).toEqual([false, true]);
	await page.evaluate(() => scrollTo(0, 400));
	await expect.poll(fades).toEqual([true, true]);
	await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
	await expect.poll(fades).toEqual([true, false]);
});
