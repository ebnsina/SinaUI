<script lang="ts">
	import type { Snippet } from 'svelte';
	import {
		Command,
		CommandEmpty,
		CommandGroup,
		CommandGroupLabel,
		CommandInput,
		CommandItem,
		CommandItemIcon,
		CommandItemText,
		CommandList,
		CommandShortcut
	} from '@ui-sdk/svelte/command';
	import {
		Dialog,
		DialogBackdrop,
		DialogContent,
		DialogTitle,
		DialogTrigger
	} from '@ui-sdk/svelte/dialog';
	import { glide } from './glide';
	import { words } from './words';

	type Entry = {
		value: string;
		label: string;
		icon?: Snippet;
		/** A few quiet words after the label. */
		note?: string;
		/** Other words that find it. */
		keywords?: string[];
		/** Runs it while the palette is open, like "mod+d". */
		shortcut?: string;
	};
	type Props = {
		/** Names the palette for screen readers. */
		title: string;
		groups: { label: string; items: Entry[] }[];
		onselect: (value: string) => void;
		placeholder?: string;
		emptyLabel?: string;
		/** Opens it from anywhere, like "mod+k". */
		shortcut?: string;
		open?: boolean;
		/** What the trigger button shows. */
		children: Snippet;
	};

	let {
		title,
		groups,
		onselect,
		placeholder = words.search,
		emptyLabel = words.noMatch,
		shortcut,
		open = $bindable(false),
		children
	}: Props = $props();

	// People open this dozens of times a day from the keyboard, so only a click animates it.
	let instant = $state(true);

	function run(value: string) {
		open = false;
		onselect(value);
	}
</script>

