<script lang="ts" generics="Tab extends { value: string; label: string; disabled?: boolean }">
	import { tick, type Snippet } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from '@ui-sdk/svelte/tabs';
	import GlidingHeight from './GlidingHeight.svelte';

	type Props = {
		label: string;
		tabs: Tab[];
		value?: string | null;
		panel: Snippet<[Tab]>;
	};

	let { label, tabs, value = $bindable(tabs[0]?.value ?? null), panel }: Props = $props();

	// Arrow keys can fire many times a second, so keyboard moves are instant.
	let instant = $state(false);
	let direction = $state(1);

	// Only a tab change glides. Resizing the window must follow at once.
	let gliding = $state(false);

	let scroller: HTMLElement;

	/** Brings a half hidden tab all the way in. Only the row of tabs scrolls, never the page. */
	async function reveal() {
		await tick();
		const tab = scroller.querySelector<HTMLElement>('[data-selected]');
		if (!tab) return;
		const [row, at] = [scroller.getBoundingClientRect(), tab.getBoundingClientRect()];
		const room = 40;
		const by = Math.min(0, at.left - row.left - room) || Math.max(0, at.right - row.right + room);
		scroller.scrollBy({ left: by, behavior: instant || prefersReducedMotion.current ? 'instant' : 'smooth' });
	}

	function follow(next: string | null) {
		const place = (value: string | null) => tabs.findIndex((tab) => tab.value === value);
		direction = place(next) < place(value) ? -1 : 1;
	}
</script>

<Tabs
	bind:value
	class="kit-tabs"
	style="--direction: {direction}"
	data-instant={instant || undefined}
	onValueChange={(next, details) => {
		instant = details.source === 'keyboard';
		gliding = !instant;
		follow(next);
		void reveal();
	}}
>
	<div class="kit-tabs-frame">
		<!-- What scrolls sits inside the frame, so the fade never touches the background. -->
		<div class="kit-tabs-scroll kit-fade" bind:this={scroller}>
			<TabsList aria-label={label} class="kit-tabs-list">
				<TabsIndicator class="kit-tabs-indicator" />
				{#each tabs as tab (tab.value)}
					<TabsTab value={tab.value} disabled={tab.disabled} class="kit-tab">{tab.label}</TabsTab>
				{/each}
			</TabsList>
		</div>
	</div>
	<GlidingHeight bind:gliding>
		{#each tabs as tab (tab.value)}
			<TabsPanel value={tab.value} class="kit-tabs-panel">{@render panel(tab)}</TabsPanel>
		{/each}
	</GlidingHeight>
</Tabs>

<style>
	:global {
		.kit-tabs {
			display: grid;
			gap: 1rem;
			width: 100%;
			min-width: 0;
		}

		.kit-tabs-frame {
			justify-self: start;
			min-width: 0;
			max-width: 100%;
			border-radius: var(--kit-radius-control);
			background: var(--kit-fill);
		}

		.kit-tabs-scroll {
			border-radius: inherit;
			scrollbar-width: none;
		}

		/* As wide as its tabs, so the marker reaches the ones out of view. */
		.kit-tabs-list {
			position: relative;
			display: flex;
			gap: 0;
			box-sizing: border-box;
			width: max-content;
			height: auto;
			padding: 3px;
			border: 0;
			border-radius: 0;
			background: none;
		}

		.kit-tabs-indicator {
			position: absolute;
			inset: 0;
			width: auto;
			height: auto;
			border: 0;
			border-radius: 0;
			background: var(--kit-raised);
			box-shadow: none;
			clip-path: inset(
				var(--active-tab-top) calc(100% - var(--active-tab-left) - var(--active-tab-width))
					calc(100% - var(--active-tab-top) - var(--active-tab-height)) var(--active-tab-left) round
					max(0px, var(--kit-radius-control) - 3px)
			);
			transition: clip-path var(--kit-settle) var(--kit-spring);
		}

		.kit-tabs-indicator:not([data-visible]) {
			opacity: 0;
		}

		.kit-tab {
			position: relative;
			height: calc(var(--kit-height) - 6px);
			margin: 0;
			padding: 0 calc(var(--kit-pad) + 0.125rem);
			border: 0;
			border-radius: max(0px, var(--kit-radius-control) - 3px);
			background: transparent;
			box-shadow: none;
			color: var(--kit-ink-muted);
			font: inherit;
			font-size: 0.875rem;
			font-weight: 500;
			white-space: nowrap;
			cursor: pointer;
			transition: color var(--kit-fast) ease;
		}

		.kit-tab[data-selected] {
			color: var(--kit-accent-ink);
		}

		.kit-tab[data-disabled] {
			opacity: 0.6;
			cursor: not-allowed;
		}

		/* The open tab is the focused one, so the ring goes around the list, where nothing cuts it. */
		.kit-tab:focus-visible {
			outline: none;
		}

		.kit-tabs-frame:has(.kit-tab:focus-visible) {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		.kit-tabs-panel {
			padding: 0;
			color: var(--kit-ink);
			font-size: 0.9375rem;
			line-height: 1.5rem;
			transition:
				translate var(--kit-settle) var(--kit-spring),
				filter var(--kit-base) var(--kit-ease),
				opacity var(--kit-base) var(--kit-ease);
		}

		/* Comes in from the side of the tab that was pressed. */
		.kit-tabs-panel[data-starting-style] {
			translate: calc(var(--direction) * 0.75rem);
			filter: blur(4px);
			opacity: 0;
		}

		[dir='rtl'] .kit-tabs-panel[data-starting-style] {
			translate: calc(var(--direction) * -0.75rem);
		}

		.kit-tabs-panel:focus-visible {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		.kit-tabs-panel[data-ending-style] {
			display: none;
		}

		.kit-tabs-indicator[data-activation-direction='none'],
		.kit-tabs[data-instant] :is(.kit-tabs-indicator, .kit-tab, .kit-tabs-panel) {
			transition: none;
		}

		@media (hover: hover) and (pointer: fine) {
			.kit-tab:hover:not([data-selected], [data-disabled]) {
				color: var(--kit-ink);
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-tabs-indicator {
				transition: none;
			}

			.kit-tabs-panel {
				transition: opacity var(--kit-fast) var(--kit-ease);
			}
		}
	}
</style>
