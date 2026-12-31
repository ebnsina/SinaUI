import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { settle } from './settle.ts';

test.beforeEach(async ({ page }) => {
	await page.goto('/docs');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
});

/** Waits for running transitions, so colors and sizes are final. */
async function expectAccessible(page: Page) {
	await settle(page);
	// axe ignores clip-path and sees the mark over every tab; their contrast has its own test.
	const marked = ['.kit-tabs-list', '.kit-segments'];
	// A folder in a tree is named after itself, yet holds the text of all its children.
	const trees = '.kit-tree';
	const { violations } = await [...marked, trees]
		.reduce((axe, selector) => axe.exclude(selector), new AxeBuilder({ page }))
		.analyze();
	if (await page.locator(trees).count()) {
		const tree = new AxeBuilder({ page }).include(trees).disableRules('label-content-name-mismatch');
		violations.push(...(await tree.analyze()).violations);
	}
	for (const selector of marked) {
		if (!(await page.locator(selector).count())) continue;
		const tabs = await new AxeBuilder({ page })
			.include(selector)
			.disableRules('color-contrast')
			.analyze();
		violations.push(...tabs.violations);
	}
	expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
}

/** One test per state: each scans the whole page, which is slow on a busy machine. */
const states: Record<string, (page: Page) => Promise<void>> = {
	'at rest': async () => {},
	'with a list open': async (page) => {
		await page.getByRole('combobox', { name: 'Script' }).click();
		await expect(page.getByRole('listbox')).toBeVisible();
	},
	'while asking to confirm': async (page) => {
		await page.getByRole('button', { name: 'Delete chapter' }).click();
		await expect(page.getByRole('button', { name: 'Cancel' })).toBeFocused();
	},
	'with a message showing': async (page) => {
		await page.getByRole('button', { name: 'Show a message' }).click();
		await expect(page.getByText('Chapter saved', { exact: true }).first()).toBeVisible();
	},
	'with a dialog open': async (page) => {
		await page.getByRole('button', { name: 'Rename chapter' }).click();
		await expect(page.getByRole('dialog')).toBeVisible();
	}
};

for (const colorScheme of ['light', 'dark'] as const) {
	for (const [state, open] of Object.entries(states)) {
		test(`${colorScheme}: ${state}, the page passes axe`, async ({ page }) => {
			await page.emulateMedia({ colorScheme });
			await open(page);
			await expectAccessible(page);
		});
	}
}

for (const colorScheme of ['light', 'dark'] as const) {
	test(`${colorScheme}: tab text has at least 4.5:1 contrast`, async ({ page }) => {
		await page.emulateMedia({ colorScheme });
		await settle(page);
		const ratios = await page.evaluate(() => {
			const context = document.createElement('canvas').getContext('2d')!;
			const luminance = (color: string) => {
				context.fillStyle = color;
				context.fillRect(0, 0, 1, 1);
				const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((channel) => {
					const c = channel / 255;
					return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
				});
				return 0.2126 * r + 0.7152 * g + 0.0722 * b;
			};
			const style = (selector: string) => getComputedStyle(document.querySelector(selector)!);
			const ratio = (a: string, b: string) => {
				const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
				return (high + 0.05) / (low + 0.05);
			};
			return [
				ratio(
					style('.kit-tab:not([data-selected])').color,
					style('.kit-tabs-frame').backgroundColor
				),
				ratio(style('.kit-tab[data-selected]').color, style('.kit-tabs-indicator').backgroundColor),
				ratio(
					style('.kit-segment:not([data-checked])').color,
					style('.kit-segments').backgroundColor
				),
				ratio(style('.kit-segment[data-checked]').color, style('.kit-segments-mark').backgroundColor)
			];
		});
		for (const ratio of ratios) expect(ratio).toBeGreaterThanOrEqual(4.5);
	});
}

