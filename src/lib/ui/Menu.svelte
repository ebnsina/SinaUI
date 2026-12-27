<script lang="ts">
	import {
		Menu,
		MenuContent,
		MenuContextTrigger,
		MenuItem,
		MenuItemIcon,
		MenuRadioGroup,
		MenuRadioItem,
		MenuSeparator,
		MenuTrigger
	} from '@ui-sdk/svelte/menu';
	import type { Snippet } from 'svelte';
	import { glide } from './glide';

	type Action = {
		value: string;
		label: string;
		icon?: Snippet;
		/** Shown at the end of the row, like "mod+d". Your app handles the key itself. */
		shortcut?: string;
		disabled?: boolean;
		/** Draws a line above, to set a group apart. */
		separated?: boolean;
		/** Makes the row a setting: its label, then one icon for each choice. The menu stays open. */
		choices?: { value: string; label: string; icon: Snippet }[];
		/** The choice that is on. */
		chosen?: string;
	};
	type Props = {
		label: string;
		items: Action[];
		/** Receives the value of the action, or of the choice. */
		onaction: (value: string) => void;
		/** Sits before the label. */
		icon?: Snippet;
		align?: 'start' | 'center' | 'end';
		/** Looks for the button, like "solid" or "ghost small". */
		class?: string;
		/** Shown in the button instead of the label and arrow. The label still names it. */
		trigger?: Snippet;
		/** Opens the menu at a right-click or long press inside this, instead of from a button. */
		area?: Snippet;
	};

	let {
		label,
		items,
		onaction,
		icon,
		align = 'start',
		class: className = '',
		trigger,
		area
	}: Props = $props();

	/** Browsers on a Mac send no right-click for Shift+F10, so this sends it. */
	function openFromKeyboard(event: KeyboardEvent) {
		if (event.key !== 'F10' || !event.shiftKey) return;
		event.preventDefault();
		const area = event.currentTarget as HTMLElement;
		const { left, top, width, height } = area.getBoundingClientRect();
		area.dispatchEvent(
			new MouseEvent('contextmenu', {
				bubbles: true,
				cancelable: true,
				clientX: left + width / 2,
				clientY: top + height / 2
			})
		);
	}
</script>

