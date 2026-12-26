import type { Page } from '@playwright/test';

export function settle(page: Page) {
	return page.evaluate(async () => {
		// Two quiet frames in a row: a layer that just opened starts moving a frame later.
		for (let quiet = 0; quiet < 2; ) {
			const running = document
				.getAnimations()
				// Edge fades follow scrolling, not time, so they never finish.
				.filter((a) => a.timeline === document.timeline)
				// A phone sheet keeps a paused one, moved by the finger.
				.filter((a) => a.playState !== 'paused')
				.filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
				// A countdown, like the bar of a carousel that turns by itself: another starts when it ends.
				.filter((a) => Number(a.effect?.getComputedTiming().duration) < 3000);
			await Promise.all(running.map((a) => a.finished.catch(() => {})));
			await new Promise(requestAnimationFrame);
			const waiting = document.querySelector('[data-starting-style], [data-ending-style]');
			quiet = running.length || waiting ? 0 : quiet + 1;
		}
	});
}