test('button group is one tab stop with arrow keys, and keeps disabled buttons reachable', async ({
	page
}) => {
	const group = page.getByRole('toolbar', { name: 'Pattern actions' });
	await expect(group.locator('button[tabindex="0"]')).toHaveCount(1);
	await group.getByRole('button', { name: 'Copy', exact: true }).focus();
	await page.keyboard.press('ArrowRight');
	await expect(group.getByRole('button', { name: 'Mirror' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByText('Pattern mirrored', { exact: true }).first()).toBeVisible();
	await expect(group.getByRole('button', { name: 'Merge' })).toHaveAttribute(
		'aria-disabled',
		'true'
	);
});

test('button group highlight covers the button under the pointer', async ({ page }) => {
	const button = page.getByRole('button', { name: 'Repeat', exact: true });
	await page.getByRole('button', { name: 'Copy', exact: true }).hover();
	await button.hover();
	const highlight = page.locator('.kit-group .highlight');
	await expect(highlight).toHaveAttribute('data-gliding', '');
	const left = await button.evaluate((el: HTMLElement) => el.offsetLeft);
	expect(await highlight.evaluate((el: HTMLElement) => el.style.clipPath)).toContain(`${left}px`);
	await page.mouse.move(0, 0);
	await expect(highlight).toHaveCSS('opacity', '0');
});

test('tabs slide for a pointer and jump for the keyboard', async ({ page }) => {
	const indicator = page.locator('.kit-tabs-indicator');
	await page.getByRole('tab', { name: 'Rete' }).click();
	await expect(page.getByRole('tabpanel')).toContainText('turns over the plate');
	await expect(indicator).toHaveCSS('transition-duration', '0.48s');
	await page.keyboard.press('ArrowRight');
	await expect(page.getByRole('tab', { name: 'Alidade' })).toHaveAttribute(
		'aria-selected',
		'true'
	);
	await expect(indicator).toHaveCSS('transition-property', 'none');
	await page.keyboard.press('Home');
	await expect(page.getByRole('tab', { name: 'Plate' })).toBeFocused();
});

test('select opens over its trigger, skips disabled options and returns focus', async ({
	page
}) => {
	const trigger = page.getByRole('combobox', { name: 'Script' });
	await trigger.scrollIntoViewIfNeeded();
	const box = (await trigger.boundingBox())!;
	await trigger.click();
	const list = page.locator('.kit-select-content');
	await expect(list).toBeVisible();
	const open = (await list.boundingBox())!;
	expect(Math.abs(open.y - box.y)).toBeLessThanOrEqual(1);
	expect(Math.abs(open.x - box.x)).toBeLessThanOrEqual(1);
	expect(Math.abs(open.width - box.width)).toBeLessThanOrEqual(1);
	await page.keyboard.press('Escape');
	await expect(trigger).toBeFocused();

	await page.keyboard.press('Enter');
	await expect(page.getByRole('option', { name: 'Naskh' })).toHaveAttribute(
		'aria-selected',
		'true'
	);
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(trigger).toContainText('Maghribi');
	await expect(trigger).toBeFocused();
});

test('confirm starts on Cancel, and Escape goes back to the button', async ({ page }) => {
	const start = page.getByRole('button', { name: 'Delete chapter' });
	await start.focus();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('button', { name: 'Cancel' })).toBeFocused();
	await expect(start).toHaveCount(0);
	await page.keyboard.press('Escape');
	await expect(start).toBeFocused();
});

test('confirm announces each step, offers undo and gives the button back', async ({ page }) => {
	const morph = page.getByRole('group', { name: 'Delete chapter' });
	await morph.getByRole('button', { name: 'Delete chapter' }).click();
	await morph.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(morph.getByRole('status')).toHaveText('Deleting…');
	await expect(morph.getByRole('status')).toHaveText('Chapter deleted');
	await expect(morph.getByRole('button', { name: 'Undo' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(morph.getByRole('button', { name: 'Delete chapter' })).toBeFocused();
});

test('a failed confirm says so and can be tried again', async ({ page }) => {
	await page.goto('/docs/confirm-morph');
	const morph = page.getByRole('group', { name: 'Publish chapter' });
	await morph.getByRole('button', { name: 'Publish chapter' }).click();
	await morph.getByRole('button', { name: 'Publish', exact: true }).click();
	await expect(morph.getByRole('status')).toHaveText('Couldn’t publish');
	await expect(morph.getByRole('button', { name: 'Try again' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(morph.getByRole('status')).toHaveText('Chapter published');
});

test('dialog is named, keeps focus inside and returns it on Escape', async ({ page }) => {
	const trigger = page.getByRole('button', { name: 'Rename chapter' });
	await trigger.click();
	const dialog = page.getByRole('dialog', { name: 'Rename chapter' });
	await expect(dialog).toHaveAccessibleDescription('Everyone with a copy sees the new name.');
	for (let i = 0; i < 6; i++) {
		await page.keyboard.press('Tab');
		expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
	}
	await page.keyboard.press('Escape');
	await expect(dialog).toHaveCount(0);
	await expect(trigger).toBeFocused();
});

test('toasts stack three deep, fan out on hover and are reachable with F6', async ({ page }) => {
	const show = page.getByRole('button', { name: 'Show a message' });
	for (let i = 0; i < 3; i++) await show.click();
	const toasts = page.locator('.kit-toast');
	await expect(toasts).toHaveCount(3);
	await page.locator('.kit-toast[data-front]').hover();
	await expect(page.locator('.kit-toasts')).toHaveAttribute('data-expanded', '');
	await page.mouse.move(0, 0);
	await page.keyboard.press('F6');
	expect(
		await page.locator('.kit-toasts').evaluate((el) => el.contains(document.activeElement))
	).toBe(true);
	await page.keyboard.press('Escape');
	await expect(toasts).toHaveCount(2);
});

test('reduced motion drops movement', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await expect(page.locator('.kit-tabs-indicator')).toHaveCSS('transition-property', 'none');
	await expect(page.locator('.surface')).toHaveCSS('transition-property', 'none');
	await page.getByRole('combobox', { name: 'Script' }).click();
	await expect(page.locator('.kit-select-content')).toHaveCSS('transition-property', 'opacity');
});

test('an unknown address shows our own page', async ({ page }) => {
	await page.goto('/nope');
	await expect(page.getByRole('heading', { name: 'This page doesn’t exist' })).toBeVisible();
});

test('nothing overflows a phone', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 740 });
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('text is set in Figtree and code in Geist Mono', async ({ page }) => {
	const families = await page.evaluate(() => [
		...new Set(
			[...document.querySelectorAll('body *')]
				// ui-sdk's 1px form field is never seen, so its font doesn't matter.
				.filter((el) => el.checkVisibility() && !el.closest('[aria-hidden="true"]'))
				// Nor do the invisible inputs under a code field's boxes, a slider's thumb and a star.
				.filter((el) => !el.matches('.kit-code input, [type="range"], [data-slot="rating-radio"]'))
				.map((el) => getComputedStyle(el).fontFamily)
		)
	]);
	expect(families).toEqual(['"Figtree Variable", system-ui, sans-serif']);
	const code = await page.evaluate(() => {
		const el = document.body.appendChild(document.createElement('code'));
		return getComputedStyle(el).fontFamily;
	});
	expect(code).toContain('Geist Mono');
});

/** Records one computed style every frame while `act` runs, then for `ms` more. */
async function record(
	page: Page,
	selector: string,
	property: 'clipPath' | 'scale' | 'opacity' | 'height' | 'translate',
	act: () => Promise<void>,
	ms = 350
) {
	const frames = page.evaluate(
		([selector, property, ms]) =>
			new Promise<string[]>((resolve) => {
				const seen: string[] = [];
				let end = Infinity;
				addEventListener('record-end', () => (end = performance.now() + Number(ms)), {
					once: true
				});
				requestAnimationFrame(function frame() {
					const el = document.querySelector(String(selector));
					if (el) seen.push(getComputedStyle(el)[property as 'opacity']);
					if (performance.now() < end) requestAnimationFrame(frame);
					else resolve(seen);
				});
			}),
		[selector, property, ms] as const
	);
	await act();
	await page.evaluate(() => void dispatchEvent(new Event('record-end')));
	return frames;
}

test('a dialog closed while opening turns back from where it is', async ({ page }) => {
	await page.getByRole('button', { name: 'Rename chapter' }).click();
	const [opening, closing] = await page.locator('.kit-dialog').evaluate(async (el) => {
		const scale = () => Number(getComputedStyle(el).scale);
		while (!el.getAnimations().length) await new Promise(requestAnimationFrame);
		for (const animation of el.getAnimations()) {
			animation.pause();
			animation.currentTime = 60;
		}
		const before = scale();
		el.querySelector<HTMLElement>('.kit-dialog-close')!.click();
		await new Promise(requestAnimationFrame);
		const closing = el.getAnimations();
		for (const animation of closing) {
			animation.pause();
			animation.currentTime = 0;
		}
		const after = scale();
		for (const animation of closing) animation.play();
		return [before, after];
	});
	expect(opening).toBeGreaterThan(0.945);
	expect(opening).toBeLessThan(0.995);
	expect(closing).toBeCloseTo(opening, 3);
	await expect(page.locator('.kit-dialog')).toHaveCount(0);
});

test('confirm labels never overlap while they swap', async ({ page }) => {
	await page.getByRole('button', { name: 'Delete chapter' }).click();
	await expect(page.locator('[data-step="idle"]')).toHaveCSS('opacity', '0');
	await expect(page.locator('[data-step="confirm"]')).toHaveCSS('opacity', '1');
	const delays = await page.evaluate(() => {
		const style = (step: string) =>
			getComputedStyle(document.querySelector(`[data-step="${step}"]`)!);
		return {
			leaves: parseFloat(style('idle').transitionDuration),
			enters: parseFloat(style('confirm').transitionDelay)
		};
	});
	expect(delays.enters).toBeGreaterThanOrEqual(delays.leaves);
});

test('toasts grow to full height smoothly when the stack fans out', async ({ page }) => {
	const show = page.getByRole('button', { name: 'Show a message' });
	await show.click();
	await show.click();
	await settle(page);
	const heights = await record(
		page,
		'.kit-toast:not([data-front])',
		'height',
		() => page.locator('.kit-toast[data-front]').hover(),
		500
	);
	expect(new Set(heights).size).toBeGreaterThan(4);
});

test('accordion opens one answer at a time and reports it', async ({ page }) => {
	const wash = page.getByRole('button', { name: 'What is an astrolabe?' });
	const dry = page.getByRole('button', { name: 'Where does the word algebra come from?' });
	await wash.focus();
	await page.keyboard.press('Enter');
	await expect(wash).toHaveAttribute('aria-expanded', 'true');
	await expect(page.getByText('brass map of the sky')).toBeVisible();
	await dry.click();
	await expect(wash).toHaveAttribute('aria-expanded', 'false');
	await expect(page.getByText('brass map of the sky')).toHaveCount(0);
});

test('menu runs an action, skips disabled ones and returns focus', async ({ page }) => {
	const trigger = page.getByRole('button', { name: 'Chapter options' });
	await trigger.focus();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeFocused();
	await expect(page.locator('.kit-menu')).toHaveCSS('transition-property', 'none');
	await expect(page.getByRole('menuitem', { name: 'Lock' })).toHaveAttribute(
		'aria-disabled',
		'true'
	);
	await page.keyboard.press('End');
	await page.keyboard.press('Enter');
	await expect(page.getByText('Archived', { exact: true }).first()).toBeVisible();
	await expect(trigger).toBeFocused();
});

test('switch and checkbox answer to Space, and the parent shows a mixed state', async ({ page }) => {
	const mirror = page.getByRole('switch', { name: 'Two columns' });
	await mirror.focus();
	await page.keyboard.press('Space');
	await expect(mirror).toBeChecked();

	const all = page.getByRole('checkbox', { name: 'All subjects' });
	await expect(all).toHaveAttribute('aria-checked', 'mixed');
	await all.focus();
	await page.keyboard.press('Space');
	await expect(page.getByRole('checkbox', { name: 'Algebra', exact: true })).toBeChecked();
	await page.getByRole('checkbox', { name: 'Optics', exact: true }).click();
	await expect(all).toHaveAttribute('aria-checked', 'mixed');
});

test('number field steps, and stops at its limit', async ({ page }) => {
	const field = page.getByLabel('Copies', { exact: true });
	await field.focus();
	await page.keyboard.press('ArrowUp');
	await expect(field).toHaveValue('49');
	await page.getByRole('button', { name: 'Increase Copies' }).click();
	await expect(field).toHaveValue('50');
	await field.focus();
	await page.keyboard.press('ArrowUp');
	await expect(field).toHaveValue('50');
	await field.fill('900');
	await page.keyboard.press('Enter');
	await expect(field).toHaveValue('50');
});

test('drawer is named, closes on Escape and returns focus', async ({ page }) => {
	const trigger = page.getByRole('button', { name: 'Reading settings' });
	await trigger.click();
	const drawer = page.getByRole('dialog', { name: 'Reading settings' });
	await expect(drawer).toBeVisible();
	await expectAccessible(page);
	await page.keyboard.press('Escape');
	await expect(drawer).toHaveCount(0);
	await expect(trigger).toBeFocused();
});

test('tooltip names its button and shows on keyboard focus', async ({ page }) => {
	const button = page.getByRole('button', { name: 'Add a row' });
	await button.focus();
	await page.keyboard.press('Shift+Tab');
	await page.keyboard.press('Tab');
	await expect(page.getByRole('tooltip', { name: 'Add a row' })).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('tooltip', { name: 'Add a row' })).toHaveCount(0);
});

test('the command palette opens from the keyboard and runs what is chosen', async ({ page }) => {
	await page.keyboard.press('ControlOrMeta+k');
	const search = page.getByRole('combobox', { name: 'Search the library' });
	await expect(search).toBeFocused();
	await search.fill('zzzz');
	await expect(page.getByText('Nothing matches that.').first()).toBeVisible();
	await search.fill('doctor');
	await expectAccessible(page);
	await page.keyboard.press('Enter');
	await expect(page.getByText('Canon of Medicine opened').first()).toBeVisible();
	await expect(search).toHaveCount(0);
});

test('the switch thumb never jumps or squashes, from press to rest', async ({ page }) => {
	const mirror = page.getByRole('switch', { name: 'Two columns' });
	await mirror.scrollIntoViewIfNeeded();
	const box = (await mirror.boundingBox())!;
	/** The visible thumb's edges, as space from the inside of the track. */
	const edges = () =>
		mirror.locator('.kit-switch-thumb').evaluate((el) => {
			const inset = getComputedStyle(el).clipPath.match(/-?[\d.]+px/g)!.map(parseFloat);
			const [right, left] = inset.length > 2 ? [inset[1], inset.length > 3 ? inset[3] : inset[1]] : [0, 0];
			return { left, right, height: el.offsetHeight };
		});
	const off = await edges();
	expect(off).toEqual({ left: 0, right: 16, height: 16 });

	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
	await page.mouse.down();
	await settle(page);
	// Stretches toward the other side, keeping its own edge and height.
	expect(await edges()).toEqual({ left: 0, right: 10, height: 16 });
	await page.mouse.up();
	await settle(page);
	expect(await edges()).toEqual({ left: 16, right: 0, height: 16 });
});

test('the search list starts right under the field, with no empty gap', async ({ page }) => {
	await page.keyboard.press('ControlOrMeta+k');
	const field = (await page.locator('.kit-command-input').boundingBox())!;
	const list = (await page.locator('.kit-command-list').boundingBox())!;
	expect(list.y - field.y - field.height).toBeLessThan(2);
});

test('a click visibly moves each component, and its keyboard twin stays still', async ({ page }) => {
	// Everything that moves, by class, from before the click until half a second after it, however long it takes.
	const moved = (act: () => Promise<void>) =>
		page
			.evaluate(() => {
				const seen = new Set<string>();
				const shared = window as unknown as { seen?: Set<string> };
				shared.seen = seen;
				const look = () => {
					for (const animation of document.getAnimations()) {
						const effect = animation.effect as KeyframeEffect;
						// The picture of a key goes down with the real one: that is what it is for.
						if (effect.target?.closest('.kit-keys')) continue;
						if (effect.getKeyframes().some((frame) => 'translate' in frame || 'clipPath' in frame))
							seen.add(String((effect.target as HTMLElement).className).split(' ')[0]);
					}
					if (shared.seen === seen) requestAnimationFrame(look);
				};
				look();
			})
			.then(act)
			.then(() => page.waitForTimeout(500))
			.then(() =>
				page.evaluate(() => {
					const shared = window as unknown as { seen?: Set<string> };
					const seen = [...shared.seen!];
					shared.seen = undefined;
					return seen;
				})
			);

	const click = (role: 'button' | 'tab', name: string) =>
		moved(() => page.locator('main').getByRole(role, { name, exact: true }).click());

	expect(await click('button', 'What is an astrolabe?')).toContain('body');
	expect(await click('tab', 'Rete')).toContain('kit-tabs-panel');
	expect(await click('button', 'Increase Copies')).toContain('wheel');
	expect(await click('button', 'Find a book')).toContain('kit-command-dialog');
	await page.keyboard.press('Escape');

	await page.getByRole('tab', { name: 'Rete' }).focus();
	expect(await moved(() => page.keyboard.press('ArrowRight'))).toEqual([]);
	await page.getByLabel('Copies', { exact: true }).focus();
	expect(await moved(() => page.keyboard.press('ArrowUp'))).toEqual([]);
	expect(await moved(() => page.keyboard.press('ControlOrMeta+k'))).toEqual([]);
});

test('the accordion has lines only between its items', async ({ page }) => {
	const items = page.locator('.kit-accordion-item');
	const lines = await items.evaluateAll((all) =>
		all.map((item) => {
			const style = getComputedStyle(item);
			return [style.borderTopWidth, style.borderBottomWidth];
		})
	);
	expect(lines).toEqual([
		['0px', '0px'],
		['1px', '0px'],
		['1px', '0px']
	]);
	await expect(page.locator('.kit-accordion')).toHaveCSS('border-top-width', '0px');
});

test('number wheels turn only the digits that change, the short way round', async ({ page }) => {
	const field = page.getByLabel('Copies', { exact: true });
	const rows = () =>
		page
			.locator('.kit-number .wheel')
			.evaluateAll((wheels) => wheels.map((el) => Number((el as HTMLElement).style.getPropertyValue('--row'))));
	const set = async (value: string) => {
		await field.fill(value);
		await page.keyboard.press('Enter');
		await expect(page.locator('.kit-number .wheel')).toHaveCount(value.length);
	};

	await set('18');
	const [tens, ones] = await rows();
	await page.getByRole('button', { name: 'Increase Copies' }).click();
	await expect(field).toHaveValue('19');
	expect(await rows()).toEqual([tens, ones + 1]);
	// 19 to 20: the 9 goes on to 0 in one row instead of winding back.
	await page.getByRole('button', { name: 'Increase Copies' }).click();
	await expect(field).toHaveValue('20');
	expect(await rows()).toEqual([tens + 1, ones + 2]);
	await page.getByRole('button', { name: 'Decrease Copies' }).click();
	await expect(field).toHaveValue('19');
	expect(await rows()).toEqual([tens, ones + 1]);
});

test('an empty number shows its example', async ({ page }) => {
	const field = page.getByRole('textbox', { name: 'Copies' });
	await field.fill('');
	await field.blur();
	await expect(field).toHaveValue('');
	await expect(field).toHaveAttribute('placeholder', '12');
});

test('the number does not shift when its wheels hand over to the real text', async ({ page }) => {
	/** Where the ink sits, on average, in CSS pixels. */
	const ink = async () => {
		const shot = (await page.locator('.kit-number .number').screenshot()).toString('base64');
		return page.evaluate(async (data) => {
			const image = new Image();
			image.src = `data:image/png;base64,${data}`;
			await image.decode();
			const canvas = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
			canvas.drawImage(image, 0, 0);
			const { data: pixels } = canvas.getImageData(0, 0, image.width, image.height);
			let [mass, x, y] = [0, 0, 0];
			for (let i = 0; i < pixels.length; i += 4) {
				const dark = 255 - pixels[i];
				mass += dark;
				x += dark * ((i / 4) % image.width);
				y += dark * Math.floor(i / 4 / image.width);
			}
			return [x / mass, y / mass];
		}, shot);
	};
	const text = await ink();
	await page.locator('.kit-number .number').evaluate((el) => {
		el.classList.add('rolling');
		for (const animation of el.getAnimations({ subtree: true })) animation.finish();
	});
	const wheels = await ink();
	expect(Math.abs(wheels[0] - text[0])).toBeLessThan(0.3);
	expect(Math.abs(wheels[1] - text[1])).toBeLessThan(0.3);
});

test('the space around every marker and row is the same on all sides', async ({ page }) => {
	/** Space from the container's edge to its outermost parts: top, right, bottom, left. */
	const space = (outer: string, inner: string) =>
		page.locator(outer).first().evaluate((box, inner) => {
			const edge = box.getBoundingClientRect();
			const parts = [...box.querySelectorAll(inner)].map((part) => part.getBoundingClientRect());
			return [
				Math.min(...parts.map((part) => part.top)) - edge.top,
				edge.right - Math.max(...parts.map((part) => part.right)),
				edge.bottom - Math.max(...parts.map((part) => part.bottom)),
				Math.min(...parts.map((part) => part.left)) - edge.left
			].map(Math.round);
		}, inner);

	expect(await space('.kit-tabs-list', '.kit-tab')).toEqual([3, 3, 3, 3]);
	expect(await space('[role=toolbar]', 'button')).toEqual([4, 4, 4, 4]);
	expect(await space('.kit-checkbox', '.kit-checkbox-mark')).toEqual([2, 2, 2, 2]);
	const [top, right, bottom] = await space('.kit-switch[data-checked]', '.kit-switch-thumb');
	expect([top, right, bottom]).toEqual([4, 4, 4]);
	await page.getByRole('button', { name: 'Chapter options' }).click();
	await settle(page);
	expect(await space('.kit-menu', '.kit-menu-item')).toEqual([5, 5, 5, 5]);
});

test('checkboxes and switches sit level with their labels', async ({ page }) => {
	for (const control of ['.kit-checkbox', '.kit-switch']) {
		const off = await page.locator(control).first().evaluate((el) => {
			const middle = ({ top, bottom }: DOMRect) => (top + bottom) / 2;
			const text = document.createRange();
			text.selectNode(el.closest('label')!.lastChild!);
			return Math.abs(middle(el.getBoundingClientRect()) - middle(text.getBoundingClientRect()));
		});
		expect(off).toBeLessThanOrEqual(0.5);
	}
});

test('swapping accordion answers never makes the list jump', async ({ page }) => {
	const triggers = page.locator('.kit-accordion-trigger');
	await triggers.nth(0).click();
	await settle(page);
	const [lowest, highest] = await page.evaluate(async () => {
		const list = document.querySelector('.kit-accordion')!;
		const heights = [list.getBoundingClientRect().height];
		document.querySelectorAll<HTMLElement>('.kit-accordion-trigger')[1].click();
		const end = performance.now() + 600;
		while (performance.now() < end) {
			await new Promise(requestAnimationFrame);
			heights.push(list.getBoundingClientRect().height);
		}
		return [Math.min(...heights), Math.max(...heights)];
	});
	await expect(triggers.nth(1)).toHaveAttribute('aria-expanded', 'true');
	// Both answers are one line, so the height should hold still.
	expect(highest - lowest).toBeLessThanOrEqual(1);
});

test('the space under tabs glides to the new height, and at once from the keyboard', async ({
	page
}) => {
	const list = page.getByRole('tablist', { name: 'Parts of an astrolabe' });
	const views = page.locator('.kit-tabs', { has: list }).locator('.views');
	/** Every height the space passes through while a real press changes the tab. */
	const heights = async (press: () => Promise<void>) => {
		// Recording is running before the press, or a quick press would be missed.
		const seen = await views.evaluateHandle((el) => {
			const seen = [el.getBoundingClientRect().height];
			requestAnimationFrame(function look() {
				seen.push(el.getBoundingClientRect().height);
				requestAnimationFrame(look);
			});
			return seen;
		});
		await press();
		await expect.poll(() => seen.evaluate((all) => all.at(-1) !== all[0])).toBe(true);
		await settle(page);
		return seen.evaluate((all) => ({
			from: all[0],
			to: all.at(-1)!,
			steps: new Set(all).size
		}));
	};

	const grown = await heights(() => list.getByRole('tab', { name: 'Rete' }).click());
	expect(grown.to).toBeGreaterThan(grown.from);
	expect(grown.steps).toBeGreaterThan(4);

	const shrunk = await heights(() => page.keyboard.press('ArrowRight'));
	expect(shrunk.to).toBeLessThan(shrunk.from);
	expect(shrunk.steps).toBe(2);
	// The space always fits what it holds.
	expect(await views.evaluate((el) => el.offsetHeight - el.firstElementChild!.clientHeight)).toBe(0);
});

test('button waits for slow work, keeps its width and focus, and runs it once', async ({ page }) => {
	await page.goto('/docs/button');
	const save = page
		.locator('section', { has: page.getByRole('heading', { name: 'Waiting' }) })
		.getByRole('button', { name: 'Save chapter' });
	const width = (await save.boundingBox())!.width;
	await save.focus();
	await page.keyboard.press('Enter');
	await expect(save).toHaveAttribute('aria-busy', 'true');
	await page.keyboard.press('Enter');
	await expect(save.locator('.spinner')).toHaveCSS('opacity', '1');
	expect((await save.boundingBox())!.width).toBe(width);
	await expect(save).toBeFocused();
	await expect(page.locator('.kit-toast')).toHaveCount(1);
	await expect(save).not.toHaveAttribute('aria-busy', 'true');
	await expect(page.locator('.stage').getByRole('link', { name: 'All books' })).toHaveAttribute(
		'href',
		'/docs'
	);
});

test('checkbox draws its mark in, fades it out, and lines up with the first line of a long label', async ({
	page
}) => {
	await page.goto('/docs/checkbox');
	const box = page.getByRole('checkbox', { name: 'Optics', exact: true });
	const check = box.locator('svg').first();
	await expect(check).toHaveCSS('opacity', '1');
	const seen = check.evaluate(
		(svg) =>
			new Promise<number[]>((resolve) => {
				const values: number[] = [];
				const look = () => {
					values.push(Number(getComputedStyle(svg).opacity));
					if (values.at(-1) === 0) resolve(values);
					else requestAnimationFrame(look);
				};
				look();
			})
	);
	await box.click();
	expect((await seen).some((opacity) => opacity > 0.02 && opacity < 0.98)).toBe(true);

	const gap = await box.evaluate((button) => {
		const label = button.closest('label')!;
		label.style.width = '9rem';
		label.append(' with a much longer name');
		const text = document.createRange();
		text.selectNodeContents(label);
		const [first] = [...text.getClientRects()].filter((rect) => rect.width > 30);
		const rect = button.getBoundingClientRect();
		return Math.abs(rect.top + rect.height / 2 - first.top - first.height / 2);
	});
	expect(gap).toBeLessThan(1);
});

test('split button: the action, the menu, and the arrow all work from the keyboard', async ({ page }) => {
	await page.goto('/docs/split-button');
	const split = page.getByRole('group', { name: 'Publish' }).first();
	await split.getByRole('button', { name: 'Publish' }).click();
	await expect(page.getByText('Chapter published').first()).toBeVisible();
	const arrow = split.getByRole('button', { name: 'More options' });
	await arrow.focus();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('menuitem', { name: 'Publish and notify' })).toBeFocused();
	const { violations } = await new AxeBuilder({ page }).analyze();
	expect(violations.map((violation) => violation.id)).toEqual([]);
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(page.getByText('Saved as a draft').first()).toBeVisible();
	await expect(arrow).toBeFocused();
});

test('copy button copies, says so, keeps its width, and admits when it fails', async ({ page, context }) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	await page.goto('/docs/copy-button');
	const copy = page.locator('.stage').first().getByRole('button', { name: 'Copy link' });
	const status = page.locator('.stage').first().getByRole('status');
	const width = (await copy.boundingBox())!.width;
	await copy.click();
	await expect(status).toHaveText('Copied');
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('https://example.com/books/algebra');
	expect((await copy.boundingBox())!.width).toBe(width);
	await expect(status).toHaveText('');
	await page.evaluate(() => {
		navigator.clipboard.writeText = () => Promise.reject(new Error('blocked'));
	});
	await copy.click();
	await expect(status).toHaveText('Failed');
});

test('split button and its menu keep their corners when the menu opens', async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('radius', '14'));
	await page.goto('/docs/split-button');
	const corners = (selector: string) =>
		page
			.locator(selector)
			.first()
			.evaluate((element) => {
				const style = getComputedStyle(element);
				return [
					style.borderTopLeftRadius,
					style.borderTopRightRadius,
					style.borderBottomRightRadius,
					style.borderBottomLeftRadius
				];
			});
	const arrow = page.getByRole('button', { name: 'More options' }).first();
	await expect(arrow).toHaveCSS('border-top-right-radius', '14px');
	expect(await corners('.split [aria-haspopup]')).toEqual(['0px', '14px', '14px', '0px']);
	await arrow.click();
	await expect(page.getByRole('menu')).toBeVisible();
	expect(await corners('.split .kit-action')).toEqual(['14px', '0px', '0px', '14px']);
	expect(await corners('.split [aria-haspopup]')).toEqual(['0px', '14px', '14px', '0px']);
	expect(new Set(await corners('.kit-menu')).size).toBe(1);
});