<Menu onAction={(value) => onaction(value)}>
	{#if area}
		<MenuContextTrigger
			class="kit-menu-area"
			tabindex={0}
			role="group"
			aria-label={label}
			onkeydown={openFromKeyboard}
		>
			{@render area()}
		</MenuContextTrigger>
	{:else}
		<MenuTrigger class="kit-button {className}" aria-label={trigger && label}>
			{#if trigger}
				{@render trigger()}
			{:else}
				{@render icon?.()}{label}
				<svg class="kit-menu-arrow" viewBox="0 0 24 24" width="1.125rem" height="1.125rem" aria-hidden="true">
					<path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9" />
				</svg>
			{/if}
		</MenuTrigger>
	{/if}
	<MenuContent class="kit-menu" {align} sideOffset={6} aria-label={area && label}>
		<div class="kit-fade">
			<div class="items">
				<span class="highlight" aria-hidden="true" {@attach glide('[data-highlighted]')}></span>
				{#each items as item (item.value)}
					{#if item.separated}<MenuSeparator class="kit-menu-separator" />{/if}
					{#if item.choices}
						<MenuRadioGroup
							class="kit-menu-choices"
							name={item.value}
							aria-label={item.label}
							value={item.chosen}
							onValueChange={(value) => onaction(value)}
						>
							<span aria-hidden="true">{item.label}</span>
							{#each item.choices as choice (choice.value)}
								<MenuRadioItem class="kit-menu-choice" value={choice.value} label={choice.label} aria-label={choice.label}>
									{@render choice.icon()}
								</MenuRadioItem>
							{/each}
						</MenuRadioGroup>
					{:else}
						<MenuItem
							value={item.value}
							disabled={item.disabled}
							shortcut={item.shortcut}
							class="kit-menu-item"
						>
							{#if item.icon}
								<MenuItemIcon class="kit-menu-icon">{@render item.icon()}</MenuItemIcon>
							{/if}
							{item.label}
						</MenuItem>
					{/if}
				{/each}
			</div>
		</div>
	</MenuContent>
</Menu>

<style>
	.items {
		position: relative;
		padding: 4px;
	}

	.highlight {
		position: absolute;
		inset: 0;
		background: var(--kit-fill);
		opacity: 0;
		pointer-events: none;
	}

	.highlight:global([data-gliding]) {
		transition: clip-path var(--kit-fast) var(--kit-ease);
	}

	:global {
		.kit-menu-arrow {
			flex: none;
			margin-inline-end: -0.25rem;
			fill: none;
			stroke: currentColor;
			stroke-width: 1.5;
			stroke-linecap: round;
			stroke-linejoin: round;
			transition: rotate var(--kit-settle) var(--kit-spring);
		}

		.square > .kit-menu-arrow {
			margin: 0;
		}

		[aria-expanded='true'] > .kit-menu-arrow {
			rotate: 180deg;
		}

		.kit-menu-area {
			border-radius: var(--kit-radius-control);
			-webkit-touch-callout: none;
		}

		.kit-menu-area:focus-visible {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		/* Quieter than the words, until its row is the one. */
		.kit-menu-icon {
			display: grid;
			flex: none;
			color: var(--kit-ink-muted);
			transition: color var(--kit-press) ease;
		}

		[data-highlighted] > .kit-menu-icon {
			color: inherit;
		}

		.kit-menu [data-slot='menu-shortcut'] {
			margin-inline-start: auto;
			padding-inline-start: 1.5rem;
			color: var(--kit-ink-muted);
			font: inherit;
			font-size: 0.8125rem;
			letter-spacing: 0.04em;
		}

		.kit-menu {
			display: flex;
			flex-direction: column;
			min-width: 12rem;
			max-height: var(--available-height);
			padding: 0;
			overflow: hidden;
			border: 1px solid var(--kit-line);
			border-radius: var(--kit-radius-layer);
			background: var(--kit-surface);
			box-shadow: var(--kit-shadow);
			transform-origin: var(--transform-origin);
			transition:
				opacity var(--kit-fast) var(--kit-ease),
				translate var(--kit-settle) var(--kit-spring),
				scale var(--kit-settle) var(--kit-spring);
		}

		.kit-menu:is([data-starting-style], [data-ending-style]) {
			opacity: 0;
			translate: 0 -0.5rem;
			scale: 0.94;
		}

		.kit-menu[data-side='top']:is([data-starting-style], [data-ending-style]) {
			translate: 0 0.5rem;
		}

		.kit-menu[data-ending-style] {
			transition-duration: var(--kit-press);
			transition-timing-function: var(--kit-ease);
		}

		.kit-menu[data-modality='keyboard'],
		.kit-menu[data-modality='keyboard'] .highlight {
			transition: none;
		}

		.kit-menu-item {
			position: relative;
			display: flex;
			align-items: center;
			gap: 0.625rem;
			min-height: var(--kit-row);
			padding: 0 calc(var(--kit-pad) - 0.125rem);
			border-radius: max(0px, var(--kit-radius-layer) - 5px);
			background: transparent;
			color: var(--kit-ink);
			font-size: 0.875rem;
			cursor: pointer;
		}

		.kit-menu-item[data-highlighted] {
			background: transparent;
			outline: none;
		}

		.kit-menu-item[data-disabled] {
			color: var(--kit-ink-muted);
			opacity: 0.6;
			cursor: not-allowed;
		}

		.kit-menu-choices {
			display: flex;
			align-items: center;
			gap: 2px;
			min-height: var(--kit-row);
			padding-inline-start: calc(var(--kit-pad) - 0.125rem);
			font-size: 0.875rem;
		}

		.kit-menu-choices > span {
			margin-inline-end: auto;
			padding-inline-end: 1rem;
		}

		.kit-menu-choice {
			position: relative;
			display: grid;
			place-items: center;
			width: var(--kit-row);
			height: var(--kit-row);
			padding: 0;
			border-radius: max(0px, var(--kit-radius-layer) - 5px);
			outline: none;
			color: var(--kit-ink-muted);
			cursor: pointer;
		}

		.kit-menu-choice[data-highlighted] {
			color: var(--kit-ink);
		}

		.kit-menu-choice[aria-checked='true'] {
			background: var(--kit-accent-fill);
			color: var(--kit-accent-ink);
		}

		/* The shade is hidden behind the one that is on, so the keyboard needs a ring there. */
		.kit-menu[data-modality='keyboard'] .kit-menu-choice[data-highlighted] {
			outline: var(--kit-ring);
			outline-offset: -2px;
		}

		.kit-menu-separator {
			height: 1px;
			margin: 4px 0.625rem;
			border: 0;
			background: var(--kit-line);
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-menu:is([data-starting-style], [data-ending-style]) {
				translate: none !important;
				scale: 1;
			}

			.kit-menu-arrow,
			.kit-menu .highlight {
				transition: none;
			}
		}
	}
</style>
