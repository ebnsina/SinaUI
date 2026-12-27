<script lang="ts">
	import { link } from '#lib/site/link.ts';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { ComputerIcon, Moon02Icon, PaintBoardIcon, Sun03Icon } from '@hugeicons/core-free-icons';
	import {
		Popover,
		PopoverContent,
		PopoverTitle,
		PopoverTrigger
	} from '@ui-sdk/svelte/popover';
	import { onMount } from 'svelte';
	import { theme } from './theme.svelte.ts';

	const modes = [
		{ value: 'system', label: 'System', icon: ComputerIcon },
		{ value: 'light', label: 'Light', icon: Sun03Icon },
		{ value: 'dark', label: 'Dark', icon: Moon02Icon }
	];
	const corners = [
		{ label: 'Square', radius: '0' },
		{ label: 'Slight', radius: '4' },
		{ label: 'Soft', radius: '8' },
		{ label: 'Round', radius: '14' },
		{ label: 'Full', radius: '20' }
	];

	const accents = [
		{ value: '', label: 'Plain' },
		{ value: 'blue', label: 'Blue' },
		{ value: 'violet', label: 'Violet' },
		{ value: 'pink', label: 'Pink' },
		{ value: 'orange', label: 'Orange' },
		{ value: 'emerald', label: 'Emerald' },
		{ value: 'sky', label: 'Sky' },
		{ value: 'lime', label: 'Lime' }
	];

	/** How far apart the lines of each picture are. */
	const spaces = [
		{ value: 'compact', label: 'Compact', gap: 3 },
		{ value: 'normal', label: 'Normal', gap: 5 },
		{ value: 'roomy', label: 'Roomy', gap: 7 }
	];

	let open = $state(false);

	onMount(() => theme.restore());
</script>

<Popover bind:open>
	<PopoverTrigger class="kit-button site-theme-trigger" aria-label="Theme">
		<HugeiconsIcon icon={PaintBoardIcon} size={16} />
		<span class="word">Theme</span>
	</PopoverTrigger>
	<PopoverContent class="site-theme" side="bottom" align="end" sideOffset={8}>
		<div class="settings kit-fade">
			<PopoverTitle class="site-theme-title">Theme</PopoverTitle>
			<fieldset onchange={() => theme.saveMode()}>
				<legend>Appearance</legend>
				<div class="modes">
					{#each modes as item (item.value)}
						<label>
							<input type="radio" name="theme-mode" value={item.value} bind:group={theme.mode} />
							<HugeiconsIcon icon={item.icon} size={18} />
							{item.label}
						</label>
					{/each}
				</div>
			</fieldset>
			<fieldset onchange={() => theme.saveAccent()}>
				<legend>Color</legend>
				<div class="colors">
					{#each accents as { value, label } (value)}
						<label>
							<input type="radio" name="theme-accent" {value} bind:group={theme.accent} />
							<span class={['dot', { black: !value }]} data-accent={value || undefined} aria-hidden="true"></span>
							{label}
						</label>
					{/each}
				</div>
			</fieldset>
			<fieldset onchange={() => theme.saveRadius()}>
				<legend>Corners</legend>
				<div class="corners">
					{#each corners as corner (corner.radius)}
						<label>
							<input type="radio" name="theme-radius" value={corner.radius} bind:group={theme.radius} />
							<span class="swatch" aria-hidden="true">
								<span style:border-top-left-radius="{corner.radius}px"></span>
							</span>
							{corner.label}
						</label>
					{/each}
				</div>
			</fieldset>
			<fieldset onchange={() => theme.saveDensity()}>
				<legend>Spacing</legend>
				<div class="modes">
					{#each spaces as { value, label, gap } (value)}
						<label>
							<input type="radio" name="theme-density" {value} bind:group={theme.density} />
							<span class="lines" style:gap="{gap}px" aria-hidden="true"><i></i><i></i><i></i></span>
							{label}
						</label>
					{/each}
				</div>
			</fieldset>
			<a href={link('/docs/theming')} onclick={() => (open = false)}>See every theme token</a>
		</div>
	</PopoverContent>
</Popover>

<style>
	.settings {
		display: grid;
		gap: 1.25rem;
		padding: 1rem;
	}

	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend {
		margin-bottom: 0.5rem;
		padding: 0;
		color: var(--kit-ink-muted);
		font-size: 0.8125rem;
	}

	.modes,
	.colors,
	.corners {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.375rem;
	}

	.corners {
		grid-template-columns: repeat(5, minmax(0, 1fr));
	}

	label {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 0.375rem;
		padding: 0.625rem 0;
		border-radius: var(--kit-radius-small);
		box-shadow: inset 0 0 0 1px var(--kit-line);
		font-size: 0.8125rem;
		font-weight: 500;
		line-height: 1.25rem;
		cursor: pointer;
	}

	label:has(:checked) {
		box-shadow: inset 0 0 0 2px var(--kit-accent-edge);
	}

	label:has(:focus-visible) {
		outline: var(--kit-ring);
		outline-offset: 2px;
	}

	/* Covers the whole card, so it can be pressed anywhere. */
	input {
		position: absolute;
		inset: 0;
		z-index: 1;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}

	.colors {
		grid-template-columns: repeat(4, minmax(0, 1fr));
	}

	.dot {
		width: 1.125rem;
		height: 1.125rem;
		border-radius: var(--kit-radius-mark);
		background: var(--kit-accent);
	}

	.black {
		background: var(--kit-ink);
	}

	/* Shows one corner up close. The other edges fade away. */
	.swatch {
		width: 1.75rem;
		height: 1.75rem;
		overflow: hidden;
		mask-image: linear-gradient(135deg, #000 45%, transparent 75%);
	}

	.swatch span {
		display: block;
		box-sizing: border-box;
		width: 100%;
		height: 100%;
		border: solid var(--kit-ink);
		border-width: 2px 0 0 2px;
	}

	.lines {
		display: grid;
		align-content: center;
		width: 1.125rem;
		height: 1.25rem;
	}

	.lines i {
		height: 2px;
		background: var(--kit-ink);
	}

	a {
		justify-self: start;
		color: var(--kit-ink-muted);
		font-size: 0.875rem;
		text-underline-offset: 0.2em;
	}

	a:focus-visible {
		outline: var(--kit-ring);
		outline-offset: 2px;
	}

	@media (hover: hover) and (pointer: fine) {
		a:hover {
			color: var(--kit-ink);
		}
	}

	@media (max-width: 48rem) {
		.word {
			display: none;
		}
	}

	:global {
		/* No box until it's pointed at. Its text lines up with the page edge. */
		.site-theme-trigger:not(:hover, [data-open]) {
			background: transparent;
		}

		.site-theme-trigger {
			margin-inline-end: -0.75rem;
			padding: 0 0.75rem;
			border-color: transparent;
		}

		.site-theme {
			box-sizing: border-box;
			display: flex;
			flex-direction: column;
			width: min(22rem, calc(100vw - 2rem));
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

		.site-theme:is([data-starting-style], [data-ending-style]) {
			opacity: 0;
			translate: 0 -0.5rem;
			scale: 0.96;
		}

		.site-theme[data-ending-style] {
			transition-duration: var(--kit-press);
			transition-timing-function: var(--kit-ease);
		}

		/* Names the dropdown for screen readers. The button above already says it. */
		.site-theme-title {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}

		@media (prefers-reduced-motion: reduce) {
			.site-theme:is([data-starting-style], [data-ending-style]) {
				translate: none;
				scale: 1;
			}
		}
	}
</style>
