import type { Attachment } from 'svelte/attachments';

/**
 * Moves one highlight layer over whichever sibling matches `selector`.
 * The layer fills its parent and is clipped to the target, so no layout runs.
 */
export function glide(selector: string): Attachment<HTMLElement> {
	return (layer) => {
		const parent = layer.parentElement;
		if (!parent) return;

		let visible = false;

		function update() {
			const target = parent!.querySelector<HTMLElement>(selector);
			if (!target) {
				visible = false;
				layer.style.opacity = '0';
				return;
			}
			const top = target.offsetTop;
			const left = target.offsetLeft;
			const right = layer.offsetWidth - left - target.offsetWidth;
			const bottom = layer.offsetHeight - top - target.offsetHeight;
			// The first placement fades in where it is; only later ones travel.
			layer.toggleAttribute('data-gliding', visible);
			layer.style.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px round ${getComputedStyle(target).borderTopLeftRadius})`;
			layer.style.opacity = '1';
			visible = true;
		}

		const observer = new MutationObserver(update);
		observer.observe(parent, {
			subtree: true,
			childList: true,
			attributeFilter: ['data-highlighted', 'data-current', 'hidden']
		});
		parent.addEventListener('pointerover', update);
		parent.addEventListener('pointerleave', update);
		update();

		return () => {
			observer.disconnect();
			parent.removeEventListener('pointerover', update);
			parent.removeEventListener('pointerleave', update);
		};
	};
}
