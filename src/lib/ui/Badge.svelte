<script lang="ts">
	import { tick, untrack, type Snippet } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import { words } from './words';

	type Props = {
		label: string;
		variant?: 'soft' | 'outline' | 'solid';
		size?: 'medium' | 'small';
		/** What kind of news it is. Sets the color, and a status brings its icon. Primary is your accent. */
		tone?: 'primary' | 'info' | 'success' | 'warning' | 'error';
		/** A dot before the label. A live one is a small spinner, for work that is going on. */
		dot?: 'still' | 'live';
		/** Your own icon or a small picture before the label. */
		icon?: Snippet;
		/** Adds a cross. Runs once the badge has shrunk away: take it out of your list here. */
		onremove?: () => void;
		/** Said before the label on the cross. */
		removeLabel?: string;
	};

	let {
		label,
		variant = 'soft',
		size = 'medium',
		tone,
		dot,
		icon,
		onremove,
		removeLabel = words.remove
	}: Props = $props();

	// Shapes from Hugeicons, written out so the component needs no icon package.
	const icons: Record<string, string[]> = {
		info: ['M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12Z', 'M12 16V12', 'M12 8.25V8.24'],
		success: ['M5 14L8.5 17.5L19 6.5'],
		warning: [
			'M13.9248 21H10.0752C5.44476 21 3.12955 21 2.27636 19.4939C1.42317 17.9879 2.60736 15.9914 4.97574 11.9985L6.90057 8.75333C9.17559 4.91778 10.3131 3 12 3C13.6869 3 14.8244 4.91777 17.0994 8.75332L19.0243 11.9985C21.3926 15.9914 22.5768 17.9879 21.7236 19.4939C20.8704 21 18.5552 21 13.9248 21Z',
			'M12 9V13',
			'M12 16.75V16.74'
		],
		error: ['M18.9991 19L5 5.00098M19 5L5.00092 18.999']
	};

	let badge = $state<HTMLElement>();
	let open = $state(true);
	/** Only a change moves, never the first showing. */
	let changed = $state(false);
	/** A smaller number comes down from above. Everything else rises. */
	let from = $state(1);
	let before = untrack(() => label);
	let resize: Animation | undefined;

	/** Glides from the old width to the new one, so what sits beside it glides too. */
	$effect.pre(() => {
		void [label, tone];
		untrack(async () => {
			if (!badge) return;
			changed = true;
			from = Number(label) < Number(before) ? -1 : 1;
			before = label;
			if (prefersReducedMotion.current) return;
			const start = badge.getBoundingClientRect().width;
			await tick();
			if (!badge) return;
			resize?.cancel();
			const end = badge.getBoundingClientRect().width;
			const style = getComputedStyle(badge);
			const settle = style.getPropertyValue('--kit-settle').trim();
			resize = badge.animate([{ width: `${start}px` }, { width: `${end}px` }], {
				duration: parseFloat(settle) * (settle.endsWith('ms') ? 1 : 1000),
				easing: style.getPropertyValue('--kit-spring').trim()
			});
		});
	});

	/** Takes its gap along, so the next badge never jumps at the end. */
	function shrink(node: HTMLElement) {
		const width = node.getBoundingClientRect().width;
		const gap = parseFloat(getComputedStyle(node.parentElement!).columnGap) || 0;
		return {
			duration: prefersReducedMotion.current ? 0 : 240,
			easing: cubicOut,
			css: (t: number) =>
				`min-width: 0; width: ${t * width}px; margin-inline-end: ${(t - 1) * gap}px; opacity: ${t}; padding-inline: ${t * 0.5}rem`
		};
	}

	/** Moves focus to a neighbor's cross, so the keyboard keeps its place. */
	function remove(event: MouseEvent) {
		const cross = event.currentTarget as HTMLElement;
		const crosses = [...badge!.parentElement!.querySelectorAll<HTMLElement>('[data-badge-remove]')];
		const place = crosses.indexOf(cross);
		(crosses[place + 1] ?? crosses[place - 1])?.focus();
		open = false;
	}
</script>

