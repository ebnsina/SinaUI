<script lang="ts">
	import type { Snippet } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { Field, FieldLabel } from '@ui-sdk/svelte/field';
	import { Textarea } from '@ui-sdk/svelte/textarea';
	import FieldMessage from './FieldMessage.svelte';
	import GlidingHeight from './GlidingHeight.svelte';
	import RollingNumber from './RollingNumber.svelte';

	type Props = {
		label: string;
		value?: string;
		/** A line of help under the field. */
		hint?: string;
		/** Your own message, like one from the server. Without it, browser checks show theirs. */
		error?: string;
		/** The most characters. Longer text stays, but holds back the form. */
		limit?: number;
		limitError?: string;
		/** Read to screen readers near the limit. */
		leftLabel?: (left: number) => string;
		/** Lines when empty. */
		rows?: number;
		/** Lines before it scrolls. */
		maxRows?: number;
		/** Buttons inside the box, under the text. */
		actions?: Snippet;
		placeholder?: string;
		name?: string;
		required?: boolean;
		disabled?: boolean;
	};

	let {
		label,
		value = $bindable(''),
		hint,
		error,
		limit,
		limitError = `This is too long. Keep it to ${limit} characters.`,
		leftLabel = (left) => `${left} ${left === 1 ? 'character' : 'characters'} left`,
		rows = 3,
		maxRows = 10,
		actions,
		disabled = false,
		...rest
	}: Props = $props();

	const left = $derived(limit === undefined ? Infinity : limit - value.length);
	const problem = $derived(error ?? (left < 0 ? limitError : undefined));

	let gliding = $state(false);
	let changed = $state(false);
	let spoken = $state('');
	let first = true;

	$effect.pre(() => {
		void value;
		if (first) return void (first = false);
		gliding = true;
		changed = true;
	});

	// Waits for a pause, so it doesn't talk over every key.
	$effect(() => {
		const news = changed && left >= 0 && left <= 20 ? leftLabel(left) : '';
		const pause = setTimeout(() => (spoken = news), 1000);
		return () => clearTimeout(pause);
	});
</script>

<Field class="kit-field" invalid={problem ? true : undefined} {disabled}>
	<div class="top">
		<FieldLabel class="kit-label">{label}</FieldLabel>
		{#if limit !== undefined}
			<span class={['count', { over: left < 0 }]} aria-hidden="true">
				<RollingNumber
					text={String(value.length)}
					rolling={changed && !prefersReducedMotion.current}
				/> / {limit}
			</span>
			<span class="spoken" role="status">{spoken}</span>
		{/if}
	</div>
	<div class="kit-box area" style:--rows={rows} style:--max-rows={maxRows}>
		<GlidingHeight bind:gliding>
			<Textarea
				bind:value
				autoResize
				submitShortcut="mod+enter"
				{...rest}
				class="kit-bare kit-fade kit-text-area"
				{@attach (node: HTMLTextAreaElement) =>
					node.setCustomValidity(left < 0 ? limitError : '')}
			/>
		</GlidingHeight>
		{#if actions}<div class="actions">{@render actions()}</div>{/if}
	</div>
	<FieldMessage {hint} error={problem} />
</Field>

<style>
	.top {
		position: relative;
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
	}

	.count {
		--digits: var(--kit-ink-muted);

		display: inline-flex;
		flex: none;
		color: var(--kit-ink-muted);
		font-size: 0.8125rem;
		font-variant-numeric: tabular-nums;
		line-height: 1.25rem;
		white-space: pre;
	}

	.over {
		--digits: var(--kit-danger);

		color: var(--kit-danger);
	}

	.kit-box.area {
		display: grid;
		gap: 0;
		padding: 0;
	}

	/* The same space on every side of the buttons. */
	.actions {
		--nested: max(0px, var(--kit-radius-control) - 0.5rem);

		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 0.5rem;
		padding: 0.5rem;
		cursor: default;
	}

	.actions > :global(.kit-button) {
		border-radius: var(--nested);
	}

	.spoken {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	:global(.area .kit-text-area) {
		box-sizing: border-box;
		display: block;
		height: auto;
		min-height: calc(var(--rows) * 1.5rem + (var(--kit-gap) + 0.125rem) * 2);
		max-height: calc(var(--max-rows) * 1.5rem + (var(--kit-gap) + 0.125rem) * 2);
		padding: calc(var(--kit-gap) + 0.125rem) var(--kit-pad);
		line-height: 1.5rem;
		resize: none;
	}
</style>
