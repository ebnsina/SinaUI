import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/docs/data-table');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
});

const table = (page: Page, name: string) => page.locator('.kit-table', { has: page.getByRole('table', { name }) });
const first = (page: Page, name: string) => table(page, name).locator('tbody th').allTextContents();

test('a heading sorts both ways, says so, and only a click moves the rows', async ({ page }) => {
	const books = table(page, 'Books');
	const written = books.getByRole('columnheader', { name: 'Written' });
	await expect(written).toHaveAttribute('aria-sort', 'descending');
	const title = books.getByRole('columnheader', { name: 'Title' });
	/** Sorts, and looks in the same step whether a row is on its way. */
	const travels = (detail: number) =>
		title.getByRole('button').evaluate(async (button, detail) => {
			button.dispatchEvent(new MouseEvent('click', { bubbles: true, detail }));
			await new Promise(requestAnimationFrame);
			await new Promise(requestAnimationFrame);
			return button.closest('table')!.querySelector('tbody')!.getAnimations({ subtree: true })
				.some(({ effect }) => (effect as KeyframeEffect).target instanceof HTMLTableRowElement);
		}, detail);
	expect(await travels(1)).toBe(true);
	await expect(title).toHaveAttribute('aria-sort', 'ascending');
	await expect(written).not.toHaveAttribute('aria-sort');
	const sorted = ['Algebra', 'Book of Fixed Stars', 'Book of Optics', 'Ingenious Mechanical Devices', 'The Canon of Medicine'];
	expect(await first(page, 'Books')).toEqual(sorted);
	await expect(books.getByRole('status').last()).toContainText('Title ascending');
	expect(await travels(0)).toBe(false);
	expect(await first(page, 'Books')).toEqual(sorted.reverse());
});

test('rows are chosen one by one, with Shift, all at once, and cleared', async ({ page }) => {
	const books = table(page, 'Books');
	const all = books.getByRole('checkbox', { name: 'Select all' });
	const status = books.getByRole('status').last();
	await expect(all).toHaveAttribute('aria-checked', 'mixed');
	await books.getByRole('button', { name: 'Clear' }).click();
	await expect(all).toHaveAttribute('aria-checked', 'false');
	await expect(status).toContainText('5 rows');
	await books.getByRole('checkbox', { name: 'Select The Canon of Medicine' }).click();
	await books.getByRole('checkbox', { name: 'Select Algebra' }).click({ modifiers: ['Shift'] });
	await expect(status).toContainText('4 of 5 selected');
	await all.click();
	await expect(status).toContainText('5 of 5 selected');
	await expect(all).toHaveAttribute('aria-checked', 'true');

	await all.focus();
	await books.getByRole('checkbox', { name: 'Select Ingenious' }).focus();
	await page.keyboard.press('ArrowDown');
	await expect(books.getByRole('checkbox', { name: 'Select The Canon' })).toBeFocused();
	await page.keyboard.press('Space');
	await expect(status).toContainText('4 of 5 selected');
});

test('search goes back to the first page, ignores accents and has a way out', async ({ page }) => {
	const scholars = table(page, 'Scholars');
	await scholars.getByRole('navigation').getByText('4', { exact: true }).click();
	expect(await first(page, 'Scholars')).toEqual(['Ibn al-Nafis']);
	await expect(scholars.locator('[aria-current]')).toHaveText('4');
	const search = page.getByLabel('Find a scholar');
	await search.fill('astronomy');
	expect(await first(page, 'Scholars')).toEqual(['al-Farghani', 'al-Battani', 'al-Sufi', 'al-Biruni', 'al-Zarqali']);
	await search.fill('ṣūfī');
	expect(await first(page, 'Scholars')).toEqual(['al-Sufi']);
	await search.fill('nobody');
	await page.getByRole('button', { name: 'Show everyone' }).click();
	expect(await first(page, 'Scholars')).toHaveLength(5);
});

test('ten thousand rows draw only what is in view, and all of them can be reached', async ({ page }) => {
	const shelf = table(page, 'Manuscripts');
	const scroller = shelf.getByRole('region', { name: 'Manuscripts' });
	await scroller.scrollIntoViewIfNeeded();
	await expect(shelf.getByRole('table')).toHaveAttribute('aria-rowcount', '10001');
	expect(await shelf.locator('tbody tr').count()).toBeLessThan(40);
	await expect
		.poll(async () => {
			await scroller.evaluate((el) => el.scrollTo(0, el.scrollHeight));
			return (await first(page, 'Manuscripts')).at(-1);
		})
		.toBe('MS-10000');
	expect(await shelf.locator('tbody tr').count()).toBeLessThan(40);
	// The headings stay on top.
	const [head, frame] = await Promise.all([shelf.locator('thead th').first().boundingBox(), scroller.boundingBox()]);
	expect(Math.abs(head!.y - frame!.y)).toBeLessThan(1);
	await shelf.getByRole('checkbox', { name: 'Select all' }).click();
	await expect(shelf.getByRole('status').last()).toContainText('10,000 of 10,000 selected');
});

