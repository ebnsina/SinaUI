<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type SidebarItem = {
		label: string;
		/** Leave it out when the item opens `items` instead. */
		href?: string;
		/** Gets the item, so one snippet can draw them all. */
		icon?: Snippet<[SidebarItem]>;
		/** A short count or word at the end, like "3". */
		note?: string;
		items?: { label: string; href: string }[];
	};
	export type SidebarGroup = { title?: string; items: SidebarItem[] };
</script>

<script lang="ts">
	import { Tooltip, TooltipContent, TooltipTrigger } from '@ui-sdk/svelte/tooltip';
	import { tick, untrack } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { slide } from 'svelte/transition';
	import Drawer from './Drawer.svelte';
	import { words } from './words';

	type Props = {
		/** Names the list for screen readers, like "Main". */
		label: string;
		groups: SidebarGroup[];
		/** The address of the page people are on. */
		current?: string;
		/** Leaves only the icons. */
		collapsed?: boolean;
		/** On top: the logo, a project picker. */
		header?: Snippet<[collapsed: boolean]>;
		/** At the end: the person signed in, a plan. */
		footer?: Snippet<[collapsed: boolean]>;
		collapseLabel?: string;
		expandLabel?: string;
		/** Shows only the icon on the button that folds it. The label still names it. */
		hideCollapseLabel?: boolean;
		/** Smaller, softer names, so the page stands out more than the list. */
		muted?: boolean;
		/** The page is a rounded panel on a gray frame. */
		inset?: boolean;
		/** With `inset`, the page fades out at the top and bottom while there is more to scroll to. */
		fade?: boolean;
		/** The button that opens the list on phones. */
		menuLabel?: string;
		/** The page itself. */
		children: Snippet;
	};

	let {
		label,
		groups,
		current,
		collapsed = $bindable(false),
		header,
		footer,
		collapseLabel = words.collapse,
		expandLabel = words.expand,
		hideCollapseLabel = false,
		muted = false,
		inset = false,
		fade = false,
		menuLabel = words.menu,
		children
	}: Props = $props();

	const uid = $props.id();
	let page: HTMLElement;
	let drawer = $state(false);

	const holds = (item: SidebarItem) => !!item.items?.some(({ href }) => href === current);
	/** Items people opened or closed themselves. The one with the current page starts open. */
	let opened = $state<Record<string, boolean>>({});
	const isOpen = (item: SidebarItem) => opened[item.label] ?? holds(item);
	const unfolds = (item: SidebarItem, small: boolean) => !small && isOpen(item);

	/**
	 * The page takes its new width at once, starts from where it was and slides over.
	 * So the text is laid out once, not on every frame.
	 */
	let before = untrack(() => collapsed);
	$effect.pre(() => {
		if (collapsed === before) return;
		before = collapsed;
		if (!page || prefersReducedMotion.current) return;
		const start = page.getBoundingClientRect().left;
		tick().then(() => {
			const { transitionDuration, transitionTimingFunction } = getComputedStyle(page);
			page.animate(
				{ translate: [`${start - page.getBoundingClientRect().left}px`, '0px'] },
				{ duration: parseFloat(transitionDuration) * 1000, easing: transitionTimingFunction }
			);
		});
	});

	/** Scrolls the list just enough to show all of it, clear of the fade. Its top stays in view. */
	function show(node: Element) {
		const view = node.closest('.kit-fade');
		if (!view) return;
		const fade = 40;
		const [place, room] = [node.getBoundingClientRect(), view.getBoundingClientRect()];
		const below = place.bottom + fade - room.bottom;
		if (below > 0) view.scrollTop += Math.min(below, Math.max(0, place.top - fade - room.top));
	}
	/** Opens the list on the current page, however far down it is. */
	function start(nav: HTMLElement) {
		const link = nav.querySelector('[aria-current]');
		if (link) show(link);
	}
	/** Items near the bottom open out of sight, so the list moves up with them. */
	function unfold(node: HTMLElement, options: { duration: number }) {
		let last = 0;
		return {
			...slide(node, options),
			tick(now: number) {
				if (now > last) show(node.parentElement!);
				last = now;
			}
		};
	}

	function press(item: SidebarItem, small: boolean) {
		opened[item.label] = small || !isOpen(item);
		if (small) collapsed = false;
	}
</script>