test('menu opens at a right-click, from Shift+F10 and at a long press', async ({ page, browser }) => {
	await page.goto('/docs/menu');
	const card = page.getByRole('group', { name: 'Book of Fixed Stars' });
	await card.scrollIntoViewIfNeeded();
	const box = (await card.boundingBox())!;
	await card.click({ button: 'right', position: { x: 40, y: 30 } });
	const menu = page.getByRole('menu', { name: 'Book of Fixed Stars' });
	await expect(menu).toBeVisible();
	await expect.poll(async () => Math.abs((await menu.boundingBox())!.x - box.x - 40)).toBeLessThan(8);
	await page.keyboard.press('Escape');
	await expect(menu).toHaveCount(0);

	await card.focus();
	await page.keyboard.press('Shift+F10');
	await expect(menu).toBeVisible();
	const { violations } = await new AxeBuilder({ page }).analyze();
	expect(violations.map((violation) => violation.id)).toEqual([]);
	await page.keyboard.press('Escape');
	await expect(card).toBeFocused();

	const phone = await browser.newContext({
		viewport: { width: 390, height: 700 },
		hasTouch: true,
		isMobile: true
	});
	const touch = await phone.newPage();
	await touch.goto(new URL('/docs/menu', page.url()).href);
	await touch.waitForFunction(() => 'ready' in document.documentElement.dataset);
	const held = touch.getByRole('group', { name: 'Book of Fixed Stars' });
	await held.scrollIntoViewIfNeeded();
	const spot = (await held.boundingBox())!;
	const session = await phone.newCDPSession(touch);
	await session.send('Input.dispatchTouchEvent', {
		type: 'touchStart',
		touchPoints: [{ x: spot.x + 40, y: spot.y + 30 }]
	});
	await expect(touch.getByRole('menu', { name: 'Book of Fixed Stars' })).toBeVisible();
	await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
	await expect(touch.getByRole('menu', { name: 'Book of Fixed Stars' })).toBeVisible();
	await phone.close();
});

test('menu shows shortcuts and turns its arrow while open', async ({ page }) => {
	await page.goto('/docs/menu');
	const file = page.getByRole('button', { name: 'File', exact: true });
	await file.click();
	const save = page.getByRole('menuitem', { name: 'Save' });
	await expect(save).toHaveAttribute('aria-keyshortcuts', /\+S$/i);
	await expect(save.locator('[data-slot=menu-shortcut]')).toBeVisible();
	await expect(file.locator('.kit-menu-arrow')).toHaveCSS('rotate', '180deg');
	await page.mouse.move(2, 2);
	await expect(file).not.toHaveCSS('background-color', 'rgb(255, 255, 255)');
	await page.keyboard.press('Escape');
	await expect(file.locator('.kit-menu-arrow')).toHaveCSS('rotate', 'none');
});

test('a button that is on stays readable under the pointer', async ({ page }) => {
	await page.goto('/docs/button');
	const button = page.locator('main .kit-button:not(.solid)').first();
	await button.evaluate((el) => el.setAttribute('aria-pressed', 'true'));
	await button.hover();
	await expect(button).toHaveAttribute('aria-pressed', 'true');
	await settle(page);
	const { violations } = await new AxeBuilder({ page }).include('[aria-pressed="true"]').analyze();
	expect(violations.map((violation) => violation.id)).toEqual([]);
});

test('dialog starts in its field, and Enter saves', async ({ page }) => {
	await page.goto('/docs/dialog');
	await page.getByRole('button', { name: 'Rename chapter' }).click();
	const field = page.getByRole('textbox', { name: 'Name' });
	await expect(field).toBeFocused();
	await field.fill('');
	await page.keyboard.press('Enter');
	await expect(page.getByRole('dialog', { name: 'Rename chapter' })).toBeVisible();
	await field.fill('Rainbows');
	await page.keyboard.press('Enter');
	await expect(page.getByRole('dialog', { name: 'Rename chapter' })).toHaveCount(0);
	await expect(page.getByText('Renamed to Rainbows').first()).toBeVisible();
	await expect(page.getByRole('button', { name: 'Rename chapter' })).toBeFocused();
});

test('a long dialog keeps its title and buttons in view and scrolls from the keyboard', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 500 });
	await page.goto('/docs/dialog');
	await page.getByRole('button', { name: 'Read the ink recipe' }).click();
	const dialog = page.getByRole('dialog', { name: 'Making gall ink' });
	await expect(dialog.getByRole('heading')).toBeInViewport({ ratio: 1 });
	await expect(dialog.getByRole('button', { name: 'Done' })).toBeInViewport({ ratio: 1 });
	const content = dialog.locator('.content');
	await expect(content).toHaveAttribute('tabindex', '0');
	await content.focus();
	await page.keyboard.press('End');
	await expect(dialog.getByText('Give it a day')).toBeInViewport();
	await expectAccessible(page);
});

