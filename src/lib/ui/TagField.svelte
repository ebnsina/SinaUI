<script lang="ts">
	import { flip } from 'svelte/animate';
	import { prefersReducedMotion } from 'svelte/motion';
	import { scale } from 'svelte/transition';
	import { Field, FieldLabel } from '@ui-sdk/svelte/field';
	import { Input } from '@ui-sdk/svelte/input';
	import FieldMessage from './FieldMessage.svelte';
	import { words } from './words';

	type Change = 'added' | 'removed' | 'repeated' | 'marked';
	type Props = {
		label: string;
		value?: string[];
		hint?: string;
		error?: string;
		placeholder?: string;
		/** What screen readers hear. */
		announce?: (tag: string, change: Change) => string;
		removeLabel?: string;
		/** Each tag submits under this name. */
		name?: string;
		disabled?: boolean;
	};

	let {
		label,
		value = $bindable([]),
		hint,
		error,
		placeholder,
		announce = (tag, change) =>
			({
				added: `${tag} added`,
				removed: `${tag} removed`,
				repeated: `${tag} is already there`,
				marked: `Press Backspace again to remove ${tag}`
			})[change],
		removeLabel = words.remove,
		name,
		disabled = false
	}: Props = $props();

	let draft = $state('');
	let spoken = $state('');
	/** Backspace marks the last tag first, so holding the key never eats the list. */
	let marked = $state<string>();
	let repeated = $state<string>();
	let box: HTMLElement;

	const focus = () => box.querySelector<HTMLElement>('.kit-bare')?.focus();

	function add(text: string) {
		draft = '';
		for (const tag of text.split(/[,\n]/).map((part) => part.trim())) {
			if (!tag) continue;
			const twin = value.find((other) => other.toLowerCase() === tag.toLowerCase());
			repeated = twin;
			spoken = announce(twin ?? tag, twin ? 'repeated' : 'added');
			if (!twin) value = [...value, tag];
		}
	}

	function remove(tag: string) {
		value = value.filter((other) => other !== tag);
		marked = undefined;
		spoken = announce(tag, 'removed');
		focus();
	}

	function onkeydown(event: KeyboardEvent) {
		// Enter also picks a word in Chinese and Japanese keyboards. That one is not for us.
		if (event.isComposing) return;
		const last = value.at(-1);
		if (event.key === 'Enter' && draft.trim()) {
			event.preventDefault();
			add(draft);
		} else if (event.key === ',') {
			event.preventDefault();
			add(draft);
		} else if (event.key === 'Backspace' && !draft && last) {
			if (marked === last) remove(last);
			else {
				marked = last;
				spoken = announce(last, 'marked');
			}
			return;
		}
		marked = undefined;
	}

	function onpaste(event: ClipboardEvent) {
		const text = event.clipboardData?.getData('text') ?? '';
		if (!/[,\n]/.test(text)) return;
		event.preventDefault();
		add(draft + text);
	}
</script>

<Field class="kit-field" invalid={error ? true : undefined} {disabled}>
	<FieldLabel class="kit-label">{label}</FieldLabel>
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div
		class="kit-box box"
		bind:this={box}
		onclick={(event) => event.target === event.currentTarget && focus()}
	>
		{#each value as tag (tag)}
			<span
				class={['tag', { marked: marked === tag, repeated: repeated === tag }]}
				in:scale={{ start: 0.8, duration: prefersReducedMotion.current ? 0 : 240 }}
				animate:flip={{ duration: prefersReducedMotion.current ? 0 : 240 }}
				onanimationend={() => (repeated = undefined)}
			>
				{tag}
				{#if name}<input type="hidden" {name} value={tag} {disabled} />{/if}
				<button
					type="button"
					class="kit-touch"
					aria-label="{removeLabel} {tag}"
					{disabled}
					onclick={() => remove(tag)}
				>
					<svg viewBox="0 0 24 24" width="0.875rem" height="0.875rem" aria-hidden="true">
						<path d="M18.9991 19L5 5.00098M19 5L5.00092 18.999" />
					</svg>
				</button>
			</span>
		{/each}
		<Input
			bind:value={draft}
			class="kit-bare kit-tag-input"
			placeholder={value.length ? undefined : placeholder}
			autocomplete="off"
			enterkeyhint="done"
			{onkeydown}
			{onpaste}
			onblur={() => {
				marked = undefined;
				add(draft);
			}}
		/>
	</div>
	<span class="spoken" role="status">{spoken}</span>
	<FieldMessage {hint} {error} />
</Field>

<style>
	.box {
		position: relative;
		flex-wrap: wrap;
		gap: 0.25rem;
		padding: calc((var(--kit-height) - 2px - var(--tag)) / 2);

		--tag: calc(var(--kit-height) - 0.75rem);
	}

	.tag {
		position: relative;
		box-sizing: border-box;
		display: inline-flex;
		align-items: center;
		gap: 0.125rem;
		max-width: 100%;
		height: var(--tag);
		padding-inline: 0.625rem 0.125rem;
		border-radius: max(0px, var(--kit-radius-control) - 5px);
		background: var(--kit-accent-fill);
		color: var(--kit-accent-ink);
		font-size: 0.875rem;
		white-space: nowrap;
		transition:
			background-color var(--kit-press) ease,
			color var(--kit-press) ease;
	}

	.marked {
		background: var(--kit-accent);
		color: var(--kit-on-accent);
	}

	.repeated {
		animation: nudge var(--kit-slow) var(--kit-ease);
	}

	@keyframes nudge {
		30% {
			scale: 1.12;
		}
	}

	button {
		display: grid;
		flex: none;
		place-items: center;
		width: 1.5rem;
		height: 1.5rem;
		padding: 0;
		border: 0;
		border-radius: inherit;
		background: transparent;
		color: inherit;
		font: inherit;
		opacity: 0.7;
		cursor: pointer;
	}

	button:focus-visible {
		outline: var(--kit-ring);
		outline-offset: 0;
		opacity: 1;
	}

	@media (hover: hover) and (pointer: fine) {
		button:hover {
			opacity: 1;
		}
	}

	svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
	}

	.box > :global(.kit-tag-input) {
		width: auto;
		min-width: 5rem;
		height: var(--tag);
		padding-inline-start: 0.375rem;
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
		.tag {
			animation: none;
			transition: none;
		}
	}
</style>
