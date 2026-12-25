<script lang="ts">
	import { ArrowDown01Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Button, CopyButton } from '#lib';

	type Props = { code: string; label: string };
	let { code, label }: Props = $props();

	const uid = $props.id();
	const lines = $derived(code.trimEnd().split('\n'));
	const long = $derived(lines.length > 6);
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

<div class={['code', { long, open }]} style:--full="{height}px" bind:this={block}>
	<div class="window">
		<!-- Scrollable, so it has to be reachable from the keyboard. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<pre
			id="{uid}-code"
			class={['kit-fade', { numbered: lines.length > 3 }]}
			tabindex={long && !open ? undefined : 0}
			role="region"
			aria-label={label}
			bind:this={pre}
			bind:offsetHeight={height}><code
				>{#each lines as line, i (i)}<span class="line">{line}{'\n'}</span>{/each}</code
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
	<div class="copy">
		<CopyButton text={code} label="Copy {label}" variant="ghost" size="small" square class="kit-touch" />
	</div>
</div>

<style>
	.code {
		position: relative;
		min-width: 0;
		background: var(--kit-fill);
		border-radius: var(--kit-radius-layer);
	}

	pre {
		max-height: 32rem;
		margin: 0 3rem 0 0;
		padding: 1rem;
		overflow: auto;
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
	.numbered .line::before {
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
</style>