test('confirm dialog waits, refuses to close meanwhile, and can try again', async ({ page }) => {
	await page.goto('/docs/confirm-dialog');
	await page.getByRole('button', { name: 'Leave library' }).click();
	const dialog = page.getByRole('alertdialog', { name: 'Leave this library?' });
	await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
	await page.mouse.click(5, 5);
	await expect(dialog).toBeVisible();
	const leave = dialog.getByRole('button', { name: 'Leave' });
	await settle(page);
	const width = (await leave.boundingBox())!.width;
	await leave.click();
	await expect(leave).toHaveAttribute('data-pending', '');
	await page.keyboard.press('Escape');
	await expect(dialog).toBeVisible();
	expect((await leave.boundingBox())!.width).toBeCloseTo(width, 0);
	await expect(dialog.getByRole('alert')).toHaveText('We couldn’t reach the library. Please try again.');
	await expectAccessible(page);
	await leave.click();
	await expect(dialog).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'Leave library' })).toBeFocused();

	await page.getByRole('button', { name: 'Leave library' }).click();
	await expect(dialog.getByRole('alert')).toHaveText('');
	await page.keyboard.press('Escape');
	await expect(dialog).toHaveCount(0);
});

test('a button that deletes is red, reads well in both themes, and still starts on the safe choice', async ({ page }) => {
	for (const colorScheme of ['light', 'dark'] as const) {
		await page.emulateMedia({ colorScheme });
		await page.goto('/docs/confirm-dialog');
		await page.getByRole('button', { name: 'Empty trash' }).click();
		const dialog = page.getByRole('alertdialog', { name: 'Empty the trash?' });
		await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
		await expect(dialog.getByRole('button', { name: 'Delete' })).toHaveCSS('background-color', colorScheme === 'light' ? 'rgb(200, 30, 30)' : 'rgb(248, 113, 113)');
		await settle(page);
		await expectAccessible(page);
	}
});

test('the dialog cross sits top right, level with the title, however styles load', async ({ page }) => {
	await page.goto('/docs/dialog');
	await page.getByRole('button', { name: 'Rename chapter' }).click();
	// The shared styles again, last: the order that once dropped the cross to the bottom left.
	await page.addStyleTag({ content: '.kit-touch { position: relative }' });
	await settle(page);
	const [dialog, title, cross] = await Promise.all(
		[
			page.getByRole('dialog'),
			page.getByRole('heading', { name: 'Rename chapter' }),
			page.getByRole('button', { name: 'Close' })
		].map(async (locator) => (await locator.boundingBox())!)
	);
	const middle = cross.y + cross.height / 2;
	expect(Math.abs(middle - title.y - title.height / 2)).toBeLessThan(1);
	expect(Math.abs(dialog.x + dialog.width - cross.x - cross.width / 2 - (middle - dialog.y))).toBeLessThan(1);
});

test('tooltip opens after a short rest, and the next one is there at once', async ({ page }) => {
	await page.goto('/docs/tooltip');
	await page.getByRole('button', { name: 'Add a row' }).hover();
	await expect(page.getByRole('tooltip', { name: 'Add a row' })).toBeVisible();
	await page.getByRole('button', { name: 'Flip the pattern' }).hover();
	const next = page.getByRole('tooltip', { name: 'Flip the pattern' });
	await expect(next).toBeVisible();
	await expect(next).toHaveAttribute('data-instant', '');
	await expect(page.getByRole('tooltip')).toHaveCount(1);
});

test('tooltip shows its shortcut, and tells screen readers', async ({ page }) => {
	await page.goto('/docs/tooltip');
	const undo = page.getByRole('button', { name: 'Undo', exact: true });
	await expect(undo).toHaveAttribute('aria-keyshortcuts', /^(Meta|Control)\+Z$/i);
	await undo.hover();
	await expect(page.getByRole('tooltip')).toContainText(/⌘Z|Ctrl\+Z/);
	await page.keyboard.press('ControlOrMeta+z');
	await expect(page.getByText('Undone').first()).toBeVisible();
});

test('an info tooltip keeps its button’s name and opens with a tap', async ({ browser }) => {
	const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } });
	const page = await context.newPage();
	await page.goto('/docs/tooltip');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	const info = page.getByRole('button', { name: 'About folios' });
	await expect(info).toHaveAccessibleDescription(/^One sheet/);
	await info.tap();
	await expect(page.getByRole('tooltip')).toBeInViewport({ ratio: 1 });
	await expectAccessible(page);
	await info.tap();
	await expect(page.getByRole('tooltip')).toHaveCount(0);
	await context.close();
});

test('a blocked button says why, does nothing, then works', async ({ page }) => {
	await page.goto('/docs/tooltip');
	const publish = page.getByRole('button', { name: 'Publish', exact: true });
	await expect(publish).toHaveAccessibleDescription('Name the chapter first');
	const field = page.getByRole('textbox', { name: 'Chapter name' });
	await field.focus();
	await page.keyboard.press('Tab');
	await expect(publish).toBeFocused();
	await expect(page.getByRole('tooltip')).toHaveText('Name the chapter first');
	await page.keyboard.press('Enter');
	await expect(page.getByText(/published$/)).toHaveCount(0);
	await field.fill('Rainbows');
	await expect(publish).not.toHaveAttribute('aria-disabled');
	await expect(publish).toHaveAccessibleDescription('');
	await publish.click();
	await expect(page.getByText('Rainbows published').first()).toBeVisible();
	await expect(page.getByRole('tooltip')).toHaveCount(0);
});

test('a loading toast turns into its result, and a failed one can try again', async ({ page }) => {
	await page.goto('/docs/toast-stack');
	const upload = page.getByRole('button', { name: 'Upload a chapter' });
	const toasts = page.locator('.kit-toast');
	await upload.click();
	await expect(toasts).toHaveAttribute('data-type', 'loading');
	await expect(toasts.locator('.ring')).toHaveCSS('opacity', '1');
	await expect(toasts).toHaveAttribute('data-type', 'success');
	await expect(toasts).toHaveCount(1);
	await expect(toasts.getByText('optics.pdf uploaded')).toBeVisible();
	await expect(toasts.locator('.ring')).toHaveCSS('opacity', '0');
	await expect(toasts.locator('.tick')).toHaveCSS('stroke-dashoffset', '0px');
	await toasts.getByRole('button', { name: 'Dismiss' }).click();
	await expect(toasts).toHaveCount(0);

	await upload.click();
	await expect(toasts).toHaveAttribute('data-type', 'error');
	await expectAccessible(page);
	await toasts.getByRole('button', { name: 'Try again' }).click();
	await expect(page.getByText('optics.pdf uploaded').first()).toBeVisible();
});

test('a toast waits for its action', async ({ page }) => {
	await page.goto('/docs/toast-stack');
	await page.getByRole('button', { name: 'Delete a chapter' }).click();
	const undo = page.getByRole('button', { name: 'Undo' });
	await undo.click();
	await expect(undo).toHaveAttribute('data-pending', '');
	await expect(page.getByText('Chapter deleted', { exact: true }).first()).toBeVisible();
	await expect(page.getByText('Chapter restored').first()).toBeVisible();
	await expect(undo).toHaveCount(0);
});

test('a swiped toast leaves the way it was going', async ({ page }) => {
	await page.goto('/docs/toast-stack');
	await page.getByRole('button', { name: 'Delete a chapter' }).click();
	const toast = page.locator('.kit-toast');
	await settle(page);
	const box = (await toast.boundingBox())!;
	const y = box.y + box.height / 2;
	await page.mouse.move(box.x + 60, y);
	await page.mouse.down();
	await page.mouse.move(box.x + 200, y, { steps: 6 });
	const xs = await record(page, '.kit-toast', 'translate', () => page.mouse.up(), 400);
	// On its way out the position reads like `calc(52% + 83px)`: a share of its own width.
	const shares = xs.map((x) => Number(x.match(/^calc\(([\d.]+)%/)?.[1] ?? 0));
	expect(Math.max(...shares)).toBeGreaterThan(50);
	await expect(toast).toHaveCount(0);
});

test('toasts keep the same space on both sides of a phone', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 780 });
	await page.goto('/docs/toast-stack');
	await page.getByRole('button', { name: 'Upload a chapter' }).click();
	await settle(page);
	const box = (await page.locator('.kit-toast').boundingBox())!;
	expect(box.x).toBeCloseTo(390 - box.x - box.width, 0);
});

test('an action never makes its toast taller, by mouse or by touch', async ({ browser }) => {
	for (const hasTouch of [false, true]) {
		const context = await browser.newContext({ hasTouch, isMobile: hasTouch, viewport: { width: 390, height: 780 } });
		const page = await context.newPage();
		await page.goto('/docs/toast-stack');
		await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
		await page.getByRole('button', { name: 'Delete a chapter' }).click();
		await settle(page);
		expect((await page.locator('.kit-toast').boundingBox())!.height).toBeCloseTo(50, 0);
		await context.close();
	}
});

test('select finds options by typing and hides empty headings', async ({ page }) => {
	await page.goto('/docs/morph-select');
	const field = page.getByRole('combobox', { name: 'Author' });
	await field.click();
	const search = page.getByRole('combobox', { name: 'Find an author' });
	await expect(search).toBeFocused();
	await expectAccessible(page);
	await search.fill('bat');
	await expect(page.getByRole('option')).toHaveText([/Al-Battani/]);
	await expect(page.getByText('Astronomy', { exact: true })).toBeVisible();
	await expect(page.getByText('Medicine', { exact: true })).toBeHidden();
	await search.fill('zz');
	await expect(page.getByRole('option')).toHaveCount(0);
	await expect(page.getByText('Astronomy', { exact: true })).toBeHidden();
	await expect(page.getByRole('status').filter({ hasText: 'No author by that name' })).toBeVisible();
	await search.fill('bir');
	await page.keyboard.press('Enter');
	await expect(field).toHaveText('Al-Biruni');
	await expect(field).toBeFocused();
});

test('notes in a select line up, whichever row is chosen', async ({ page }) => {
	await page.goto('/docs/morph-select');
	await page.getByRole('combobox', { name: 'Author' }).click();
	const rights = await page
		.locator('.kit-select-item .note')
		.evaluateAll((notes) => notes.map((note) => Math.round(note.getBoundingClientRect().right)));
	expect(rights.length).toBeGreaterThan(3);
	expect(new Set(rights.filter((right) => right > 0)).size).toBe(1);
});

test('a compact select opens from its own corner, on screen, with its arrow in place', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 700 });
	await page.goto('/docs/morph-select');
	const field = page.getByRole('combobox', { name: 'Status' });
	await field.scrollIntoViewIfNeeded();
	const arrow = (await field.locator('.arrow').boundingBox())!;
	await field.click();
	await settle(page);
	const list = page.locator('.kit-select-content:has-text("Planned")');
	await expect(list).toBeInViewport({ ratio: 1 });
	const [box, trigger, turned] = [
		(await list.boundingBox())!,
		(await field.boundingBox())!,
		(await list.locator('.arrow').boundingBox())!
	];
	expect(box.width).toBeGreaterThan(trigger.width);
	expect(box.x + box.width).toBeCloseTo(trigger.x + trigger.width, 0);
	expect(box.y).toBeCloseTo(trigger.y, 0);
	expect(turned.x).toBeCloseTo(arrow.x, 0);
	expect(turned.y).toBeCloseTo(trigger.y + (trigger.height - arrow.height) / 2, 0);
	await page.getByRole('option', { name: 'Paused' }).click();
	await expect(field).toHaveText('Paused');
	await expect(field.locator('.choice')).toHaveClass(/below/);
	await field.press('Enter');
	await page.getByRole('option', { name: 'Planned' }).click();
	await expect(field.locator('.choice')).toHaveClass(/above/);
});

test('a sheet opens halfway, grows from its handle, and drags closed', async ({ page }) => {
	await page.setViewportSize({ width: 900, height: 700 });
	await page.goto('/docs/drawer');
	const trigger = page.getByRole('button', { name: 'See all seven books' });
	await trigger.click();
	const sheet = page.getByRole('dialog', { name: 'The Book of Optics' });
	const top = async () => Math.round((await sheet.boundingBox())!.y);
	await expect.poll(top).toBe(350);
	await expectAccessible(page);
	const handle = sheet.getByRole('button', { name: 'Resize' });
	await handle.focus();
	await page.keyboard.press('ArrowUp');
	await expect.poll(top).toBe(48);
	await page.keyboard.press('ArrowDown');
	await expect.poll(top).toBe(350);

	const grip = (await handle.boundingBox())!;
	const x = grip.x + grip.width / 2;
	await page.mouse.move(x, grip.y + 8);
	await page.mouse.down();
	await page.mouse.move(x, 690, { steps: 12 });
	await page.mouse.up();
	await expect(sheet).toHaveCount(0);
	await expect(trigger).toBeFocused();
});