test('rows from a server: placeholders, then pages, sorting and a search that waits', async ({ page }) => {
	const stars = table(page, 'Stars');
	await expect(stars.getByRole('rowheader')).toHaveCount(4);
	await stars.getByRole('button', { name: 'Magnitude' }).click();
	await expect(stars).toHaveAttribute('aria-busy', 'true');
	// The old rows stay while the new ones load.
	await expect(stars.getByRole('rowheader')).toHaveCount(4);
	await expect(stars.getByRole('rowheader').first()).toHaveText('Algol');
	await page.getByLabel('Find a star').pressSequentially('al');
	await expect(stars.getByRole('status').last()).toContainText('5 rows');
	await page.getByLabel('Find a star').fill('zzz');
	await expect(stars.getByText('No star has that name')).toBeVisible();
});

test('on a phone the table scrolls inside its frame, and the first column stays', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 740 });
	const scroller = table(page, 'Books').getByRole('region', { name: 'Books' });
	await expect(scroller).toHaveAttribute('tabindex', '0');
	const left = () => scroller.evaluate((el) => {
		el.scrollTo(200, 0);
		return Math.round(el.querySelector('tbody th')!.getBoundingClientRect().left - el.getBoundingClientRect().left);
	});
	// It fades on the side with more to see.
	const fade = () => scroller.evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue('--fade-end')) > 0);
	await expect.poll(fade).toBe(true);
	expect(await left()).toBe(0);
	await scroller.evaluate((el) => el.scrollTo(el.scrollWidth, 0));
	await expect.poll(fade).toBe(false);
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('a row added to the same list shows at once', async ({ page }) => {
	const scholars = table(page, 'Scholars');
	await page.getByRole('searchbox', { name: 'Find a scholar' }).fill('Omar Khayyam');
	await scholars.getByRole('button', { name: 'Add this scholar' }).click();
	await expect(scholars.locator('tbody')).toContainText('Not known');
});

test('a row opens from a click anywhere in it, or its first cell on the keyboard', async ({ page }) => {
	const loans = table(page, 'Loans');
	await loans.getByRole('cell', { name: 'January 12' }).click();
	const sheet = page.getByRole('dialog', { name: 'Algebra' });
	await expect(sheet).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(sheet).toHaveCount(0);

	const button = loans.getByRole('button', { name: 'Book of Optics' });
	await button.focus();
	await page.keyboard.press('Enter');
	const optics = page.getByRole('dialog', { name: 'Book of Optics' });
	await expect(optics).toBeVisible();
	if (page.viewportSize()!.width > 900) expect((await optics.boundingBox())!.width).toBeGreaterThan(600);
	await page.keyboard.press('Escape');
	await expect(optics).toHaveCount(0);
	await expect(button).toBeFocused();
});

test('choosing how many rows a page has keeps the rows people were at', async ({ page }) => {
	const scholars = table(page, 'Scholars');
	await scholars.getByRole('link', { name: '3', exact: true }).or(scholars.getByRole('button', { name: '3', exact: true })).click();
	await expect(scholars.locator('tbody th').first()).toHaveText('Ibn Sina');
	await scholars.getByRole('combobox', { name: 'Rows per page' }).click();
	await page.getByRole('option', { name: '10' }).click();
	await expect(scholars.locator('tbody th')).toHaveCount(6);
	await expect(scholars.locator('tbody th').first()).toHaveText('Ibn Sina');
	await page.getByLabel('Find a scholar').fill('sufi');
	await expect(scholars.getByText('Rows per page')).toHaveCount(0);
});

test('on a phone, the message in an empty table is all in view', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 740 });
	await page.getByLabel('Find a scholar').fill('nobody');
	const frame = (await table(page, 'Scholars').getByRole('region', { name: 'Scholars' }).boundingBox())!;
	const message = (await table(page, 'Scholars').locator('.empty > *').boundingBox())!;
	expect(message.x).toBeGreaterThanOrEqual(frame.x);
	expect(message.x + message.width).toBeLessThanOrEqual(frame.x + frame.width + 1);
});

test('on a phone, the first column stays on the right in a right-to-left page', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 740 });
	await page.evaluate(() => (document.documentElement.dir = 'rtl'));
	const off = await table(page, 'Books').getByRole('region', { name: 'Books' }).evaluate((el) => {
		el.scrollTo(-200, 0);
		const name = el.querySelector('tbody th')!.getBoundingClientRect();
		return Math.round(el.getBoundingClientRect().right - name.right);
	});
	// The boxes for choosing rows scroll away; the names stay at the edge.
	expect(off).toBe(0);
});
