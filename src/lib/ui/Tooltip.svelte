<script lang="ts">
	import {
		Tooltip,
		TooltipContent,
		TooltipShortcut,
		TooltipTrigger
	} from '@ui-sdk/svelte/tooltip';
	import type { Snippet } from 'svelte';

	type Props = {
		/** Plain text only: links inside can't be reached. Leave it empty to show nothing. */
		text: string;
		/** Without one, pressing the button shows the text, so it works on touch screens too. */
		onclick?: () => void;
		/** Names a button whose text explains something, like "About storage". */
		label?: string;
		/** Shown after the text, like "mod+z". Your app handles the key itself. */
		shortcut?: string;
		/** Turns the button off but keeps it reachable, so the text can say why. */
		blocked?: boolean;
		side?: 'top' | 'right' | 'bottom' | 'left';
		/** Looks for the button, like "square" or "ghost small". */
		class?: string;
		/** What the button shows. With only an icon, `text` becomes its name. */
		children: Snippet;
	};

	let {
		text,
		onclick,
		label,
		shortcut,
		blocked = false,
		side = 'top',
		class: className = '',
		children
	}: Props = $props();
</script>

<Tooltip delay={250} disabled={!text} toggleable={blocked || !onclick} {shortcut}>
	<TooltipTrigger
		class="kit-button {className}"
		aria-label={label}
		aria-disabled={blocked || undefined}
		data-disabled={blocked ? '' : undefined}
		onclick={() => {
			if (!blocked) onclick?.();
		}}
	>
		{@render children()}
	</TooltipTrigger>
	<TooltipContent class="kit-tooltip" {side} sideOffset={8} collisionPadding={8}>
		{text}{#if shortcut}<TooltipShortcut class="kit-tooltip-shortcut" />{/if}
	</TooltipContent>
</Tooltip>

<style>
	:global {
		.kit-tooltip {
			max-width: 15rem;
			padding: 0.5rem 0.75rem;
			border: 0;
			border-radius: var(--kit-radius-small);
			background: var(--kit-ink);
			box-shadow: 0 8px 24px -8px rgb(0 0 0 / 0.25);
			color: var(--kit-on-ink);
			font-size: 0.8125rem;
			font-weight: 400;
			line-height: 1.125rem;
			text-align: start;
			text-wrap: pretty;
			transform-origin: var(--transform-origin);
			transition:
				opacity var(--kit-fast) var(--kit-ease),
				filter var(--kit-base) var(--kit-ease),
				translate var(--kit-settle) var(--kit-spring),
				scale var(--kit-settle) var(--kit-spring);
		}

		.kit-tooltip:is([data-starting-style], [data-ending-style]) {
			opacity: 0;
			filter: blur(2px);
			translate: 0 -0.25rem;
			scale: 0.96;
		}

		.kit-tooltip[data-side='top']:is([data-starting-style], [data-ending-style]) {
			translate: 0 0.25rem;
		}

		.kit-tooltip:is([data-side='left'], [data-side='right']):is([data-starting-style], [data-ending-style]) {
			translate: none;
		}

		.kit-tooltip[data-ending-style] {
			transition-duration: var(--kit-press);
			transition-timing-function: var(--kit-ease);
		}

		/* Moving along a toolbar reads as one tooltip: the next one is simply there. */
		.kit-tooltip[data-instant]:is([data-starting-style], [data-ending-style]) {
			filter: none;
			translate: none;
			scale: 1;
		}

		.kit-tooltip-shortcut {
			margin-inline-start: 0.625rem;
			color: color-mix(in srgb, var(--kit-on-ink) 68%, var(--kit-ink));
			font: inherit;
			white-space: nowrap;
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-tooltip:is([data-starting-style], [data-ending-style]) {
				filter: none;
				translate: none !important;
				scale: 1;
			}
		}
	}
</style>