test('an auto drawer comes from the side, or from the bottom on phones', async ({ page }) => {
	const sheet = page.getByRole('dialog', { name: 'Loan 214' });
	for (const [width, side] of [
		[1000, 'right'],
		[375, 'bottom']
	] as const) {
		await page.setViewportSize({ width, height: 700 });
		await page.goto('/docs/drawer');
		await page.getByRole('button', { name: 'Loan details' }).click();
		await expect(sheet).toHaveAttribute('data-side', side);
		// The cross stays level with the title on both.
		const level = async () => {
			const [title, cross] = await Promise.all(
				[sheet.getByRole('heading'), sheet.getByRole('button', { name: 'Close' })].map(
					async (locator) => (await locator.boundingBox())!
				)
			);
			return Math.abs(title.y + title.height / 2 - cross.y - cross.height / 2);
		};
		expect(await level()).toBeLessThan(1);
		// A list inside opens on top, and Escape closes only the list.
		await sheet.getByRole('combobox', { name: 'Size' }).click();
		await expect(page.getByRole('option', { name: 'Large' })).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(page.getByRole('option', { name: 'Large' })).toHaveCount(0);
		await expect(sheet).toBeVisible();
	}
});

test('a compact select is only as wide as its choice', async ({ page }) => {
	await page.goto('/docs/morph-select');
	const field = page.getByRole('combobox', { name: 'Size' });
	const [box, words] = [(await field.boundingBox())!, (await field.locator('.words').boundingBox())!];
	// Padding, gap and arrow.
	expect(box.width - words.width).toBeLessThan(54);
});

test('every file a component needs is in its By hand steps', async ({ page }) => {
	await page.goto('/docs/drawer');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	await page.getByRole('tab', { name: 'By hand' }).click();
	await page.getByRole('tab', { name: 'reachable.ts' }).click();
	await expect(page.getByRole('region', { name: 'reachable.ts' })).toContainText('export function reachable');
});

test('the palette marks what matched, shows its keys and runs them', async ({ page }) => {
	await page.goto('/docs/command-palette');
	await page.getByRole('button', { name: 'Find a book' }).click();
	const dialog = page.getByRole('dialog', { name: 'Search the library' });
	const row = dialog.getByRole('option', { name: /Duplicate/ });
	await expect(row).toHaveAttribute('aria-keyshortcuts', /D$/i);
	await expect(row.locator('.kit-command-keys')).not.toBeEmpty();
	const search = dialog.getByRole('combobox');
	await settle(page);
	const top = (await search.boundingBox())!.y;
	await search.fill('bo');
	await expect(dialog.getByRole('option')).toHaveCount(2);
	expect((await search.boundingBox())!.y).toBe(top);
	await expect(dialog.locator('[data-highlighted]')).toHaveText(/New book/);
	await search.fill('dup');
	await expect(row.locator('mark').first()).toHaveText(/dup/i);
	await expectAccessible(page);
	await page.keyboard.press('ControlOrMeta+d');
	await expect(page.getByText('Copy opened').first()).toBeVisible();
	await expect(dialog).toHaveCount(0);
});

test('icon buttons in a group are named and square', async ({ page }) => {
	await page.goto('/docs/button-group');
	const flip = page.getByRole('button', { name: 'Flip', exact: true });
	const box = (await flip.boundingBox())!;
	expect(Math.abs(box.width - box.height)).toBeLessThan(0.5);
	await expectAccessible(page);
});

test('text field shows the browser error, then yours, tied to the field', async ({ page }) => {
	await page.goto('/docs/text-field');
	const email = page.getByLabel('Email', { exact: true });
	const save = page.getByRole('button', { name: 'Save', exact: true });
	const place = () => save.evaluate((el) => el.getBoundingClientRect().top + scrollY);
	const top = await place();
	await save.click();
	await expect(email).toBeFocused();
	await expect(email).toHaveAttribute('aria-invalid', 'true');
	await email.fill('hello@example.com');
	await save.click();
	await expect(email).toHaveAccessibleDescription(/Someone already uses this address\./);
	await expectAccessible(page);
	// The error takes the hint's line, so the button stays where it was.
	expect(Math.abs((await place()) - top)).toBeLessThan(1);
	await email.fill('salaam@example.com');
	await expect(page.locator('.kit-field-error')).toHaveCount(0);
	await expect(email).not.toHaveAttribute('aria-invalid', 'true');
});

test('a text area glides as it grows, counts, and scrolls past its last row', async ({ page }) => {
	await page.goto('/docs/text-area');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	const notes = page.getByLabel('Notes for the scribe');
	const box = page.locator('.kit-box', { has: notes });
	const height = async () => Math.round((await box.boundingBox())!.height);
	const before = await height();
	// Typed and looked at in one go: on a busy machine the glide is over before a second question.
	const running = await notes.evaluate(async (area: HTMLTextAreaElement) => {
		const seen = new Set<string>();
		area.closest('.kit-box')!.addEventListener('transitionrun', (event) =>
			seen.add((event as TransitionEvent).propertyName)
		);
		area.value = 'One\nTwo\nThree\nFour\nFive\nSix';
		area.dispatchEvent(new InputEvent('input', { bubbles: true }));
		await new Promise((done) => setTimeout(done, 500));
		return [...seen];
	});
	expect(running).toContain('height');
	await expect.poll(height).toBe(before + 3 * 24);
	const field = page.locator('.kit-field', { has: notes });
	const rows = await field
		.locator('.wheel')
		.evaluateAll((wheels) => wheels.map((el) => +(el as HTMLElement).style.getPropertyValue('--row')));
	expect(rows.map((row) => ((row % 10) + 10) % 10)).toEqual([2, 7]);
	await notes.fill('Line\n'.repeat(30));
	await expect.poll(height).toBe(before + 7 * 24);
	expect(await notes.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
	await expectAccessible(page);
});

test('text pasted past the limit stays whole, says so, and holds back the form', async ({ page }) => {
	await page.goto('/docs/text-area');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	const summary = page.getByLabel('Summary for the shelf card');
	const valid = () => summary.evaluate((el: HTMLTextAreaElement) => el.checkValidity());
	await summary.fill('x'.repeat(95));
	await expect(summary).toHaveValue('x'.repeat(95));
	await expect(summary).toHaveAttribute('aria-invalid', 'true');
	await expect(summary).toHaveAccessibleDescription(/Keep it to 80 characters\./);
	expect(await valid()).toBe(false);
	await summary.fill('x'.repeat(79));
	await expect(summary).not.toHaveAttribute('aria-invalid', 'true');
	expect(await valid()).toBe(true);
	await expect(page.getByRole('status').filter({ hasText: '1 character left' })).toHaveCount(1);
});

test('a text area sends its form from the keyboard, not on Enter or when empty', async ({ page }) => {
	await page.goto('/docs/text-area');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	const message = page.getByLabel('Message to the librarian');
	const sent = page.getByText('Message sent', { exact: true });
	await message.focus();
	await page.keyboard.press('ControlOrMeta+Enter');
	await expect(message).toHaveAttribute('aria-invalid', 'true');
	await expect(sent).toHaveCount(0);
	await page.keyboard.type('Salaam');
	await page.keyboard.press('Enter');
	await expect(message).toHaveValue('Salaam\n');
	await page.keyboard.press('ControlOrMeta+Enter');
	await expect(sent.first()).toBeVisible();
	await expect(message).toHaveValue('');
	await expect(message).toBeFocused();
	await expect(message).not.toHaveAttribute('aria-invalid', 'true');
});

test('password shows and hides, warns about Caps Lock and ticks its rules', async ({ page }) => {
	await page.goto('/docs/password-field');
	const [field, fresh] = [
		page.getByLabel('Password', { exact: true }),
		page.getByLabel('New password', { exact: true })
	];
	await expect(field).toHaveAttribute('type', 'password');
	await page.getByRole('button', { name: 'Show password' }).first().click();
	await expect(field).toHaveAttribute('type', 'text');
	await expect(fresh).toHaveAttribute('autocomplete', 'new-password');
	await fresh.fill('algebra 1');
	await expect(page.getByRole('listitem').filter({ hasText: 'A number, done' })).toBeVisible();
	await expect(page.getByRole('listitem').filter({ hasText: /12 characters$/ })).toBeVisible();
	await expectAccessible(page);
});

test('a pasted code fills every box, and a wrong one says so', async ({ page }) => {
	await page.goto('/docs/code-field');
	const code = page.getByLabel('Code from your email');
	await code.focus();
	await page.keyboard.type('111111');
	await expect(code).toHaveAccessibleDescription(/That code isn’t right/);
	await expectAccessible(page);
	await code.fill('');
	await expect(page.locator('.kit-field-error')).toHaveCount(0);
	await code.evaluate((el) => {
		const clipboardData = new DataTransfer();
		clipboardData.setData('text/plain', '482 913');
		el.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }));
	});
	await expect(code).toHaveValue('482913');
	await expect(page.getByText('Signed in').first()).toBeVisible();
});

test('tags are added, never twice, and Backspace asks before it removes', async ({ page }) => {
	await page.goto('/docs/tag-field');
	const field = page.getByLabel('Subjects', { exact: true });
	const status = page.locator('.kit-field [role="status"]');
	await field.focus();
	await page.keyboard.type('Medicine');
	await page.keyboard.press('Enter');
	await expect(status).toHaveText('Medicine added');
	await page.keyboard.type('optics,');
	await expect(status).toHaveText('Optics is already there');
	await expect(page.getByRole('button', { name: /^Remove / })).toHaveCount(3);
	await page.keyboard.press('Backspace');
	await expect(page.getByRole('button', { name: 'Remove Medicine' })).toBeVisible();
	await page.keyboard.press('Backspace');
	await expect(page.getByRole('button', { name: 'Remove Medicine' })).toHaveCount(0);
	await page.getByRole('button', { name: 'Remove Algebra' }).click();
	await expect(field).toBeFocused();
	// What was typed is kept when people move on without Enter.
	await page.keyboard.type('Astronomy');
	await page.keyboard.press('Tab');
	await expect(page.getByRole('button', { name: 'Remove Astronomy' })).toBeVisible();
	await expectAccessible(page);
});

test('radio group is one tab stop and skips what is disabled', async ({ page }) => {
	await page.goto('/docs/radio-group');
	const [standard, express] = ['Standard', 'Express'].map((name) =>
		page.getByRole('radio', { name: new RegExp(name) })
	);
	await expect(page.getByRole('radiogroup', { name: 'Shipping' })).toBeVisible();
	await standard.focus();
	await page.keyboard.press('ArrowDown');
	await expect(express).toBeChecked();
	await page.keyboard.press('ArrowDown');
	await expect(standard).toBeChecked();
	await page.getByText('Arrives tomorrow').first().click();
	await expect(express).toBeChecked();
	await expectAccessible(page);
});

test('segments choose with a press and arrow keys, and the mark lands on the choice', async ({
	page
}) => {
	await page.goto('/docs/segmented-control');
	const large = page.getByRole('radio', { name: 'Large' });
	const travel = await record(page, '.kit-segments-mark', 'clipPath', () => large.click(), 600);
	expect(new Set(travel).size).toBeGreaterThan(4);
	await expect(large).toBeChecked();
	await page.keyboard.press('ArrowLeft');
	await expect(page.getByRole('radio', { name: 'Medium' })).toBeChecked();
	await expect(page.locator('.kit-segments').first()).toHaveAttribute('data-instant');
	await expect(page.getByRole('radio', { name: 'Grid', exact: true })).toBeChecked();
	await expectAccessible(page);
});

test('slider answers to keys and says its value in words', async ({ page }) => {
	await page.goto('/docs/slider');
	const slider = page.getByRole('slider', { name: 'Lamp brightness' });
	await slider.focus();
	await page.keyboard.press('ArrowRight');
	await expect(slider).toHaveAttribute('aria-valuetext', '65%');
	await page.keyboard.press('End');
	await page.keyboard.press('ArrowRight');
	await expect(slider).toHaveAttribute('aria-valuetext', '100%');
	const lowest = page.getByRole('slider', { name: 'Lowest price' });
	await lowest.focus();
	await page.keyboard.press('End');
	await expect(lowest).toHaveAttribute('aria-valuetext', /\$650/);
	await expectAccessible(page);
});

test('combobox filters, says when nothing matches, keeps the choice and clears it', async ({
	page
}) => {
	await page.goto('/docs/combobox');
	const city = page.getByRole('combobox', { name: 'City' });
	await city.click();
	await city.fill('dam');
	await expect(page.getByRole('option')).toHaveCount(1);
	await expectAccessible(page);
	// The best match is ready to choose.
	await page.keyboard.press('Enter');
	await expect(city).toHaveValue('Damascus');
	await city.fill('zzz');
	await expect(page.getByText('Nothing matches that.').first()).toBeVisible();
	await page.keyboard.press('Escape');
	await page.getByRole('button', { name: 'Clear', exact: true }).first().click();
	await expect(city).toHaveValue('');
	await expect(city).toBeFocused();
	await page.getByRole('button', { name: 'Show all' }).first().click();
	await settle(page);
	// The list is as wide as the whole field, not only its text.
	const [box, list] = await Promise.all(
		['.kit-box', '.kit-combobox'].map((part) => page.locator(part).first().boundingBox())
	);
	expect(Math.abs(box!.width - list!.width)).toBeLessThan(1);
	expect(Math.abs(box!.x - list!.x)).toBeLessThan(1);
});

