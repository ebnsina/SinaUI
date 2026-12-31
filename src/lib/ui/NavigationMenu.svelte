<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type NavigationLink = {
		label: string;
		href: string;
		/** A line about what is there. */
		text?: string;
		/** Gets the link, so one snippet can draw every icon. */
		icon?: Snippet<[NavigationLink]>;
	};
	export type NavigationEntry = {
		label: string;
		/** Goes straight to a page. */
		href?: string;
		/** Or opens a panel with these. */
		links?: NavigationLink[];
	};
</script>

<script lang="ts">
	import {
		NavigationMenu,
		NavigationMenuContent,
		NavigationMenuItem,
		NavigationMenuLink,
		NavigationMenuList,
		NavigationMenuTrigger,
		NavigationMenuViewport
	} from '@ui-sdk/svelte/navigation-menu';
	import Drawer from './Drawer.svelte';
	import { words } from './words';

	type Props = {
		/** Names the menu for screen readers, like "Main". */
		label: string;
		items: NavigationEntry[];
		/** The address of the page people are on. */
		current?: string;
		/** The button that opens it all where there is no room for a row. */
		menuLabel?: string;
	};

	let { label, items, current, menuLabel = words.menu }: Props = $props();

	let open = $state(false);
	const holds = (item: NavigationEntry) => item.links?.some(({ href }) => href === current);
</script>

