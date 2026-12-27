<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cubicOut } from 'svelte/easing';
	import { prefersReducedMotion } from 'svelte/motion';

	type Props = {
		title: string;
		/** What people can do about it. */
		text?: string;
		icon?: Snippet;
		/** "error" when something went wrong, instead of nothing being here yet. */
		tone?: 'neutral' | 'error';
		/** The heading's level, so it fits the page around it. */
		level?: 2 | 3 | 4;
		/** One way forward, two at most. */
		actions?: Snippet;
	};

	let { title, text, icon, tone = 'neutral', level = 3, actions }: Props = $props();

	/** Only when it takes the place of something. On a page that opens empty it is simply there. */
	function arrive(_: HTMLElement, { delay = 0, from = 8, scale = 1 }) {
		if (prefersReducedMotion.current) return { duration: 0 };
		return {
			delay,
			duration: 320,
			easing: cubicOut,
			css: (t: number, u: number) =>
				`opacity: ${t}; translate: 0 ${u * from}px; scale: ${1 - u * (1 - scale)}`
		};
	}
</script>

<div class="kit-empty">
	{#if icon}
		<div class={['icon', tone]} aria-hidden="true" in:arrive|global={{ from: 0, scale: 0.8 }}>
			{@render icon()}
		</div>
	{/if}
	<div class="words" in:arrive|global={{ delay: 40 }}>
		<svelte:element this={`h${level}`} class="title">{title}</svelte:element>
		{#if text}<p class="text">{text}</p>{/if}
	</div>
	{#if actions}<div class="actions" in:arrive|global={{ delay: 80 }}>{@render actions()}</div>{/if}
</div>

<style>
	.kit-empty {
		box-sizing: border-box;
		display: grid;
		justify-items: center;
		gap: 1.25rem;
		width: 100%;
		padding: 2.5rem 1.5rem;
		color: var(--kit-ink);
		text-align: center;
	}

	.icon {
		display: grid;
		place-items: center;
		width: 3rem;
		height: 3rem;
		border-radius: var(--kit-radius-control);
		background: var(--kit-fill);
	}

	.icon.error {
		background: color-mix(in srgb, var(--kit-danger) 12%, var(--kit-surface));
		color: var(--kit-danger);
	}

	.icon > :global(svg) {
		width: 1.375rem;
		height: 1.375rem;
	}

	.words {
		display: grid;
		gap: 0.25rem;
		justify-items: center;
	}

	/* The parent in the selector keeps a page's own h3 and p styles out. */
	.words > .title {
		margin: 0;
		font-size: 1rem;
		font-weight: 600;
		line-height: 1.5rem;
		letter-spacing: -0.01em;
		text-wrap: balance;
	}

	.words > .text {
		max-width: 24rem;
		margin: 0;
		color: var(--kit-ink-muted);
		font-size: 0.9375rem;
		line-height: 1.5rem;
		text-wrap: balance;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
	}
</style>