test('a combobox asks the server while people type, and keeps the name of what they chose', async ({ page }) => {
	await page.goto('/docs/combobox');
	const reader = page.getByRole('combobox', { name: 'Reader' });
	// The chosen one is named before anything is asked.
	await expect(reader).toHaveValue('Reader 4,120');
	await reader.click();
	await expect(page.getByRole('option').first()).toHaveText(/Reader 1\s*$/);
	await reader.fill('zzz');
	await expect(page.getByText('Nothing matches that.').first()).toBeVisible();
	await reader.fill('487');
	await expect(page.getByRole('option').first()).toHaveText(/Reader 487\s*$/);
	await expectAccessible(page);
	await page.keyboard.press('Enter');
	await expect(reader).toHaveValue('Reader 487');
	// Opened again it shows everyone, and the choice stays.
	await page.getByRole('button', { name: 'Show all' }).last().click();
	await expect(page.getByRole('option').first()).toHaveText(/Reader 1\s*$/);
	await page.keyboard.press('Escape');
	await expect(reader).toHaveValue('Reader 487');
});

test('popover is named, passes axe and returns focus', async ({ page }) => {
	await page.goto('/docs/popover');
	const trigger = page.getByRole('button', { name: 'Display', exact: true });
	await trigger.click();
	const popover = page.getByRole('dialog', { name: 'Display' });
	await expect(popover).toBeVisible();
	await expectAccessible(page);
	await page.keyboard.press('Escape');
	await expect(popover).toHaveCount(0);
	await expect(trigger).toBeFocused();
	await page.getByRole('button', { name: 'Why the wait?' }).click();
	await page.getByRole('button', { name: 'Got it' }).click();
	await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('an icon-only popover keeps its name, and a wide one fits a phone', async ({ page }) => {
	await page.goto('/docs/popover');
	const trigger = page.getByRole('button', { name: 'Notifications', exact: true });
	await expect(trigger).toHaveText('');
	const box = (await trigger.boundingBox())!;
	expect(Math.abs(box.width - box.height)).toBeLessThan(1);
	await trigger.click();
	const popover = page.getByRole('dialog', { name: 'Notifications' });
	await expect.poll(async () => (await popover.boundingBox())?.width).toBe(416);
	await expectAccessible(page);
	await page.setViewportSize({ width: 360, height: 700 });
	await expect.poll(async () => (await popover.boundingBox())!.width).toBe(328);
});

test('a date can be typed or picked, and blocked days cannot', async ({ page }) => {
	await page.goto('/docs/date-picker');
	const field = page.getByRole('textbox', { name: 'Pick it up on' });
	await field.fill('12/30/2026');
	await page.keyboard.press('Enter');
	await expect(field).toHaveValue(/30/);
	await page.locator('.kit-date-button').first().click();
	const calendar = page.getByRole('dialog');
	await expect(calendar.getByText('December 2026')).toBeVisible();
	await expectAccessible(page);
	await expect(calendar.locator('[data-value="2026-12-25"]')).toHaveAttribute('data-unavailable');
	const slide = await record(page, '.months', 'opacity', () =>
		calendar.getByRole('button', { name: /next/i }).click()
	);
	expect(new Set(slide).size).toBeGreaterThan(3);
	await calendar.locator('[data-value="2027-01-05"]').click();
	await expect(calendar).toHaveCount(0);
	await expect(field).toHaveValue(/2027/);
});

test('a range stays open until both days are picked', async ({ page }) => {
	await page.goto('/docs/date-picker');
	await page.locator('.kit-date-button').nth(1).click();
	const calendar = page.getByRole('dialog');
	await calendar.locator('[data-value="2026-12-07"]').click();
	await expect(calendar).toBeVisible();
	await calendar.locator('[data-value="2026-12-10"]').click();
	await expect(calendar).toHaveCount(0);
	await expect(page.getByRole('textbox', { name: 'Last day' })).toHaveValue(/10/);
});

test('file drop uploads each file, retries a failed one and says why one was left out', async ({ page }) => {
	await page.goto('/docs/file-drop');
	const demo = page.locator('.kit-files-field').first();
	const row = (name: string) => demo.getByRole('listitem').filter({ hasText: name });
	await expect(row('lake.jpg')).toContainText('Uploaded');
	await expect(row('lecture.mov')).toContainText('Upload failed');
	await expectAccessible(page);

	const heights = () => row('lecture.mov').evaluate((item) => item.getBoundingClientRect().height);
	const before = await heights();
	await row('lecture.mov').getByRole('button', { name: 'Retry lecture.mov' }).press('Enter');
	await expect(row('lecture.mov').getByRole('progressbar', { name: 'lecture.mov' })).toBeVisible();
	expect(await heights()).toBe(before);
	await expect(row('lecture.mov').getByRole('button')).toBeFocused();
	await expect(row('lecture.mov')).toContainText('Uploaded');
	await expect(demo.getByRole('status').filter({ hasText: 'lecture.mov: Uploaded' })).toHaveCount(1);

	const input = demo.locator('input[type="file"]');
	const picture = { name: 'corner.png', mimeType: 'image/png', buffer: Buffer.from('x') };
	await input.setInputFiles([picture]);
	await expect(row('corner.png')).toContainText('Uploading');
	await row('corner.png').getByRole('button').click();
	await expect(row('corner.png')).toHaveCount(0);

	await input.setInputFiles([{ ...picture, name: 'notes.txt', mimeType: 'text/plain' }]);
	// The same words are also read out for a moment, so look at the one people see.
	await expect(demo.locator('.kit-field-error')).toHaveText('notes.txt is a kind of file we can’t take.');
	await expect(row('lake.jpg')).toBeVisible();
	await expectAccessible(page);
});

test('dots fill the whole row from the left as a file uploads, then clear', async ({ page }) => {
	await page.goto('/docs/file-drop');
	const card = page.locator('.kit-files-field .card').first();
	/** How far across the row there are dots, and how much of its height they cover. */
	const dots = () =>
		card.evaluate((row) => {
			const canvas = row.querySelector('canvas')!;
			const { width, height } = canvas;
			if (!width || !height) return { across: 0, down: 0, short: 0 };
			const { data } = canvas.getContext('2d')!.getImageData(0, 0, width, height);
			let [across, down] = [0, 0];
			for (let i = 3; i < data.length; i += 4) {
				if (!data[i]) continue;
				across = Math.max(across, ((i >> 2) % width) / width);
				down = Math.max(down, Math.floor((i >> 2) / width) / height);
			}
			return { across, down, short: row.clientHeight - canvas.clientHeight };
		});
	await expect(card).toContainText('Uploading');
	await expect.poll(async () => (await dots()).across).toBeGreaterThan(0.2);
	const early = await dots();
	expect(early.short).toBe(0);
	await expect.poll(async () => (await dots()).across).toBeGreaterThan(early.across);
	await expect(card).toContainText('Uploaded');
	await expect.poll(async () => (await dots()).across).toBeGreaterThan(0.97);
	expect((await dots()).down).toBeGreaterThan(0.85);
	await expect(card.locator('.bar')).toHaveCSS('opacity', '0');
});

test('on a phone a failed upload still says so in full', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 800 });
	await page.goto('/docs/file-drop');
	const words = page.locator('.kit-files-field').first().getByText('Upload failed', { exact: true });
	await expect(words.first()).toBeVisible();
	await settle(page);
	expect(await words.first().evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
	await expect(page.getByRole('button', { name: 'Retry lecture.mov' })).toBeVisible();
});

test('the whole file drop box opens the picker', async ({ page }) => {
	await page.goto('/docs/file-drop');
	const zone = page.locator('.kit-files-zone').first();
	const picker = page.waitForEvent('filechooser');
	await zone.click({ position: { x: 12, y: 12 } });
	await picker;
});

test('hover card opens after a wait, from the pointer and the keyboard', async ({ page }) => {
	await page.goto('/docs/hover-card');
	const link = page.getByRole('link', { name: 'Ibn al-Haytham' });
	await link.hover();
	await expect(page.locator('.kit-hover-card')).toBeVisible();
	await expectAccessible(page);
	await page.keyboard.press('Escape');
	await expect(page.locator('.kit-hover-card')).toHaveCount(0);
});

test('stepper marks a step that is not right, and takes you to its field', async ({ page }) => {
	await page.goto('/docs/stepper');
	const order = page.getByRole('group', { name: 'Order a copy' });
	const name = order.getByLabel('Your name');
	await order.getByRole('button', { name: 'Next' }).click();
	await expect(name).toBeFocused();
	await expect(name).toHaveAccessibleDescription(/Add a name first/);
	await expect(order.getByRole('button', { name: '2 Name' })).toHaveAccessibleDescription(
		'Needs a name'
	);
	await expect(order.locator('.kit-step.failed')).toHaveCount(1);
	await expectAccessible(page);
	await name.fill('Hunayn');
	await expect(order.locator('.kit-step.failed')).toHaveCount(0);
	await order.getByRole('button', { name: 'Next' }).click();
	await expect(order.getByText('A medium copy for Hunayn.')).toBeVisible();
	await order.getByRole('button', { name: '1 Size done' }).click();
	await expect(order.getByRole('radio', { name: 'Medium' })).toBeChecked();
});

test('stepper finishes, goes back from the end, and starts over', async ({ page }) => {
	await page.goto('/docs/stepper');
	const order = page.getByRole('group', { name: 'Order a copy' });
	await order.getByLabel('Your name').fill('Hunayn');
	await order.getByRole('button', { name: 'Next' }).click();
	// A double click on the last button must not send and then wipe everything.
	await order.getByRole('button', { name: 'Send order' }).dblclick();
	await expect(order.getByRole('status')).toContainText('Order sent.');
	await expect(order.locator('.kit-step.complete')).toHaveCount(3);
	await expect(order.getByRole('button', { name: 'Start over' })).toBeFocused();
	await expectAccessible(page);
	await order.getByRole('button', { name: 'Back' }).click();
	await expect(order.getByText('A medium copy for Hunayn.')).toBeVisible();
	await order.getByRole('button', { name: 'Send order' }).click();
	await order.getByRole('button', { name: 'Start over' }).click();
	await expect(order.getByRole('radio', { name: 'Medium' })).toBeVisible();
	await expect(order.locator('.kit-step.complete')).toHaveCount(0);
});

test('stepper waits for a slow check', async ({ page }) => {
	await page.goto('/docs/stepper');
	const pay = page.getByRole('group', { name: 'Pay for the copy' });
	const next = pay.getByRole('button', { name: 'Next' });
	await next.click();
	await expect(next).toHaveAttribute('data-pending');
	await expect(pay.getByLabel('Discount code')).toBeFocused();
	await expect(next).not.toHaveAttribute('data-pending');
	await pay.getByLabel('Discount code').fill('INK-20');
	await next.click();
	await expect(pay.getByText('You pay $192 instead of $240.')).toBeVisible();
});

test('a vertical stepper follows the up and down keys, and lies flat on a phone', async ({ page }) => {
	await page.goto('/docs/stepper');
	const book = page.getByRole('group', { name: 'Make a book' });
	const write = book.getByRole('button', { name: '2 Write' });
	const sew = book.getByRole('button', { name: '3 Sew' });
	// Every name is level with its mark, and the line after a finished step is filled.
	const [offsets, fills] = await book.evaluate((el) => {
		const middle = (part: Element) => {
			const box = part.getBoundingClientRect();
			return box.top + box.height / 2;
		};
		return [
			[...el.querySelectorAll('.kit-step')].map((step) =>
				Math.abs(
					middle(step.querySelector('.kit-step-mark')!) - middle(step.querySelector('.kit-step-title')!)
				)
			),
			[...el.querySelectorAll('.kit-step-line')].map((line) => getComputedStyle(line, '::after').scale)
		];
	});
	expect(Math.max(...offsets)).toBeLessThan(1);
	expect(fills).toEqual(['1', '1 0', '1 0']);
	await write.focus();
	await page.keyboard.press('ArrowDown');
	await expect(sew).toBeFocused();
	await page.setViewportSize({ width: 375, height: 800 });
	await expect(book).toHaveAttribute('data-orientation', 'horizontal');
	const [a, b] = [await write.boundingBox(), await sew.boundingBox()];
	expect(a!.y).toBe(b!.y);
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
	await expectAccessible(page);
});

test('progress reports its value, and stays silent about one it lacks', async ({ page }) => {
	await page.goto('/docs/progress');
	const upload = page.getByRole('progressbar', { name: 'Uploading pages' });
	await page.getByRole('button', { name: 'Move it along' }).click();
	await expect(upload).toHaveAttribute('aria-valuenow', '48');
	await settle(page);
	const [track, fill] = await upload.evaluate((bar) =>
		['.kit-progress-track', '.kit-progress-fill'].map(
			(part) => bar.querySelector(part)!.getBoundingClientRect().right
		)
	);
	expect(fill).toBeLessThan(track);
	await expect(
		page.getByRole('progressbar', { name: 'Looking for the book' })
	).not.toHaveAttribute('aria-valuenow');
	await expectAccessible(page);
});