{#snippet inside(item: SidebarItem)}
	<span class="icon" aria-hidden="true">
		{#if item.icon}{@render item.icon(item)}{:else}<span class="letter">{item.label[0]}</span>{/if}
	</span>
	<span class="name">{item.label}</span>
	{#if item.note}<span class="note">{item.note}</span>{/if}
	{#if item.items}
		<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true">
			<path d="M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18" />
		</svg>
	{/if}
{/snippet}

{#snippet list(small: boolean, place: string)}
	<nav aria-label={label} {@attach start}>
		{#each groups as group, g (g)}
			{#if group.title}<div class="title" id="{uid}-{place}-{g}">{group.title}</div>{/if}
			<ul aria-labelledby={group.title ? `${uid}-${place}-${g}` : undefined}>
				{#each group.items as item (item.label)}
					<li>
						<Tooltip delay={200} disabled={!small}>
							<TooltipTrigger>
								{#snippet render({ props })}
									{#if item.items}
										<button
											{...props}
											type="button"
											class={['item', { open: unfolds(item, small), holds: holds(item) && !unfolds(item, small) }]}
											aria-expanded={unfolds(item, small)}
											onclick={() => press(item, small)}
										>
											{@render inside(item)}
										</button>
									{:else}
										<a
											{...props}
											class="item"
											href={item.href}
											aria-current={item.href === current ? 'page' : undefined}
											onclick={() => (drawer = false)}
										>
											{@render inside(item)}
										</a>
									{/if}
								{/snippet}
							</TooltipTrigger>
							<TooltipContent class="kit-sidebar-tip" side="right" sideOffset={12}>
								{item.label}
							</TooltipContent>
						</Tooltip>
						{#if item.items && unfolds(item, small)}
							<ul
								class="inner"
								transition:unfold={{ duration: prefersReducedMotion.current ? 0 : 240 }}
								onintroend={(event) => show(event.currentTarget.parentElement!)}
							>
								{#each item.items as child (child.href)}
									<li>
										<a
											class="item"
											href={child.href}
											aria-current={child.href === current ? 'page' : undefined}
											onclick={() => (drawer = false)}
										>
											<span class="name">{child.label}</span>
										</a>
									</li>
								{/each}
							</ul>
						{/if}
					</li>
				{/each}
			</ul>
		{/each}
	</nav>
{/snippet}

<div class={['kit-sidebar', { muted, inset, fade }]}>
	<div class={['frame', { collapsed }]}>
		<div class="phone">
			{@render header?.(false)}
			<Drawer trigger={menuLabel} title={menuLabel} side="start" class="small" bind:open={drawer}>
				<div class="sheet">
					{@render list(false, 'sheet')}
					{@render footer?.(false)}
				</div>
			</Drawer>
		</div>
		<aside>
			<div class="column">
				{#if header}<div class="header">{@render header(collapsed)}</div>{/if}
				<div class="kit-fade scroll">{@render list(collapsed, 'side')}</div>
				<div class={['end', { row: hideCollapseLabel && footer }]}>
					<Tooltip delay={200} disabled={!hideCollapseLabel && !collapsed}>
						<TooltipTrigger>
							{#snippet render({ props })}
								<button
									{...props}
									type="button"
									class={['item', { alone: hideCollapseLabel }]}
									aria-expanded={!collapsed}
									aria-label={collapsed ? expandLabel : collapseLabel}
									onclick={() => (collapsed = !collapsed)}
								>
									<span class="icon">
										<svg viewBox="0 0 24 24" aria-hidden="true">
											<path d="M2 12C2 8.31087 2 6.4663 2.81382 5.15877C3.1149 4.67502 3.48891 4.25427 3.91891 3.91554C5.08116 3 6.72077 3 10 3H14C17.2792 3 18.9188 3 20.0811 3.91554C20.5111 4.25427 20.8851 4.67502 21.1862 5.15877C22 6.4663 22 8.31087 22 12C22 15.6891 22 17.5337 21.1862 18.8412C20.8851 19.325 20.5111 19.7457 20.0811 20.0845C18.9188 21 17.2792 21 14 21H10C6.72077 21 5.08116 21 3.91891 20.0845C3.48891 19.7457 3.1149 19.325 2.81382 18.8412C2 17.5337 2 15.6891 2 12Z" />
											<path d="M9.5 3L9.5 21M5 7H6M5 10H6" />
										</svg>
									</span>
									{#if !hideCollapseLabel}<span class="name">{collapseLabel}</span>{/if}
								</button>
							{/snippet}
						</TooltipTrigger>
						<TooltipContent class="kit-sidebar-tip" side="right" sideOffset={12}>
							{collapsed ? expandLabel : collapseLabel}
						</TooltipContent>
					</Tooltip>
					{#if footer}<div class="footer">{@render footer(collapsed)}</div>{/if}
				</div>
			</div>
		</aside>
		<div class="page" bind:this={page}>
			{@render children()}
			{#if inset}<div class="edge" aria-hidden="true"></div>{/if}
		</div>
	</div>
</div>

<style>
	.kit-sidebar {
		--open: 15rem;
		--shut: 4rem;

		container-type: inline-size;
		width: 100%;
		min-width: 0;
		height: 100%;
		min-height: inherit;
		color: var(--kit-ink);
	}

	.frame {
		display: grid;
		grid-template-columns: var(--open) minmax(0, 1fr);
		height: 100%;
		min-height: inherit;
		/* Holds the page while it slides over. */
		overflow: clip;
	}

	.frame.collapsed {
		grid-template-columns: var(--shut) minmax(0, 1fr);
	}

	.phone {
		display: none;
	}

	aside {
		min-width: 0;
		min-height: 0;
	}

	/* Always laid out at full width. The page lies over the part that is not needed. */
	.column {
		box-sizing: border-box;
		position: sticky;
		top: 0;
		display: flex;
		flex-direction: column;
		width: var(--open);
		height: 100%;
		max-height: 100dvh;
	}

	.header,
	.end {
		flex: none;
		padding: 0.75rem;
	}

	.footer {
		padding-top: 0.5rem;
	}

	/* With only an icon to fold it, the footer shares its row. Folded, the two stack. */
	.row {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}

	.row > .footer {
		flex: 1;
		order: -1;
		min-width: 0;
		padding-top: 0;
	}

	.row > :global(button) {
		flex: none;
	}

	.collapsed .row {
		flex-direction: column;
		align-items: start;
		width: 2.5rem;
	}

	.collapsed .row > .footer {
		flex: none;
		width: 100%;
	}

	.scroll {
		flex: 1 1 auto;
		min-height: 0;
		padding: 0.75rem;
	}

	.page {
		z-index: 1;
		min-width: 0;
		border-inline-start: 1px solid var(--kit-line);
		background: var(--kit-bg);
		/* The script reads its timing from here. */
		transition: translate var(--kit-slow) var(--kit-ease);
	}

	/* The page still scrolls with the window, so going back finds its place. The edge stays put and hides what passes under it. */
	.inset {
		--frame: color-mix(in srgb, var(--kit-fill) 55%, var(--kit-bg));

		background: var(--frame);
	}

	.inset .page {
		/* Something sticky in the page starts here. */
		--kit-page-top: 0.5rem;

		position: relative;
		margin-block: 0.5rem;
		margin-inline-end: 0.5rem;
		border: 0;
	}

	.edge {
		position: absolute;
		inset: 0;
		z-index: 40;
		pointer-events: none;
	}

	.edge::before {
		position: sticky;
		top: 0.5rem;
		display: block;
		height: min(100%, 100dvh - 1rem);
		border-radius: var(--kit-radius-panel);
		box-shadow:
			0 0 0 1px var(--kit-line),
			0 0 0 2rem var(--frame);
		clip-path: inset(-0.5rem -0.5rem -0.5rem -1px);
		content: '';
	}

	@supports (animation-timeline: scroll()) {
		.fade .edge::before {
			background:
				linear-gradient(var(--kit-bg), transparent) top / 100% var(--fade-top) no-repeat,
				linear-gradient(transparent, var(--kit-bg)) bottom / 100% var(--fade-bottom) no-repeat;
			/* Works like .kit-fade, driven by the window. */
			animation:
				kit-fade-top 1s linear both,
				kit-fade-bottom 1s linear both;
			animation-timeline: scroll(root block), scroll(root block);
			animation-range:
				0 3000rem,
				calc(100% - 3rem) 100%;
		}

		/* Keeps what you move to with the keyboard clear of the fade. */
		:global(html:has(.kit-sidebar.inset.fade)) {
			scroll-padding-block: 3rem;
		}
	}

	:global([dir='rtl']) .edge::before {
		clip-path: inset(-0.5rem -1px -0.5rem -0.5rem);
	}

	ul {
		display: grid;
		gap: 2px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	ul + .title {
		margin-top: 1rem;
	}

	.title {
		padding: 0 0.6875rem 0.25rem;
		color: var(--kit-ink-muted);
		font-size: 0.8125rem;
		line-height: 1.25rem;
		white-space: nowrap;
		transition: opacity var(--kit-fast) var(--kit-ease);
	}

	.item {
		position: relative;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: flex-start;
		gap: 0.75rem;
		width: 100%;
		height: var(--kit-height);
		margin: 0;
		padding: 0 0.6875rem;
		border: 0;
		border-radius: var(--kit-radius-control);
		background: none;
		color: var(--kit-ink);
		font: inherit;
		font-size: 0.875rem;
		text-align: start;
		text-decoration: none;
		white-space: nowrap;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	/* The shade behind an item. Only its clip moves, so nothing is laid out again. */
	.item::before {
		position: absolute;
		inset: 0 auto 0 0;
		z-index: -1;
		width: calc(var(--open) - 1.5rem);
		clip-path: inset(0 round var(--kit-radius-control));
		transition:
			clip-path var(--kit-slow) var(--kit-ease),
			background-color var(--kit-press) ease;
		content: '';
	}

	:is(aside, .sheet) {
		isolation: isolate;
	}

	.sheet .item::before {
		width: 100%;
	}

	.item.alone {
		width: 2.5rem;
	}

	.item.alone::before {
		width: 100%;
		clip-path: inset(0 round var(--kit-radius-control));
	}

	.muted .item {
		color: var(--kit-ink-muted);
		font-size: 0.8125rem;
	}

	.muted :is(.title, .note) {
		font-size: 0.75rem;
	}

	.kit-sidebar .item:is([aria-current], .holds) {
		color: var(--kit-accent-ink);
		font-weight: 500;
	}

	.item:is([aria-current], .holds)::before {
		background: var(--kit-accent-fill);
	}

	.item:focus-visible {
		outline: var(--kit-ring);
		outline-offset: -2px;
	}

	.icon {
		display: grid;
		flex: none;
		place-items: center;
		width: 1.125rem;
		height: 1.125rem;
	}

	.icon > :global(svg) {
		width: 100%;
		height: 100%;
	}

	.letter {
		font-weight: 600;
	}

	svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.name {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.name,
	.note,
	.arrow {
		transition: opacity var(--kit-fast) var(--kit-ease);
	}

	.note {
		color: var(--kit-ink-muted);
		font-size: 0.8125rem;
		font-variant-numeric: tabular-nums;
	}

	.arrow {
		flex: none;
		width: 1rem;
		height: 1rem;
		color: var(--kit-ink-muted);
		transition:
			rotate var(--kit-settle) var(--kit-spring),
			opacity var(--kit-fast) var(--kit-ease);
	}

	.open > .arrow {
		rotate: 90deg;
	}

	/* Under the name of the item that opened them, along a line from its icon. */
	.inner {
		position: relative;
		margin-top: 2px;
		padding-inline-start: 1.875rem;
	}

	.inner::before {
		position: absolute;
		inset-block: 0.25rem;
		inset-inline-start: 1.25rem;
		width: 1px;
		background: var(--kit-line);
		content: '';
	}

	.inner .item::before {
		width: 100%;
	}

	.collapsed :is(.name, .note, .arrow, .title) {
		opacity: 0;
	}

	.collapsed aside .item {
		width: 2.5rem;
	}

	.collapsed aside .item > .name {
		flex: none;
	}

	.collapsed aside .item:not(.alone)::before {
		clip-path: inset(0 calc(100% - 2.5rem) 0 0 round var(--kit-radius-control));
	}

	:global([dir='rtl']) .item::before {
		inset: 0 0 0 auto;
	}

	:global([dir='rtl']) .collapsed aside .item:not(.alone)::before {
		clip-path: inset(0 0 0 calc(100% - 2.5rem) round var(--kit-radius-control));
	}

	@media (hover: hover) and (pointer: fine) {
		.item:hover:not([aria-current], .holds)::before {
			background: var(--kit-fill);
		}

		.muted .item:hover:not([aria-current], .holds) {
			color: var(--kit-ink);
		}
	}

	@container (max-width: 44rem) {
		.frame,
		.frame.collapsed {
			grid-template-rows: auto minmax(0, 1fr);
			grid-template-columns: minmax(0, 1fr);
		}

		aside {
			display: none;
		}

		.phone {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 1rem;
			padding: 0.75rem 1rem;
			border-bottom: 1px solid var(--kit-line);
		}

		.phone > :global(.kit-button) {
			margin-inline-start: auto;
		}

		.page {
			border: 0;
		}

		.inset .page {
			--kit-page-top: 0px;

			margin: 0;
		}

		.edge {
			display: none;
		}
	}

	.sheet {
		display: grid;
		gap: 1rem;
		margin-inline: -0.6875rem;
	}

	@media (prefers-reduced-motion: reduce) {
		.item::before,
		.arrow {
			transition: none;
		}
	}

	:global {
		.kit-sidebar-tip {
			padding: 0.375rem 0.625rem;
			border: 0;
			border-radius: var(--kit-radius-small);
			background: var(--kit-ink);
			color: var(--kit-on-ink);
			font-size: 0.8125rem;
			font-weight: 400;
			line-height: 1.125rem;
			transform-origin: var(--transform-origin);
			transition:
				opacity var(--kit-press) var(--kit-ease),
				scale var(--kit-fast) var(--kit-ease);
		}

		.kit-sidebar-tip:is([data-starting-style], [data-ending-style]) {
			opacity: 0;
			scale: 0.96;
		}
	}
</style>
