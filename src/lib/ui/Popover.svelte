<script lang="ts">
	import type { Snippet } from 'svelte';
	import {
		Popover,
		PopoverContent,
		PopoverDescription,
		PopoverTitle,
		PopoverTrigger
	} from '@ui-sdk/svelte/popover';
	import { reachable } from './reachable';

	type Props = {
		trigger: string;
		/** Sits before the trigger's text. */
		icon?: Snippet;
		/** Shows only the icon. The trigger's text still names the button. */
		iconOnly?: boolean;
		title: string;
		description?: string;
		side?: 'top' | 'right' | 'bottom' | 'left';
		align?: 'start' | 'center' | 'end';
		/** Looks for the trigger, like "ghost small". */
		class?: string;
		/** More room, for a list. */
		wide?: boolean;
		open?: boolean;
		/** Use `PopoverClose` for a button that closes it. */
		children?: Snippet;
	};

	let {
		trigger,
		icon,
		iconOnly = false,
		title,
		description,
		side = 'bottom',
		align = 'start',
		class: className = '',
		wide = false,
		open = $bindable(false),
		children
	}: Props = $props();
</script>

<Popover bind:open>
	<PopoverTrigger class={['kit-button', className, { square: iconOnly }]} aria-label={iconOnly ? trigger : undefined}>
		{@render icon?.()}{#if !iconOnly}{trigger}{/if}
	</PopoverTrigger>
	<PopoverContent class={['kit-popover', { wide }]} {side} {align} sideOffset={6}>
		<div class="content kit-fade" {@attach reachable}>
			<header>
				<PopoverTitle class="kit-popover-title">{title}</PopoverTitle>
				{#if description}
					<PopoverDescription class="kit-popover-description">{description}</PopoverDescription>
				{/if}
			</header>
			{@render children?.()}
		</div>
	</PopoverContent>
</Popover>

<style>
	.content {
		display: grid;
		gap: 0.875rem;
		padding: 1rem;
	}

	.content:focus-visible {
		outline: none;
	}

	header {
		display: grid;
		gap: 0.125rem;
	}

	:global {
		.kit-popover {
			box-sizing: border-box;
			display: flex;
			flex-direction: column;
			width: min(20rem, calc(100vw - 2rem));
			max-width: none;
			max-height: var(--available-height);
			padding: 0;
			overflow: hidden;
			border: 1px solid var(--kit-line);
			border-radius: var(--kit-radius-layer);
			background: var(--kit-surface);
			box-shadow: var(--kit-shadow);
			color: var(--kit-ink);
			transform-origin: var(--transform-origin);
			transition:
				opacity var(--kit-fast) var(--kit-ease),
				translate var(--kit-settle) var(--kit-spring),
				scale var(--kit-settle) var(--kit-spring);
		}

		.kit-popover.wide {
			width: min(26rem, calc(100vw - 2rem));
		}

		.kit-popover:has(> .content:focus-visible) {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		.kit-popover:is([data-starting-style], [data-ending-style]) {
			opacity: 0;
			translate: 0 -0.5rem;
			scale: 0.94;
		}

		.kit-popover[data-side='top']:is([data-starting-style], [data-ending-style]) {
			translate: 0 0.5rem;
		}

		.kit-popover[data-side='left']:is([data-starting-style], [data-ending-style]) {
			translate: 0.5rem 0;
		}

		.kit-popover[data-side='right']:is([data-starting-style], [data-ending-style]) {
			translate: -0.5rem 0;
		}

		.kit-popover[data-ending-style] {
			transition-duration: var(--kit-press);
			transition-timing-function: var(--kit-ease);
		}

		.kit-popover .kit-popover-title {
			margin: 0;
			font-size: 0.9375rem;
			font-weight: 600;
			line-height: 1.5rem;
			letter-spacing: -0.01em;
		}

		.kit-popover .kit-popover-description {
			margin: 0;
			color: var(--kit-ink-muted);
			font-size: 0.875rem;
			line-height: 1.25rem;
			text-wrap: pretty;
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-popover:is([data-starting-style], [data-ending-style]) {
				translate: none !important;
				scale: 1;
			}
		}
	}
</style>