test('the calendar lines its days up under their weekdays', async ({ page }) => {
	await page.goto('/docs/date-picker');
	await page.locator('.kit-date-button').first().click();
	await settle(page);
	const edge = (selector: string) =>
		page.locator(selector).evaluate((el) => el.getBoundingClientRect().left);
	// December 13, 2026 is a Sunday and the 19th a Saturday.
	expect(await edge('[data-value="2026-12-13"]')).toBe(
		await edge('.kit-calendar-name:nth-child(1)')
	);
	expect(await edge('[data-value="2026-12-19"]')).toBe(
		await edge('.kit-calendar-name:nth-child(7)')
	);
	const calendar = page.locator('.kit-calendar');
	expect(await calendar.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThan(1);
});

test('hold button needs the whole hold, and a second press from a screen reader', async ({
	page
}) => {
	await page.goto('/docs/hold-button');
	const button = page.getByRole('button', { name: /shelf|confirm/i }).first();
	const done = page.locator('.kit-toast').getByText('The shelf is empty');
	const status = page.locator('.hold + [role="status"]').first();
	await button.hover();
	await page.mouse.down();
	await page.waitForTimeout(400);
	// Shrinking made its words jump just after the press.
	expect(await button.evaluate((el) => el.matches(':active') && getComputedStyle(el).scale)).toBe('1');
	await page.mouse.up();
	await page.waitForTimeout(1200);
	await expect(done).toHaveCount(0);
	await button.focus();
	await page.keyboard.down('Space');
	await expect(done.first()).toBeVisible();
	await page.keyboard.up('Space');

	await page.reload();
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	// Screen readers send a click with no pointer or key around it.
	await button.evaluate((el: HTMLElement) => el.click());
	await expect(status).toHaveText('Press again to confirm');
	await expect(done).toHaveCount(0);
	await button.evaluate((el: HTMLElement) => el.click());
	await expect(done.first()).toBeVisible();
	await expectAccessible(page);
});

test('a long path unfolds and focus lands on what was hidden', async ({ page }) => {
	await page.goto('/docs/breadcrumb');
	const path = page.getByRole('navigation', { name: 'Long path' });
	await expect(path.getByRole('link')).toHaveText(['Library', 'December', 'Loan 214']);
	await expect(path.getByRole('link').last()).toHaveAttribute('aria-current', 'page');
	await path.getByRole('button', { name: 'Show the whole path' }).click();
	await expect(path.getByRole('link')).toHaveCount(5);
	await expect(path.getByRole('link', { name: 'Baghdad' })).toBeFocused();
	await expectAccessible(page);
});

test('pagination slides its mark, and says the page in words when it is narrow', async ({
	page
}) => {
	await page.goto('/docs/pagination');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	const pages = page.getByRole('navigation', { name: 'Pages' });
	const press = (number: string) => pages.getByText(number, { exact: true }).click();
	// In the middle the mark stays and the numbers slide under it.
	// Pressed and looked at in one go: on a busy machine the slide is over before a second question.
	const sliding = await pages.getByText('5', { exact: true }).evaluate(async (five: HTMLElement) => {
		five.click();
		let most = 0;
		for (let frame = 0; frame < 5; frame++) {
			await new Promise(requestAnimationFrame);
			const items = [...document.querySelectorAll('.kit-page-item')];
			most = Math.max(most, items.filter((item) => item.getAnimations().length).length);
		}
		return most;
	});
	expect(sliding).toBeGreaterThan(1);
	await settle(page);
	const slide = await record(page, '.kit-pages .mark', 'clipPath', () => press('12'), 500);
	expect(new Set(slide).size).toBeGreaterThan(4);
	await press('11');
	await press('10');
	await press('9');
	await press('8');
	await press('7');
	await press('6');
	await press('5');
	await expect(pages.locator('[aria-current="page"]')).toHaveText('5');
	await expectAccessible(page);
	await page.setViewportSize({ width: 340, height: 700 });
	await expect(pages.getByText('Page 5 of 12')).toBeVisible();
	await pages.getByLabel('Next page').click();
	await expect(pages.getByText('Page 6 of 12')).toBeVisible();
});

test('an avatar shows its picture, or initials when there is none', async ({ page }) => {
	await page.goto('/docs/avatar');
	const stage = (demo: string) => page.locator(`section:has(#${demo})`);
	const letters = stage('avatar-initials').locator('.kit-avatar-letters');
	await expect(letters).toHaveText(['JH', 'A', 'TQ']);
	// The last one's picture is missing.
	for (const letter of await letters.all()) await expect(letter).toHaveCSS('opacity', '1');
	await expect(stage('avatar-sizes').locator('.kit-avatar-letters').first()).toHaveCSS('opacity', '0');
	await expect(stage('avatar-status')).toContainText('Al-Jazari, online');
	await expect(stage('avatar-status')).toContainText('Al-Ijliyya, offline');
	await page.getByRole('button', { name: 'Go offline' }).click();
	await expect(page.locator('.stage').first().locator('.status')).toHaveClass(/offline/);
	await expectAccessible(page);
});

test('avatars turn into a number only when more than one is left over', async ({ page }) => {
	await page.goto('/docs/avatar-group');
	const group = page.getByRole('list', { name: 'Scholars' });
	await expect(group.getByRole('listitem')).toHaveCount(5);
	await expect(group.getByText('And Al-Biruni, Ibn Sina')).toHaveCount(1);
	await page.getByRole('button', { name: 'Add a scholar' }).click();
	await expect(group.getByText('+3')).toBeVisible();
	await expectAccessible(page);
	const remove = page.getByRole('button', { name: 'Remove one' });
	for (let left = 6; left > 2; left--) await remove.click();
	await expect(group.getByRole('listitem')).toHaveCount(3);
});

test('an alert folds away, comes back and is read out', async ({ page }) => {
	await page.goto('/docs/alert');
	const alert = page.getByRole('alert').filter({ hasText: 'Two pages are loose' });
	await expect(alert).toBeVisible();
	await expectAccessible(page);
	await page.getByRole('button', { name: 'Dismiss' }).click();
	await expect(alert).toHaveCount(0);
	await page.getByRole('button', { name: 'Show it again' }).click();
	await expect(alert).toBeVisible();
});

test('an alert changes its tone in place', async ({ page }) => {
	await page.goto('/docs/alert');
	await page.getByRole('button', { name: 'Reconnect' }).click();
	await expect(page.getByRole('status').filter({ hasText: 'All pages saved' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Go offline' })).toBeFocused();
	await expectAccessible(page);
});

test('breadcrumb steps come and go', async ({ page }) => {
	await page.goto('/docs/breadcrumb');
	const path = page.getByRole('navigation', { name: 'Breadcrumb', exact: true });
	await page.getByRole('button', { name: 'Back to the top' }).click();
	await expect(path.getByRole('link')).toHaveText(['Library']);
	await page.getByRole('button', { name: 'Open astronomy' }).click();
	await expect(path.getByRole('link')).toHaveText(['Library', 'Astronomy']);
	await expect(path.getByRole('link').last()).toHaveAttribute('aria-current', 'page');
});

test('Today brings the calendar back to this month', async ({ page }) => {
	await page.goto('/docs/date-picker');
	await page.locator('.kit-date-button').first().click();
	const calendar = page.locator('.kit-calendar');
	const today = calendar.locator('[data-today]:not([data-outside])');
	await expect(calendar).toBeVisible();
	await calendar.getByRole('button', { name: /next/i }).click();
	await calendar.getByRole('button', { name: /next/i }).click();
	await expect(today).toHaveCount(0);
	await calendar.getByRole('button', { name: 'Today' }).click();
	await expect(today).toHaveCount(1);
	await expectAccessible(page);
});

test('a skeleton is announced, and its content lands in the same space', async ({ page }) => {
	await page.goto('/docs/skeleton');
	const holder = page.locator('.holder').first();
	await expect(holder).toHaveAttribute('aria-busy', 'true');
	await expect(holder.getByRole('status')).toHaveText('Loading');
	const before = (await holder.boundingBox())!.height;
	await page.getByRole('button', { name: 'Finish loading' }).click();
	await expect(holder.getByText('Starts the seventh on Monday.')).toBeVisible();
	await settle(page);
	expect(Math.abs((await holder.boundingBox())!.height - before)).toBeLessThan(2);
	await expectAccessible(page);
});

test('long text opens and closes smoothly and keeps focus on its button', async ({ page }) => {
	await page.goto('/docs/expandable-text');
	const button = page.getByRole('button', { name: 'Read more' });
	for (const name of ['Read less', 'Read more']) {
		const heights = await record(
			page,
			'.window',
			'height',
			() => page.getByRole('button', { name: /^Read/ }).click(),
			600
		);
		expect(new Set(heights).size).toBeGreaterThan(5);
		await expect(page.getByRole('button', { name })).toBeFocused();
	}
	await expect(button).toHaveAttribute('aria-expanded', 'false');
	await expectAccessible(page);
});

test('multi-select keeps its list open, says every choice and clears', async ({ page }) => {
	await page.goto('/docs/multi-select');
	const field = page.getByRole('combobox', { name: 'Lecture days' });
	await field.focus();
	await page.keyboard.press('Enter');
	const all = page.getByRole('option', { name: 'Every day' });
	await expect(all.locator('.mark')).toHaveClass(/partly/);
	await page.getByRole('option', { name: 'Friday' }).click();
	await expect(page.getByRole('listbox')).toBeVisible();
	await expect(field.locator('.spoken')).toHaveText('Monday, Wednesday, and Friday');
	await expectAccessible(page);
	// A choice that doesn't fit must never flash by.
	const most = page.evaluate(async () => {
		const chips = document.querySelector('.kit-multi-trigger[aria-expanded="true"] .chips')!;
		const seen = new Set<string>();
		const start = performance.now();
		while (performance.now() - start < 1000) {
			await new Promise(requestAnimationFrame);
			for (const chip of chips.querySelectorAll('.chip')) seen.add(chip.textContent!);
		}
		return seen.size;
	});
	await all.click();
	expect(await most).toBe(await field.locator('.chips > .chip').count());
	await expect(field.locator('.spoken')).toHaveText(/Tuesday.*Friday|Friday.*Tuesday/);
	await page.keyboard.press('Escape');
	await expect(field).toBeFocused();
	await page.getByRole('button', { name: 'Clear Lecture days' }).click();
	await expect(field).toBeFocused();
	await expect(field).toContainText('Choose any');
	await expect(page.getByRole('button', { name: 'Clear Lecture days' })).toHaveCount(0);
});

test('multi-select shows as many choices as fit, and counts the rest', async ({ page }) => {
	await page.goto('/docs/multi-select');
	const field = page.getByRole('combobox', { name: 'Subjects' });
	const inside = () =>
		field.evaluate((trigger) => {
			const room = trigger.querySelector('.chips')!.getBoundingClientRect().right;
			const parts = [...trigger.querySelectorAll('.chips > :is(.chip, .rest)')];
			return parts.every((part) => part.getBoundingClientRect().right <= room + 0.5);
		});
	for (const width of [1000, 375, 320]) {
		await page.setViewportSize({ width, height: 800 });
		await settle(page);
		// Chips that no longer fit take a moment to fade out.
		await expect
			.poll(async () => {
				const chips = await field.locator('.chips > .chip').count();
				return chips + Number(await field.locator('.rest').innerText());
			})
			.toBe(5);
		expect(await inside()).toBe(true);
	}
	expect(await field.locator('.chips > .chip').count()).toBeGreaterThan(0);
});

test('multi-select finds one after another', async ({ page }) => {
	await page.goto('/docs/multi-select');
	const field = page.getByRole('combobox', { name: 'Authors' });
	await field.click();
	const search = page.getByRole('combobox', { name: 'Find an author' });
	await expect(search).toBeFocused();
	await search.fill('bir');
	await page.keyboard.press('Enter');
	await expect(field.locator('.spoken')).toHaveText('Ibn Sina and Al-Biruni');
	await expect(search).toBeFocused();
	await search.fill('zz');
	await expect(page.locator('.kit-multi').getByText('Medicine', { exact: true })).toBeHidden();
	await expect(page.getByRole('status').filter({ hasText: 'No author by that name' })).toBeVisible();
	await expectAccessible(page);
});

test('a text field without a hint leaves no gap under its box', async ({ page }) => {
	await page.goto('/docs/text-field');
	const gap = await page
		.locator('.kit-field', { has: page.getByLabel('Find a book') })
		.evaluate((field) => {
			const box = field.querySelector('.kit-box')!;
			return field.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom;
		});
	expect(gap).toBe(0);
});

test('a field with an error is red all over: message, border and focus ring', async ({ page }) => {
	const red = 'rgb(200, 30, 30)';
	await page.goto('/docs/stepper');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	await page.evaluate(() => (document.documentElement.dataset.accent = 'lime'));
	const stage = page.locator('.stage').first();
	await stage.getByRole('button', { name: 'Next' }).click();
	await expect(stage.getByRole('textbox')).toBeFocused();
	const box = stage.locator('.kit-box');
	await expect(box).toHaveCSS('border-top-color', red);
	await expect(box).toHaveCSS('outline', `2px solid ${red}`);
	await expect(stage.getByText('Add a name first.').first()).toHaveCSS('color', red);
	await stage.getByRole('textbox').fill('Hunayn');
	await expect(box).toHaveCSS('outline-color', 'rgb(90, 154, 0)');

	await page.goto('/docs/code-field');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	const code = page.locator('.stage').first();
	await code.getByRole('textbox').first().click();
	await page.keyboard.type('111111');
	await expect(code.locator('.kit-code-slot').first()).toHaveCSS('border-top-color', red);
	await expect(code.locator('.kit-field-error')).toHaveCSS('color', red);
});

test('a field fills what it is put in, like a step or a form', async ({ page }) => {
	await page.goto('/docs/stepper');
	const width = (selector: string) =>
		page.locator(selector).first().evaluate((element) => element.getBoundingClientRect().width);
	expect(await width('.kit-step-panel .kit-field')).toBeCloseTo(await width('.kit-step-panel'), 0);
});

test('the file button is announced with the words on it', async ({ page }) => {
	await page.goto('/docs/file-drop');
	await expect(page.locator('.kit-files-choose').first()).toHaveAccessibleName('Add files Files for the librarian');
});

test('chips turn on without moving their neighbors', async ({ page }) => {
	await page.goto('/docs/chip-group');
	const group = page.getByRole('group', { name: 'Filter books' });
	const boxes = () =>
		group.locator('.kit-chip').evaluateAll((all) => all.map((chip) => chip.getBoundingClientRect().left));
	await settle(page);
	const before = await boxes();
	const flat = group.getByRole('button', { name: 'Astronomy' });
	await group.getByRole('button', { name: 'Science' }).focus();
	for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
	await expect(flat).toBeFocused();
	await page.keyboard.press('Space');
	await expect(flat).toHaveAttribute('aria-pressed', 'true');
	await expect(page.getByText('Book of Fixed Stars, Masudic Canon')).toBeVisible();
	await settle(page);
	expect(await boxes()).toEqual(before);
	// The check and the words sit the same distance from both edges.
	const [left, right] = await flat.evaluate((chip) => {
		const box = chip.getBoundingClientRect();
		return [
			chip.querySelector('svg')!.getBoundingClientRect().left - box.left,
			box.right - chip.querySelector('.words')!.getBoundingClientRect().right
		];
	});
	expect(Math.abs(left - right)).toBeLessThan(1.5);
	await expectAccessible(page);
});

test('more chips fold out, and those that are on stay when they fold back', async ({ page }) => {
	await page.goto('/docs/chip-group');
	const group = page.getByRole('group', { name: 'Filter books' });
	const more = group.locator('[aria-expanded]');
	await expect(group.getByRole('button')).toHaveCount(6);
	await more.click();
	await expect(more).toHaveText('Show less');
	await expect(more).toBeFocused();
	await expect(group.getByRole('button')).toHaveCount(9);
	await group.getByRole('button', { name: 'Long' }).click();
	await more.click();
	await expect(more).toHaveText('+2 more');
	const large = group.getByRole('button', { name: 'Long' });
	await expect(large).toHaveAttribute('aria-pressed', 'true');
	// Turning it off leaves it where it is.
	await large.click();
	await expect(large).toBeVisible();
	await expectAccessible(page);
});

test('one chip at a time can also be none', async ({ page }) => {
	await page.goto('/docs/chip-group');
	const group = page.getByRole('group', { name: 'Delivery' });
	await group.getByRole('button', { name: 'Today' }).click();
	await expect(group.locator('[aria-pressed="true"]')).toHaveText('Today');
	await group.getByRole('button', { name: 'Today' }).click();
	await expect(group.locator('[aria-pressed="true"]')).toHaveCount(0);
});

test('a badge glides to its new width', async ({ page }) => {
	await page.goto('/docs/badge');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	const widths = await page.evaluate(async () => {
		const badge = document.querySelector<HTMLElement>('.badge')!;
		const seen = [badge.offsetWidth];
		[...document.querySelectorAll('button')].find((b) => b.innerText === 'Next stage')!.click();
		for (let i = 0; i < 40; i++) {
			await new Promise(requestAnimationFrame);
			seen.push(badge.getBoundingClientRect().width);
		}
		return seen;
	});
	expect(new Set(widths.map(Math.round)).size).toBeGreaterThan(5);
});

test('a badge moves only when its words change', async ({ page }) => {
	await page.goto('/docs/badge');
	await expect(page.locator('.badge').first()).not.toHaveClass(/changed/);
	await page.getByRole('button', { name: 'Next stage' }).click();
	await expect(page.locator('.badge').first()).toHaveText('Drying');
	await expect(page.locator('.badge').first()).toHaveClass(/changed/);
	await expectAccessible(page);
});

test('a removed badge shrinks away and hands its focus on', async ({ page }) => {
	await page.goto('/docs/badge');
	const cross = (name: string) => page.getByRole('button', { name: `Remove ${name}` });
	await cross('Astronomy').focus();
	await page.keyboard.press('Enter');
	await expect(cross('Handwritten')).toBeFocused();
	await expect(cross('Astronomy')).toHaveCount(0);
	await cross('Before 1100').click();
	await expect(cross('Handwritten')).toBeFocused();
	await page.keyboard.press('Enter');
	const reset = page.getByRole('button', { name: 'Show all filters' });
	await expect(reset).toBeFocused();
	await reset.click();
	await expect(page.locator('[data-badge-remove]')).toHaveCount(3);
});

test('the badge after a removed one never jumps', async ({ page }) => {
	await page.goto('/docs/badge');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	const jumps = await page.evaluate(async () => {
		const last = document.querySelector('[aria-label="Remove Before 1100"]')!;
		const seen = [last.getBoundingClientRect().left];
		const late: number[] = [];
		document.querySelector<HTMLElement>('[aria-label="Remove Handwritten"]')!.click();
		const start = performance.now();
		while (performance.now() - start < 600) {
			await new Promise(requestAnimationFrame);
			seen.push(last.getBoundingClientRect().left);
			if (performance.now() - start > 240) late.push(seen.at(-1)!);
		}
		// It has almost arrived by then, so a missing gap at the end would stand out.
		const steps = late.slice(1).map((x, i) => Math.abs(x - late[i]));
		return { moved: Math.abs(seen.at(-1)! - seen[0]), end: Math.max(...steps) };
	});
	expect(jumps.moved).toBeGreaterThan(20);
	expect(jumps.end).toBeLessThan(4);
});

test('a live badge spins instead of pulsing, slower with reduced motion', async ({ page }) => {
	await page.goto('/docs/badge');
	const live = page.locator('.badge', { hasText: 'Being copied' });
	await expect(live.locator('.dot')).toHaveCount(0);
	await expect(live.locator('.spinner path')).toHaveCount(8);
	await expect(live.locator('.spinner')).toHaveCSS('animation-duration', '0.8s');
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await expect(live.locator('.spinner')).toHaveCSS('animation-duration', '3s');
});

test('a badge with one digit is square', async ({ page }) => {
	await page.goto('/docs/badge');
	const box = await page.locator('.badge', { hasText: /^\s*9\s*$/ }).boundingBox();
	expect(box!.width).toBe(box!.height);
});

test('the pagination mark sits behind the number, not over it', async ({ page }) => {
	await page.goto('/docs/pagination');
	const onTop = await page.locator('.kit-page[data-current]').evaluate((link) => {
		// The mark ignores the pointer, so let it take part in the question.
		document.querySelector<HTMLElement>('.kit-pages .mark')!.style.pointerEvents = 'auto';
		const { x, y, width, height } = link.getBoundingClientRect();
		return link.contains(document.elementFromPoint(x + width / 2, y + height / 2));
	});
	expect(onTop).toBe(true);
});

test('the hold button keeps its width when it is done', async ({ page }) => {
	await page.goto('/docs/hold-button');
	const button = page.locator('.hold').first();
	await settle(page);
	// Its own width: pressing shrinks how it looks, not this.
	const width = () => button.evaluate((el: HTMLElement) => el.offsetWidth);
	const before = await width();
	await button.focus();
	await page.keyboard.down('Space');
	await expect(button).toHaveClass(/done/);
	expect(Math.abs((await width()) - before)).toBeLessThan(2);
	await page.keyboard.up('Space');
});

test('the hold button works with a finger', async ({ browser }) => {
	const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } });
	const page = await context.newPage();
	await page.goto('/docs/hold-button');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	const button = page.locator('.hold').first();
	const box = (await button.boundingBox())!;
	const finger = await context.newCDPSession(page);
	await finger.send('Input.dispatchTouchEvent', {
		type: 'touchStart',
		touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }]
	});
	await expect(button).toHaveClass(/done/, { timeout: 3000 });
	await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
	await context.close();
});

