<script lang="ts">
	import type { Snippet } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { fly, scale, slide } from 'svelte/transition';

	type Props = {
		title: string;
		tone?: 'info' | 'success' | 'warning' | 'error';
		/** Bindable. False folds it away. */
		open?: boolean;
		/** Adds a cross that says this to screen readers. */
		dismissLabel?: string;
		children?: Snippet;
		/** Buttons under the text. */
		actions?: Snippet;
	};

	let {
		title,
		tone = 'info',
		open = $bindable(true),
		dismissLabel,
		children,
		actions
	}: Props = $props();

	const duration = $derived(prefersReducedMotion.current ? 0 : 280);

	const circle = 'M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12Z';
	const icons = {
		info: [circle, 'M12 16V12', 'M12 8.25V8.24'],
		success: [circle, 'M8 12.5L10.5 15L16 9'],
		warning: [
			'M13.9248 21H10.0752C5.44476 21 3.12955 21 2.27636 19.4939C1.42317 17.9879 2.60736 15.9914 4.97574 11.9985L6.90057 8.75333C9.17559 4.91778 10.3131 3 12 3C13.6869 3 14.8244 4.91777 17.0994 8.75332L19.0243 11.9985C21.3926 15.9914 22.5768 17.9879 21.7236 19.4939C20.8704 21 18.5552 21 13.9248 21Z',
			'M12 9V13',
			'M12 16.75V16.74'
		],
		error: [circle, 'M12 8V12', 'M12 15.75V15.74']
	};
</script>

<!-- Always there, so screen readers hear it when it opens later. -->
<div class="region" role={tone === 'error' || tone === 'warning' ? 'alert' : 'status'}>
	{#if open}
		<div class="fold" transition:slide={{ duration }}>
			<div class="alert">
				{#key tone}
					<svg
						class={tone}
						viewBox="0 0 24 24"
						width="1.25rem"
						height="1.25rem"
						aria-hidden="true"
						in:scale={{ start: 0.6, duration }}
					>
						{#each icons[tone] as path (path)}<path d={path} />{/each}
					</svg>
				{/key}
				<div class="words">
					{#key tone}
						<div in:fly={{ y: 6, duration }}>
							<strong>{title}</strong>
							{#if children}<div class="text">{@render children()}</div>{/if}
						</div>
					{/key}
					{#if actions}<div class="actions">{@render actions()}</div>{/if}
				</div>
				{#if dismissLabel}
					<button
						type="button"
						class="kit-touch"
						aria-label={dismissLabel}
						onclick={() => (open = false)}
					>
						<svg viewBox="0 0 24 24" width="1.125rem" height="1.125rem" aria-hidden="true">
							<path d="M18.9991 19L5 5.00098M19 5L5.00092 18.999" />
						</svg>
					</button>
				{/if}
			</div>
		</div>
	{/if}
</div>

<style>
	.region {
		width: 100%;
		min-width: 0;
	}

	.alert {
		box-sizing: border-box;
		display: flex;
		align-items: start;
		gap: 0.75rem;
		padding: 0.875rem;
		border: 1px solid var(--kit-line);
		border-radius: var(--kit-radius-control);
		background: var(--kit-surface);
		color: var(--kit-ink);
		font-size: 0.875rem;
		line-height: 1.25rem;
	}

	.error {
		color: var(--kit-danger);
	}

	svg {
		flex: none;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.words {
		flex: 1;
		min-width: 0;
	}

	strong {
		font-weight: 600;
	}

	.text {
		margin-top: 0.125rem;
		color: var(--kit-ink-muted);
		text-wrap: pretty;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 0.75rem;
	}

	/* As far from the top as from the side, level with the title. */
	button {
		display: grid;
		flex: none;
		place-items: center;
		width: 2rem;
		height: 2rem;
		margin: -0.375rem;
		padding: 0;
		border: 0;
		border-radius: var(--kit-radius-small);
		background: transparent;
		color: var(--kit-ink-muted);
		font: inherit;
		cursor: pointer;
	}

	button:focus-visible {
		outline: var(--kit-ring);
		outline-offset: 0;
	}

	@media (hover: hover) and (pointer: fine) {
		button:hover {
			background: var(--kit-fill);
			color: var(--kit-ink);
		}
	}
</style>