<Dialog bind:open onOpenChange={(_, details) => (instant = details.source === 'keyboard')}>
	<DialogTrigger class="kit-button" {shortcut}>{@render children()}</DialogTrigger>
	<DialogBackdrop class="kit-command-backdrop" data-instant={instant || undefined} />
	<DialogContent class="kit-command-dialog" data-instant={instant || undefined}>
		<DialogTitle class="kit-command-title">{title}</DialogTitle>
		<Command onAction={run} class="kit-command">
			<div class="field">
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path d="M17 17L21 21" />
					<path d="M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z" />
				</svg>
				<CommandInput aria-label={title} {placeholder} class="kit-command-input" />
			</div>
			<CommandEmpty class="kit-command-empty">{emptyLabel}</CommandEmpty>
			<CommandList class="kit-command-list kit-fade">
				<div class="items">
					<span class="highlight" aria-hidden="true" {@attach glide('[data-highlighted]')}></span>
					{#each groups as group (group.label)}
						<CommandGroup class="kit-command-group">
							<CommandGroupLabel class="kit-command-group-label">{group.label}</CommandGroupLabel>
							{#each group.items as item (item.value)}
								<CommandItem
									value={item.value}
									label={item.label}
									keywords={item.keywords}
									shortcut={item.shortcut}
									class="kit-command-item"
								>
									{#if item.icon}
										<CommandItemIcon class="kit-command-icon">{@render item.icon()}</CommandItemIcon>
									{/if}
									<CommandItemText class="kit-command-text">{item.label}</CommandItemText>
									{#if item.note}<span class="note">{item.note}</span>{/if}
									{#if item.shortcut}
										<CommandShortcut class="kit-command-keys">
											{#snippet children(state)}{state.text}{/snippet}
										</CommandShortcut>
									{/if}
								</CommandItem>
							{/each}
						</CommandGroup>
					{/each}
				</div>
			</CommandList>
		</Command>
	</DialogContent>
</Dialog>

<style>
	.field {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding-inline-start: 1.125rem;
		border-bottom: 1px solid var(--kit-line);
	}

	.field svg {
		flex: none;
		width: 1.125rem;
		height: 1.125rem;
		fill: none;
		stroke: var(--kit-ink-muted);
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.items {
		position: relative;
		padding: 0.5rem;
	}

	/* Nothing matched, so only the message below takes space. */
	.items:not(:has(:global([role='option']:not([hidden])))) {
		padding: 0;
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

	.note {
		overflow: hidden;
		color: var(--kit-ink-muted);
		font-size: 0.8125rem;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	:global {
		.kit-command[data-modality='keyboard'] .highlight {
			transition: none;
		}

		.kit-command-backdrop {
			background: var(--kit-overlay);
			transition: opacity var(--kit-fast) var(--kit-ease);
		}

		.kit-command-backdrop:is([data-starting-style], [data-ending-style]) {
			opacity: 0;
		}

		.kit-command-dialog {
			box-sizing: border-box;
			display: block;
			width: min(34rem, calc(100vw - 2rem));
			/* Hangs from one line, so the field stays put while the results change. */
			margin-block: min(14dvh, 7rem) auto;
			max-width: none;
			padding: 0;
			overflow: hidden;
			border: 1px solid var(--kit-line);
			border-radius: var(--kit-radius-panel);
			background: var(--kit-surface);
			box-shadow: var(--kit-shadow);
			color: var(--kit-ink);
			transition:
				opacity var(--kit-fast) var(--kit-ease),
				translate var(--kit-settle) var(--kit-spring),
				scale var(--kit-settle) var(--kit-spring);
		}

		.kit-command-dialog:is([data-starting-style], [data-ending-style]) {
			opacity: 0;
			translate: 0 -0.75rem;
			scale: 0.96;
		}

		.kit-command-dialog[data-ending-style] {
			transition-duration: var(--kit-press);
			transition-timing-function: var(--kit-ease);
		}

		:is(.kit-command-dialog, .kit-command-backdrop)[data-instant] {
			transition: none;
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-command-dialog:is([data-starting-style], [data-ending-style]) {
				translate: none;
				scale: 1;
			}
		}

		.kit-command-title {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}

		.kit-command {
			display: block;
			width: 100%;
			max-width: none;
			padding: 0;
			border: 0;
			background: transparent;
			box-shadow: none;
		}

		.kit-command-input {
			box-sizing: border-box;
			width: 100%;
			height: 3.25rem;
			padding: 0 1rem 0 0;
			border: 0;
			border-radius: 0;
			outline: none;
			background: transparent;
			box-shadow: none;
			color: var(--kit-ink);
			font: inherit;
			font-size: var(--kit-field-text);
		}

		.kit-command-input::placeholder {
			color: var(--kit-ink-muted);
			opacity: 1;
		}

		.kit-command-list {
			max-height: min(22rem, 60dvh);
			padding: 0;
		}

		.kit-command-group {
			padding: 0;
		}

		.kit-command-group-label {
			padding: 0.5rem 0.625rem 0.25rem;
			color: var(--kit-ink-muted);
			font-size: 0.8125rem;
			font-weight: 400;
		}

		.kit-command-item {
			position: relative;
			display: flex;
			align-items: center;
			gap: 0.625rem;
			min-height: var(--kit-height);
			padding: 0 0.625rem;
			border-radius: max(0px, var(--kit-radius-panel) - 9px);
			color: var(--kit-ink);
			font-size: 0.9375rem;
			cursor: pointer;
		}

		.kit-command-item[data-highlighted] {
			outline: none;
			background: transparent;
			color: var(--kit-ink);
		}

		.kit-command-icon {
			display: grid;
			flex: none;
			color: var(--kit-ink-muted);
			transition: color var(--kit-press) ease;
		}

		[data-highlighted] > .kit-command-icon {
			color: inherit;
		}

		.kit-command-text {
			flex: none;
		}

		/* The letters that matched, by weight, since rows are already one color. */
		.kit-command-text mark {
			background: none;
			color: inherit;
			font-weight: 700;
		}

		.kit-command-text[data-matched] {
			color: var(--kit-ink-muted);
		}

		.kit-command-text[data-matched] mark {
			color: var(--kit-accent-ink);
		}

		.kit-command-keys {
			margin-inline-start: auto;
			padding-inline-start: 1rem;
			color: var(--kit-ink-muted);
			font: inherit;
			font-size: 0.8125rem;
			letter-spacing: 0.04em;
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-command .highlight {
				transition: none;
			}
		}

		.kit-command-empty:not(:empty) {
			padding: 1.5rem 1rem;
			color: var(--kit-ink-muted);
			font-size: 0.9375rem;
			text-align: center;
		}
	}
</style>
