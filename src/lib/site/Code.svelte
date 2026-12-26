<script lang="ts">
	import { ArrowDown01Icon, FileCodeIcon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import type { Snippet } from 'svelte';
	import { Button, CopyButton } from '#lib';
	import { packagesIn } from '#lib/docs/components.ts';
	import { highlight, type Language } from './highlight.ts';
	import Packages from './Packages.svelte';

	type Props = {
		code: string;
		label: string;
		lang?: Language;
		/** Where the code goes, shown above it. */
		file?: string;
		/** Something else to show above it. */
		head?: Snippet;
	};
	let { code, label, lang = 'svelte', file, head }: Props = $props();

	const uid = $props.id();
	const lines = $derived(code.trimEnd().split('\n').length);
	const long = $derived(lines > 6);
	/** Every package this code imports, named with its version. */
	const uses = $derived(lang === 'svelte' || lang === 'ts' ? packagesIn(code) : []);
	let open = $state(false);
	/** The code at full size. It is always laid out; closed, the block only shows its start. */
	let height = $state(0);
	let block: HTMLElement;
	let pre: HTMLElement;

	function toggle() {
		open = !open;
		if (open) return;
		const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
		pre.scrollTo({ top: 0, left: 0, behavior });
		// Closing a block whose top is off the screen would carry the button away with it.
		const { top } = block.getBoundingClientRect();
		if (top < 48) scrollBy({ top: top - 48, behavior });
	}
</script>

{#snippet copy()}
	<div class="copy">
		<CopyButton text={code} label="Copy {label}" variant="ghost" size="small" square class="kit-touch" />
	</div>
{/snippet}

<div class={['code', { long, open }]} style:--full="{height}px" bind:this={block}>
	{#if head || file || uses.length}
		<div class="head">
			{@render head?.()}
			{#if file}<span class="file"><HugeiconsIcon icon={FileCodeIcon} size={16} />{file}</span>{/if}
			{#if uses.length}<Packages names={uses} />{/if}
			{@render copy()}
		</div>
	{/if}
	<div class="window">
		<!-- Scrollable, so it has to be reachable from the keyboard. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<pre
			id="{uid}-code"
			class={['kit-fade', { numbered: lines > 3, shell: lang === 'shell' }]}
			tabindex={long && !open ? undefined : 0}
			role="region"
			aria-label={label}
			bind:this={pre}
			bind:offsetHeight={height}><code
				>{@html highlight(code.trimEnd(), lang)}</code
			></pre>
	</div>
	{#if long}
		<div class="toggle">
			<Button
				variant="outline"
				size="small"
				aria-expanded={open}
				aria-controls="{uid}-code"
				aria-label="{open ? 'Hide' : 'View'} code: {label}"
				onclick={toggle}
			>
				{open ? 'Hide' : 'View'} code
				<HugeiconsIcon icon={ArrowDown01Icon} size={16} />
			</Button>
		</div>
	{/if}
	{#if !(head || file || uses.length)}{@render copy()}{/if}
</div>

<style>
	.code {
		position: relative;
		min-width: 0;
		background: var(--kit-fill);
		border-radius: var(--kit-radius-layer);
	}

	.head {
		position: relative;
		display: grid;
		align-content: center;
		justify-items: start;
		gap: 0.375rem;
		box-sizing: border-box;
		min-height: 3.25rem;
		padding: 0.5rem 3.5rem 0.5rem 1rem;
		border: 1px solid var(--kit-line);
		border-bottom: 0;
		border-radius: var(--kit-radius-layer) var(--kit-radius-layer) 0 0;
		background: var(--kit-surface);
	}

	/* A control brings its own space. */
	.head > :global(.kit-segments) {
		margin-left: -0.5rem;
	}

	.file {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		min-width: 0;
		font-family: 'Geist Mono Variable', monospace;
		font-size: 0.8125rem;
		overflow-wrap: anywhere;
	}

	.file :global(svg) {
		flex: none;
		color: var(--kit-ink-muted);
	}

	.shell :global(.line)::before {
		content: '$ ';
		color: var(--kit-ink-muted);
	}

	/* Every color reads at 4.5:1 on the block, in light and dark. */
	pre {
		--comment: var(--kit-ink-muted);
		--word: light-dark(#7a2ea0, #d3a6f5);
		--text: light-dark(#0b6b43, #86d6a6);
		--name: light-dark(#1f4fc4, #93b7ff);
		--field: light-dark(#0a6076, #86d0e2);
		--value: light-dark(#a33a06, #ffb28a);
	}

	pre :global(.t-comment) {
		color: var(--comment);
	}

	pre :global(:is(.t-keyword, .t-operator, .t-type)) {
		color: var(--word);
	}

	pre :global(.t-string) {
		color: var(--text);
	}

	pre :global(:is(.t-tag, .t-function, .t-selector, .t-command)) {
		color: var(--name);
	}

	pre :global(:is(.t-attr, .t-property, .t-variable)) {
		color: var(--field);
	}

	pre :global(:is(.t-number, .t-literal)) {
		color: var(--value);
	}

	pre {
		max-height: 32rem;
		margin: 0 3rem 0 0;
		padding: 1rem;
		font-size: 0.8125rem;
		line-height: 1.65;
		tab-size: 2;
	}

	/* Closed, a long block shows its first lines, fading out behind the button. */
	.long .window {
		--fade-bottom: 6rem;

		height: 7.5rem;
		overflow: hidden;
		mask-image: linear-gradient(#000 calc(100% - var(--fade-bottom)), transparent);
		transition:
			height var(--kit-base) var(--kit-ease),
			--fade-bottom var(--kit-base) var(--kit-ease);
	}

	.long.open .window {
		--fade-bottom: 0px;

		height: var(--full);
		transition-duration: var(--kit-slow);
	}

	.long:not(.open) pre {
		overflow: hidden;
	}

	/* Rides the bottom edge: over the code when closed, on its own row when open. */
	.long {
		padding-bottom: 0;
		transition: padding-bottom var(--kit-base) var(--kit-ease);
	}

	.long.open {
		padding-bottom: 3.25rem;
		transition-duration: var(--kit-slow);
	}

	.toggle {
		position: absolute;
		inset-inline: 0;
		bottom: 0;
		display: grid;
		place-items: center;
		height: 7.5rem;
		pointer-events: none;
		transition: height var(--kit-base) var(--kit-ease);
	}

	.open .toggle {
		height: 3.25rem;
		transition-duration: var(--kit-slow);
	}

	.toggle :global(.kit-button) {
		pointer-events: auto;
	}

	.toggle :global(svg) {
		margin-inline-end: -0.25rem;
		transition: rotate var(--kit-settle) var(--kit-spring);
	}

	.open .toggle :global(svg) {
		rotate: 180deg;
	}

	@media (prefers-reduced-motion: reduce) {
		.long,
		.long .window,
		.toggle,
		.toggle :global(svg) {
			transition: none;
		}
	}

	.numbered {
		counter-reset: line;
	}

	/* Drawn, not typed, so selecting the code leaves the numbers behind. */
	.numbered :global(.line)::before {
		content: counter(line);
		counter-increment: line;
		display: inline-block;
		/* An even number of characters, so tabs still line up. */
		width: 3ch;
		margin-inline-end: 3ch;
		color: var(--kit-ink-muted);
		text-align: end;
	}

	/* Around the whole block. The part that scrolls stops short of the copy button. */
	pre:focus-visible {
		outline: none;
	}

	.code:has(pre:focus-visible) {
		outline: var(--kit-ring);
		outline-offset: 2px;
	}

	.copy {
		position: absolute;
		top: 0.5rem;
		right: 0.5rem;
	}

	.head .copy {
		top: 0;
		bottom: 0;
		display: grid;
		align-content: center;
	}
</style>