{#if open}
	<span
		bind:this={badge}
		class={['badge', variant, size, tone, { changed, single: label.length === 1 && !tone && !dot && !icon && !onremove }]}
		style:--from={from}
		out:shrink
		onoutroend={() => {
			onremove?.();
			// Still here means the list kept it, or gave this place to the next one.
			open = true;
		}}
	>
		<span class="clip">
			{#key `${tone} ${label}`}
				<span class="content">
					{#if dot === 'live'}
						<svg class="spinner" viewBox="0 0 24 24" aria-hidden="true">
							{#each { length: 8 }, spoke (spoke)}
								<path d="M12 2.5V7" transform="rotate({spoke * 45} 12 12)" opacity={0.2 + spoke * 0.115} />
							{/each}
						</svg>
					{:else if dot}
						<span class="dot"></span>
					{/if}
					{#if tone && tone !== 'primary' && !dot && !icon}
						<svg viewBox="0 0 24 24" aria-hidden="true">
							{#each icons[tone] as path (path)}<path d={path} />{/each}
						</svg>
					{/if}
					{@render icon?.()}
					{label}
				</span>
			{/key}
		</span>
		{#if onremove}
			<button
				type="button"
				class="kit-touch"
				data-badge-remove
				aria-label="{removeLabel} {label}"
				onclick={remove}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons.error[0]} /></svg>
			</button>
		{/if}
	</span>
{/if}

<style>
	.badge {
		--pad: 0.5rem;
		--corner: calc(var(--kit-radius-small) * 0.8);
		box-sizing: border-box;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 1.5rem;
		min-width: 1.5rem;
		max-width: 100%;
		padding: 0 var(--pad);
		border: 1px solid transparent;
		border-radius: var(--corner);
		font-size: 0.8125rem;
		font-weight: 500;
		font-variant-numeric: tabular-nums;
		line-height: 1;
		white-space: nowrap;
		vertical-align: middle;
		transition:
			background-color var(--kit-fast) ease,
			border-color var(--kit-fast) ease,
			color var(--kit-fast) ease;
	}

	.small {
		height: 1.25rem;
		min-width: 1.25rem;
		--pad: 0.375rem;
		--corner: calc(var(--kit-radius-small) * 0.65);
		font-size: 0.75rem;
	}

	/* One digit sits in a square. */
	.single {
		--pad: 0px;
	}

	.badge:has(button:focus-visible) {
		outline: var(--kit-ring);
		outline-offset: 2px;
	}

	/* The type sets the color, the variant how much of it. Without a type it is neutral. */
	.badge {
		--ink: var(--kit-ink);
		--tint: var(--kit-fill);
		--full: var(--kit-ink);
		--on-full: var(--kit-on-ink);
	}

	.primary {
		--ink: var(--kit-accent-ink);
		--tint: var(--kit-accent-fill);
		--full: var(--kit-accent);
		--on-full: var(--kit-on-accent);
	}

	.info,
	.success,
	.warning,
	.error {
		--ink: var(--full);
		--tint: color-mix(in srgb, var(--full) 12%, var(--kit-surface));
	}

	.info {
		--full: var(--kit-info);
	}

	.success {
		--full: var(--kit-success);
	}

	.warning {
		--full: var(--kit-warning);
	}

	.error {
		--full: var(--kit-danger);
	}

	.soft {
		background: var(--tint);
		color: var(--ink);
	}

	.outline {
		border-color: var(--kit-line);
		color: var(--ink);
	}

	.solid {
		background: var(--full);
		color: var(--on-full);
	}

	/* Hides words that no longer fit. Reaches to the edge, so the blur of new words isn't cut. */
	.clip {
		margin-inline-start: calc(var(--pad) * -1);
		padding-inline-start: var(--pad);
		display: flex;
		align-items: center;
		align-self: stretch;
		min-width: 0;
		overflow: clip;
	}

	.content {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
	}

	svg,
	.content :global(:is(svg, img)) {
		flex: none;
		width: 0.875rem;
		height: 0.875rem;
	}

	.content :global(img) {
		border-radius: min(var(--kit-radius-mark), 7px);
		object-fit: cover;
	}

	.small svg,
	.small .content :global(:is(svg, img)) {
		width: 0.75rem;
		height: 0.75rem;
	}

	svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.dot {
		flex: none;
		width: 6px;
		height: 6px;
		margin-inline: 2px;
		border-radius: 50%;
		background: currentColor;
	}

	/* One spoke at a time, like the spinner on an iPhone. */
	.spinner {
		stroke-width: 2.5;
		animation: turn 800ms steps(8) infinite;
	}

	@keyframes turn {
		to {
			rotate: 360deg;
		}
	}

	button {
		display: grid;
		flex: none;
		place-items: center;
		align-self: stretch;
		width: 1.5rem;
		margin: 0;
		margin-inline-end: calc(var(--pad) * -1);
		padding: 0;
		border: 0;
		border-radius: max(0px, var(--corner) - 1px);
		background: transparent;
		color: inherit;
		opacity: 0.7;
		cursor: pointer;
		transition:
			opacity var(--kit-press) ease,
			scale var(--kit-press) var(--kit-ease);
	}

	.small button {
		width: 1.25rem;
	}

	button svg {
		width: 0.75rem;
		height: 0.75rem;
	}

	/* The ring goes around the badge. Around the cross it would cover the last letters. */
	button:focus-visible {
		outline: none;
		opacity: 1;
	}

	button:active {
		scale: 0.9;
	}

	@media (hover: hover) and (pointer: fine) {
		button:hover {
			opacity: 1;
		}
	}

	.changed .content {
		transition:
			translate var(--kit-settle) var(--kit-spring),
			filter var(--kit-base) var(--kit-ease),
			opacity var(--kit-base) var(--kit-ease);

		@starting-style {
			translate: 0 calc(var(--from) * 0.5rem);
			filter: blur(3px);
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.changed .content {
			transition: none;
		}

		.spinner {
			animation-duration: 3s;
		}

		button:active {
			scale: 1;
		}
	}
</style>
