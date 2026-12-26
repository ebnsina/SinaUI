<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		title?: string;
		text?: string;
		/** The heading's level, so it fits the page around it. */
		level?: 2 | 3 | 4;
		/** Makes the whole card one link. Buttons in `actions` still work on their own. */
		href?: string;
		/** A picture or anything else that runs to the edges. */
		media?: Snippet;
		/** Sits before the title, like a logo. */
		icon?: Snippet;
		/** Sits across from the title, like a badge or a menu. */
		aside?: Snippet;
		children?: Snippet;
		/** Buttons. In a row of cards they all line up at the bottom. */
		actions?: Snippet;
	};

	let { title, text, level = 3, href, media, icon, aside, children, actions }: Props = $props();
</script>

<article class={['kit-card', { link: href }]}>
	{#if media}<div class="media">{@render media()}</div>{/if}
	<div class="body">
		{#if title || icon || aside}
			<div class="top">
				{#if icon}<div class="icon">{@render icon()}</div>{/if}
				{#if title}
					<svelte:element this={`h${level}`} class="title">
						{#if href}<a {href}>{title}</a>{:else}{title}{/if}
					</svelte:element>
				{/if}
				{#if aside}<div class="aside">{@render aside()}</div>{/if}
			</div>
		{/if}
		{#if text}<p class="text">{text}</p>{/if}
		{@render children?.()}
		{#if actions}<div class="actions">{@render actions()}</div>{/if}
	</div>
</article>

<style>
	article {
		position: relative;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		width: 100%;
		min-width: 0;
		overflow: clip;
		border: 1px solid var(--kit-line);
		border-radius: var(--kit-radius-panel);
		background: var(--kit-surface);
		color: var(--kit-ink);
		text-align: start;
		transition:
			scale var(--kit-press) var(--kit-ease),
			border-color var(--kit-press) ease;
	}

	.media {
		overflow: clip;
	}

	.media > :global(:is(img, video)) {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 9;
		object-fit: cover;
		transition: scale var(--kit-settle) var(--kit-ease);
	}

	.body {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 0.75rem;
		min-width: 0;
		padding: 1.25rem;
	}

	.top {
		display: flex;
		align-items: start;
		justify-content: space-between;
		gap: 1rem;
	}

	/* The parent in the selector keeps a page's own h3 and p styles out. */
	.top > .title {
		min-width: 0;
		margin: 0;
		font-size: 1rem;
		font-weight: 600;
		line-height: 1.5rem;
		letter-spacing: -0.01em;
		overflow-wrap: anywhere;
	}

	.aside {
		display: flex;
		flex: none;
		align-items: center;
		min-height: 1.5rem;
		margin-inline-start: auto;
	}

	.icon {
		display: flex;
		flex: none;
	}

	.top:has(> .icon) {
		align-items: center;
		gap: 0.75rem;
	}

	.icon + .title {
		flex: 1;
	}

	.body > .text {
		max-width: 62ch;
		margin: 0;
		color: var(--kit-ink-muted);
		font-size: 0.9375rem;
		line-height: 1.5rem;
		text-wrap: pretty;
	}

	.top + .text {
		margin-top: -0.5rem;
	}

	.actions {
		position: relative;
		z-index: 1;
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		justify-content: end;
		margin-top: auto;
		padding-top: 0.25rem;
	}

	a {
		outline: none;
		color: inherit;
		text-decoration: none;
	}

	/* Reaches over the whole card, so one link is all a screen reader hears. */
	a::after {
		position: absolute;
		inset: 0;
		content: '';
	}

	.link > .body .aside {
		position: relative;
		z-index: 1;
	}

	.link:has(a:focus-visible) {
		outline: var(--kit-ring);
		outline-offset: 2px;
	}

	.link:has(a:active) {
		scale: 0.985;
	}

	@media (hover: hover) and (pointer: fine) {
		.link:hover {
			border-color: var(--kit-control);
		}

		.link:hover > .media > :global(:is(img, video)) {
			scale: 1.03;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.link:has(a:active),
		.link:hover > .media > :global(:is(img, video)) {
			scale: 1;
		}
	}
</style>