test('a failed upload stays until someone answers it', async ({ page }) => {
	await page.clock.install();
	await page.goto('/docs/toast-stack');
	const upload = page.getByRole('button', { name: 'Upload a chapter' });
	const toasts = page.locator('.kit-toast');
	for (const result of ['success', 'error']) {
		await upload.click();
		await page.clock.runFor(1700);
		await expect(toasts.last()).toHaveAttribute('data-type', result);
		await page.clock.runFor(30_000);
	}
	await expect(toasts).toHaveCount(1);
	await expect(toasts.getByRole('button', { name: 'Try again' })).toBeVisible();
});

test('on a phone the calendar is a sheet with every day in view', async ({ browser }) => {
	const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 664 } });
	const page = await context.newPage();
	await page.goto('/docs/date-picker');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	await page.locator('.kit-date-button').first().tap();
	const sheet = page.locator('.kit-calendar');
	await expect(sheet).toHaveAttribute('data-presentation', 'sheet');
	await settle(page);
	const box = (await sheet.boundingBox())!;
	expect(box.width).toBe(390);
	expect(box.y + box.height).toBeCloseTo(664, 0);
	expect(await sheet.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThan(1);
	await expectAccessible(page);
	await sheet.locator('[data-value="2026-12-30"]').tap();
	await expect(sheet).toHaveCount(0);
	await expect(page.getByRole('textbox', { name: 'Pick it up on' })).toHaveValue(/30/);
	await context.close();
});

test('dialogs stay centered in an app whose reset takes away every margin, as Tailwind does', async ({ page }) => {
	for (const [slug, trigger, popup] of [
		['dialog', 'Rename chapter', '.kit-dialog'],
		['command-palette', 'Find a book', '.kit-command-dialog']
	]) {
		await page.goto(`/docs/${slug}`);
		await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
		await page.addStyleTag({ content: '@layer base { * { margin: 0; } }' });
		await page.getByRole('button', { name: trigger }).first().click();
		const [left, right] = await page.locator(popup).evaluate((el) => {
			const { offsetLeft, offsetWidth } = el as HTMLElement;
			return [offsetLeft, document.documentElement.clientWidth - offsetLeft - offsetWidth];
		});
		expect(Math.abs(left - right), popup).toBeLessThanOrEqual(1);
	}
});

test('navigation menu makes room for an icon larger than its own', async ({ page }) => {
	await page.goto('/docs/navigation-menu');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	await page.getByRole('button', { name: 'Collections' }).first().click();
	const link = page.locator('.kit-nav-panel .kit-nav-link').first();
	await expect(link).toBeVisible();
	const gap = await link.evaluate((row) => {
		const picture = document.createElement('span');
		picture.style.cssText = 'display: block; width: 40px; height: 40px';
		row.querySelector('.kit-nav-icon')!.replaceChildren(picture);
		return row.querySelector<HTMLElement>('.kit-nav-words')!.offsetLeft - row.querySelector<HTMLElement>('.kit-nav-icon')!.offsetLeft;
	});
	expect(gap).toBeGreaterThanOrEqual(40 + 12);
});

test('a padded accordion draws its lines to the edges of the card', async ({ page }) => {
	await page.goto('/docs/accordion');
	await page.waitForFunction(() => 'ready' in document.documentElement.dataset);
	const list = page.locator('.kit-accordion.padded');
	const { card, line, words } = await list.evaluate((list) => ({
		card: list.parentElement!.clientWidth,
		line: list.querySelectorAll('.kit-accordion-item')[1].clientWidth,
		words: parseFloat(getComputedStyle(list.querySelector('.kit-accordion-trigger')!).paddingLeft)
	}));
	expect(line).toBe(card);
	expect(words).toBeGreaterThanOrEqual(16);
	await list.getByRole('button').first().click();
	await settle(page);
	const [question, answer] = await Promise.all(
		['.kit-accordion-trigger', '.body'].map((part) =>
			list.locator(part).first().evaluate((el) => el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).paddingLeft))
		)
	);
	expect(answer).toBe(question);
});
