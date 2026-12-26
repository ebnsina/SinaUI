/** What scrolls has to be reachable from the keyboard. Safari doesn't do that itself. */
export function reachable(node: HTMLElement) {
	const observer = new ResizeObserver(() => {
		if (node.scrollHeight > node.clientHeight + 1 || node.scrollWidth > node.clientWidth + 1) node.tabIndex = 0;
		else node.removeAttribute('tabindex');
	});
	observer.observe(node);
	return () => observer.disconnect();
}
