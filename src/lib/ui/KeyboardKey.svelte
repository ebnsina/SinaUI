<script lang="ts">
	import { onMount } from 'svelte';

	type Props = {
		/** One key or several, like "enter" or "mod+shift+k". "mod" is ⌘ on a Mac and Ctrl elsewhere. */
		keys: string;
		size?: 'small' | 'medium';
		/** Goes down while the real key is held. */
		live?: boolean;
	};

	let { keys, size = 'medium', live = false }: Props = $props();

	/** What a key shows and what a screen reader says. On a Mac some are drawn as signs. */
	const names: Record<string, { text: string; mac?: string; spoken?: string; event?: string }> = {
		mod: { text: 'Ctrl', mac: '⌘', spoken: 'Command' },
		meta: { text: 'Win', mac: '⌘', spoken: 'Command' },
		ctrl: { text: 'Ctrl', mac: '⌃', spoken: 'Control', event: 'Control' },
		alt: { text: 'Alt', mac: '⌥', spoken: 'Option' },
		shift: { text: 'Shift', mac: '⇧', spoken: 'Shift' },
		enter: { text: 'Enter', mac: '↵', spoken: 'Return' },
		escape: { text: 'Esc', event: 'Escape' },
		space: { text: 'Space', event: ' ' },
		tab: { text: 'Tab' },
		backspace: { text: 'Backspace', mac: '⌫', spoken: 'Delete' },
		up: { text: '↑', event: 'ArrowUp' },
		down: { text: '↓', event: 'ArrowDown' },
		left: { text: '←', event: 'ArrowLeft' },
		right: { text: '→', event: 'ArrowRight' }
	};
	const arrows: Record<string, string> = { up: 'Up', down: 'Down', left: 'Left', right: 'Right' };

	/** Known only in the browser, so the server's page shows the names. */
	let mac = $state(false);
	onMount(() => {
		mac = /Mac|iPhone|iPad/.test(navigator.platform);
	});

	const caps = $derived(
		keys
			.toLowerCase()
			.split('+')
			.map((key) => {
				const known = names[key];
				if (!known) return { key, text: key.toUpperCase(), spoken: key.toUpperCase(), event: key };
				const event = key === 'mod' ? (mac ? 'Meta' : 'Control') : (known.event ?? key);
				return {
					key,
					text: (mac && known.mac) || known.text,
					spoken: arrows[key] ?? ((mac && known.spoken) || known.text),
					event
				};
			})
	);

	let held = $state<string[]>([]);
	const down = (event: KeyboardEvent) => {
		const key = event.key.toLowerCase();
		if (live && !held.includes(key)) held.push(key);
	};
	/** A Mac never says that a letter went up while ⌘ is held, so letting go of ⌘ clears all. */
	const up = (event: KeyboardEvent) =>
		(held = event.key === 'Meta' ? [] : held.filter((key) => key !== event.key.toLowerCase()));
</script>

<svelte:window onkeydown={down} onkeyup={up} onblur={() => (held = [])} />

<kbd class={['kit-keys', size]}>
	{#each caps as cap (cap.key)}
		<kbd class={{ down: held.includes(cap.event.toLowerCase()), wide: cap.text.length > 1 }}>
			<span aria-hidden="true">{cap.text}</span><span class="spoken">{cap.spoken}</span>
		</kbd>
	{/each}
</kbd>

<style>
	.kit-keys {
		display: inline-flex;
		gap: 0.25rem;
		font: inherit;
		vertical-align: middle;
	}

	kbd > kbd {
		position: relative;
		box-sizing: border-box;
		display: inline-grid;
		place-items: center;
		min-width: 1.5rem;
		height: 1.5rem;
		padding: 0 0.375rem;
		border: 1px solid var(--kit-line);
		border-radius: min(var(--kit-radius-small), 6px);
		background: var(--kit-surface);
		box-shadow: 0 1px 0 1px var(--kit-line);
		color: var(--kit-ink-muted);
		font: inherit;
		font-size: 0.75rem;
		font-weight: 500;
		line-height: 1;
		transition:
			translate var(--kit-press) var(--kit-ease),
			box-shadow var(--kit-press) var(--kit-ease),
			background-color var(--kit-press) ease,
			color var(--kit-press) ease;
	}

	.small > kbd {
		min-width: 1.25rem;
		height: 1.25rem;
		padding: 0 0.25rem;
		font-size: 0.6875rem;
	}

	.small > .wide,
	.wide {
		padding-inline: 0.5rem;
	}

	kbd > .down {
		background: var(--kit-accent-fill);
		box-shadow: 0 0 0 0 var(--kit-line);
		color: var(--kit-accent-ink);
		translate: 0 1px;
	}

	.spoken {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (prefers-reduced-motion: reduce) {
		kbd > .down {
			translate: none;
		}
	}
</style>