{#snippet inside(link: NavigationLink)}
	{#if link.icon}<span class="kit-nav-icon" aria-hidden="true">{@render link.icon(link)}</span>{/if}
	<span class="kit-nav-words">
		<span class="kit-nav-name">{link.label}</span>
		{#if link.text}<span class="kit-nav-text">{link.text}</span>{/if}
	</span>
{/snippet}

<div class="kit-nav">
	<div class="row">
		<NavigationMenu aria-label={label} delay={80} class="kit-nav-menu">
			<NavigationMenuList class="kit-nav-list">
				{#each items as item (item.label)}
					<NavigationMenuItem value={item.label} class="kit-nav-item">
						{#if item.links}
							<NavigationMenuTrigger class="kit-nav-top" data-holds={holds(item) ? '' : undefined}>
								{item.label}
								<svg viewBox="0 0 24 24" aria-hidden="true">
									<path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9" />
								</svg>
							</NavigationMenuTrigger>
							<NavigationMenuContent class="kit-nav-panel">
								<ul class={{ two: item.links.length > 3 }}>
									{#each item.links as link (link.href)}
										<li>
											<NavigationMenuLink
												href={link.href}
												current={link.href === current}
												class="kit-nav-link"
											>
												{@render inside(link)}
											</NavigationMenuLink>
										</li>
									{/each}
								</ul>
							</NavigationMenuContent>
						{:else}
							<NavigationMenuLink href={item.href} current={item.href === current} class="kit-nav-top">
								{item.label}
							</NavigationMenuLink>
						{/if}
					</NavigationMenuItem>
				{/each}
			</NavigationMenuList>
			<NavigationMenuViewport class="kit-nav-view" align="start" sideOffset={6} collisionPadding={16} />
		</NavigationMenu>
	</div>
	<div class="small">
		<Drawer trigger={menuLabel} title={menuLabel} bind:open>
			<nav aria-label={label}>
				{#each items as item (item.label)}
					{#if item.links}
						<h3>{item.label}</h3>
						<ul>
							{#each item.links as link (link.href)}
								<li>
									<a
										class="kit-nav-link"
										href={link.href}
										aria-current={link.href === current ? 'page' : undefined}
										onclick={() => (open = false)}
									>
										{@render inside(link)}
									</a>
								</li>
							{/each}
						</ul>
					{:else}
						<a
							class="kit-nav-link"
							href={item.href}
							aria-current={item.href === current ? 'page' : undefined}
							onclick={() => (open = false)}
						>
							<span class="kit-nav-words"><span class="kit-nav-name">{item.label}</span></span>
						</a>
					{/if}
				{/each}
			</nav>
		</Drawer>
	</div>
</div>

<style>
	.kit-nav {
		container-type: inline-size;
		width: 100%;
		min-width: 0;
	}

	.small {
		display: none;
	}

	@container (max-width: 34rem) {
		.row {
			display: none;
		}

		.small {
			display: block;
		}
	}

	svg {
		width: 1rem;
		height: 1rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition: rotate var(--kit-settle) var(--kit-spring);
	}

	ul {
		display: grid;
		gap: 2px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* The rows in the drawer start on the line of its title. */
	nav {
		display: grid;
		gap: 2px;
		margin-inline: -0.75rem;
	}

	nav > h3 {
		margin: 1rem 0 0.25rem;
		padding-inline: 0.75rem;
		color: var(--kit-ink-muted);
		font-size: 0.8125rem;
		font-weight: 400;
		line-height: 1.25rem;
	}

	nav > h3:first-child {
		margin-top: 0;
	}

	:global {
		.kit-nav-menu {
			width: max-content;
			max-width: 100%;
		}

		.kit-nav-list {
			display: flex;
			gap: 0.25rem;
			margin: 0;
			padding: 0;
			list-style: none;
		}

		.kit-nav-item {
			margin: 0;
		}

		.kit-nav-top {
			box-sizing: border-box;
			display: inline-flex;
			align-items: center;
			gap: 0.25rem;
			height: var(--kit-height);
			margin: 0;
			padding: 0 0.75rem;
			border: 0;
			border-radius: var(--kit-radius-control);
			outline: none;
			background: transparent;
			box-shadow: none;
			color: var(--kit-ink);
			font: inherit;
			font-size: 0.875rem;
			font-weight: 500;
			text-decoration: none;
			white-space: nowrap;
			cursor: pointer;
			-webkit-user-select: none;
			user-select: none;
			-webkit-tap-highlight-color: transparent;
			transition: background-color var(--kit-press) ease;
		}

		.kit-nav-top:is([data-open], [data-current], [data-holds]) {
			background: var(--kit-fill);
		}

		.kit-nav-top:is([data-current], [data-holds]) {
			background: var(--kit-accent-fill);
			color: var(--kit-accent-ink);
		}

		.kit-nav-top[data-open] > svg {
			rotate: 180deg;
		}

		:is(.kit-nav-top, .kit-nav-link):focus-visible {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		/* One panel for all. It glides to the next button and takes the size of what it holds. */
		.kit-nav-view {
			box-sizing: border-box;
			width: var(--viewport-width);
			max-width: calc(100vw - 2rem);
			height: var(--viewport-height);
			margin: 0;
			padding: 0;
			overflow: clip;
			border: 1px solid var(--kit-line);
			border-radius: var(--kit-radius-layer);
			background: var(--kit-surface);
			box-shadow: var(--kit-shadow);
			color: var(--kit-ink);
			transform-origin: var(--transform-origin);
			transition:
				left var(--kit-slow) var(--kit-ease),
				width var(--kit-slow) var(--kit-ease),
				height var(--kit-slow) var(--kit-ease),
				opacity var(--kit-fast) var(--kit-ease),
				translate var(--kit-settle) var(--kit-spring),
				scale var(--kit-settle) var(--kit-spring);
		}

		.kit-nav-view:is([data-starting-style], [data-ending-style]) {
			opacity: 0;
			translate: 0 -0.375rem;
			scale: 0.97;
		}

		.kit-nav-view[data-ending-style] {
			transition-duration: var(--kit-press);
			transition-timing-function: var(--kit-ease);
		}

		.kit-nav-view > .kit-nav-panel {
			position: absolute;
			inset-block-start: 0;
			inset-inline-start: 0;
			box-sizing: border-box;
			width: max-content;
			max-width: calc(100vw - 2rem - 2px);
			margin: 0;
			padding: 0.5rem;
			border: 0;
			background: none;
			box-shadow: none;
			transition:
				translate var(--kit-slow) var(--kit-ease),
				opacity var(--kit-base) var(--kit-ease);
		}

		.kit-nav-panel[data-motion]:is([data-starting-style], [data-ending-style]) {
			opacity: 0;
		}

		.kit-nav-panel:is([data-motion='from-end'][data-starting-style], [data-motion='to-end'][data-ending-style]) {
			translate: 3rem 0;
		}

		.kit-nav-panel:is([data-motion='from-start'][data-starting-style], [data-motion='to-start'][data-ending-style]) {
			translate: -3rem 0;
		}

		.kit-nav-panel > ul {
			width: auto;
			grid-template-columns: 17rem;
		}

		.kit-nav-panel > ul.two {
			grid-template-columns: repeat(2, 15rem);
		}

		.kit-nav-link {
			box-sizing: border-box;
			display: flex;
			flex-direction: row;
			gap: 0.75rem;
			min-height: var(--kit-height);
			margin: 0;
			padding: 0.625rem 0.75rem;
			border-radius: var(--kit-radius-small);
			outline: none;
			background: transparent;
			box-shadow: none;
			color: var(--kit-ink);
			font-size: 0.875rem;
			font-weight: 400;
			line-height: 1.25rem;
			text-align: start;
			text-decoration: none;
			transition: background-color var(--kit-press) ease;
		}

		.kit-nav-link:focus-visible {
			outline-offset: -2px;
		}

		.kit-nav-link[aria-current] {
			background: var(--kit-accent-fill);
			color: var(--kit-accent-ink);
		}

		.kit-nav-icon {
			display: grid;
			flex: none;
			place-items: center;
			min-width: 1.25rem;
			min-height: 1.25rem;
		}

		.kit-nav-icon > svg {
			width: 1.125rem;
			height: 1.125rem;
		}

		.kit-nav-link .kit-nav-words {
			display: grid;
			color: inherit;
			gap: 0.125rem;
			min-width: 0;
		}

		.kit-nav-link .kit-nav-name {
			color: inherit;
			font-size: 0.875rem;
			font-weight: 500;
			line-height: 1.25rem;
		}

		.kit-nav-link .kit-nav-text {
			color: var(--kit-ink-muted);
			font-size: 0.8125rem;
			line-height: 1.125rem;
			text-wrap: pretty;
		}

		@media (hover: hover) and (pointer: fine) {
			:is(.kit-nav-top, .kit-nav-link):hover:not([aria-current], [data-holds]) {
				background: var(--kit-fill);
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-nav-view,
			.kit-nav-panel {
				translate: none !important;
				scale: 1 !important;
				transition: opacity var(--kit-fast) var(--kit-ease);
			}
		}
	}
</style>
