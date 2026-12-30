<script lang="ts">
	import { tick, type Snippet } from 'svelte';
	import { words } from './words';

	type Step = 'idle' | 'confirm' | 'pending' | 'done' | 'failed';
	type Props = {
		/** The first button, like "Delete file". */
		label: string;
		/** Sits before the label. */
		icon?: Snippet;
		question: string;
		confirmLabel: string;
		cancelLabel?: string;
		pendingLabel: string;
		doneLabel: string;
		failedLabel: string;
		retryLabel?: string;
		undoLabel?: string;
		/** Throw or reject to show `failedLabel` with a retry. */
		onconfirm: () => void | Promise<void>;
		onundo?: () => void | Promise<void>;
	};

	let {
		label,
		icon,
		question,
		confirmLabel,
		cancelLabel = words.cancel,
		pendingLabel,
		doneLabel,
		failedLabel,
		retryLabel = words.retry,
		undoLabel = words.undo,
		onconfirm,
		onundo
	}: Props = $props();

	const uid = $props.id();
	let step = $state<Step>('idle');
	let retry = $state<() => void>(confirm);
	let root: HTMLElement;
	const widths = $state<Record<Step, number>>({
		idle: 0,
		confirm: 0,
		pending: 0,
		done: 0,
		failed: 0
	});

	const status = $derived(
		{ idle: '', confirm: '', pending: pendingLabel, done: doneLabel, failed: failedLabel }[step]
	);

	async function show(next: Step) {
		step = next;
		await tick();
		const target = root.querySelector<HTMLElement>(`[data-step="${next}"] [data-autofocus]`);
		(target ?? root).focus();
	}

	async function run(work: () => void | Promise<void>, next: Step, again: () => void) {
		retry = again;
		await show('pending');
		try {
			await work();
			await show(next);
		} catch (error) {
			console.error('ConfirmMorph: the action failed', error);
			await show('failed');
		}
	}

	function confirm() {
		return run(onconfirm, 'done', confirm);
	}

	function undo() {
		if (onundo) return run(onundo, 'idle', undo);
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && step === 'confirm') {
			event.stopPropagation();
			show('idle');
		}
	}
</script>

{#snippet layer(name: Step, content: Snippet)}
	<div
		class="step"
		data-step={name}
		data-active={step === name || undefined}
		inert={step !== name}
		bind:offsetWidth={widths[name]}
	>
		{@render content()}
	</div>
{/snippet}

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div class="morph" role="group" aria-label={label} tabindex="-1" bind:this={root} {onkeydown}>
	<div class="surface" style:--width="{widths[step]}px" data-ready={widths[step] > 0 || undefined}>
		{#snippet idle()}
			<button type="button" class="fill" data-autofocus onclick={() => show('confirm')}>
				{@render icon?.()}{label}
			</button>
		{/snippet}
		{#snippet asking()}
			<span class="text" id="{uid}-question">{question}</span>
			<!-- Focus lands on Cancel, so a second Enter never destroys anything. -->
			<button
				type="button"
				data-autofocus
				aria-describedby="{uid}-question"
				onclick={() => show('idle')}>{cancelLabel}</button
			>
			<button type="button" class="strong" onclick={confirm}>{confirmLabel}</button>
		{/snippet}
		{#snippet pending()}
			<span class="spinner" aria-hidden="true"></span>
			<span class="text">{pendingLabel}</span>
		{/snippet}
		{#snippet done()}
			<svg viewBox="0 0 24 24" width="1.125rem" height="1.125rem" aria-hidden="true">
				<path pathLength="1" d="M5 14L8.5 17.5L19 6.5" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="currentColor" stroke-width="1.5" />
			</svg>
			<span class="text">{doneLabel}</span>
			{#if onundo}
				<button type="button" class="strong" data-autofocus onclick={undo}>{undoLabel}</button>
			{/if}
		{/snippet}
		{#snippet failed()}
			<span class="text wrong">{failedLabel}</span>
			<button type="button" onclick={() => show('idle')}>{cancelLabel}</button>
			<button type="button" class="strong" data-autofocus onclick={() => retry()}
				>{retryLabel}</button
			>
		{/snippet}

		{@render layer('idle', idle)}
		{@render layer('confirm', asking)}
		{@render layer('pending', pending)}
		{@render layer('done', done)}
		{@render layer('failed', failed)}
	</div>
	<span class="ring" style:width="{widths[step]}px"></span>
	<span class="status" role="status">{status}</span>
</div>

<style>
	.morph {
		/* It is lower than a button, so its corner is smaller too. */
		--corner: calc(var(--kit-radius-control) * 0.7);
		position: relative;
		max-width: 100%;
	}

	.morph:focus-visible {
		outline: none;
	}

	/* The surface is clipped, so a ring around the whole button needs an element of its own. */
	.ring {
		position: absolute;
		inset: 0 auto 0 0;
		border-radius: var(--corner);
		pointer-events: none;
	}

	.morph:focus-visible .ring,
	.morph:has(.fill:focus-visible) .ring {
		outline: var(--kit-ring);
		outline-offset: 2px;
	}

	/* As wide as the widest step, clipped to the current one: neighbors never move. */
	.surface {
		display: grid;
		justify-items: start;
		width: max-content;
		max-width: 100%;
		background: var(--kit-fill);
		color: var(--kit-ink);
	}

	.surface[data-ready] {
		clip-path: inset(0 calc(100% - var(--width)) 0 0 round var(--corner));
		transition: clip-path var(--kit-settle) var(--kit-spring);
	}

	.step {
		grid-area: 1 / 1;
		box-sizing: border-box;
		max-width: 100%;
		display: flex;
		align-items: center;
		gap: 0.25rem;
		height: var(--kit-height);
		padding: 0 4px;
		visibility: hidden;
		opacity: 0;
		transition:
			opacity 60ms linear,
			visibility 0s 60ms;
	}

	.step[data-active] {
		visibility: visible;
		opacity: 1;
		/* Waits for the old label to go, so the two never overlap. */
		transition: opacity var(--kit-fast) var(--kit-ease) 60ms;
	}

	.step[data-step='idle'] {
		padding: 0;
	}

	/* The check draws itself once the step has room. */
	path {
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
	}

	[data-active] path {
		stroke-dashoffset: 0;
		transition: stroke-dashoffset var(--kit-slow) var(--kit-ease) var(--kit-press);
	}

	.text {
		padding: 0 0.5rem;
		font-size: 0.875rem;
		/* Room for two lines when a narrow phone needs them. */
		line-height: 1.2;
	}

	svg,
	.spinner {
		flex: none;
		margin-left: 0.5rem;
	}

	button {
		height: calc(var(--kit-height) - 8px);
		padding: 0 0.75rem;
		border: 0;
		border-radius: var(--corner);
		background: transparent;
		color: inherit;
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
		white-space: nowrap;
		cursor: pointer;
		-webkit-user-select: none;
		user-select: none;
		touch-action: manipulation;
		-webkit-tap-highlight-color: transparent;
		transition: scale var(--kit-press) var(--kit-ease);
	}

	button.fill {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		height: 100%;
		padding: 0 1rem;
	}

	.wrong {
		color: var(--kit-danger);
	}

	button.strong {
		background: var(--kit-accent);
		color: var(--kit-on-accent);
	}

	button:active {
		scale: 0.97;
	}

	button:focus-visible {
		outline: var(--kit-ring);
		outline-offset: 2px;
	}

	button.fill:focus-visible {
		outline: none;
	}

	.spinner {
		width: 0.875rem;
		height: 0.875rem;
		border: 2px solid var(--kit-control);
		border-top-color: var(--kit-accent-edge);
		border-radius: 50%;
		animation: spin 700ms linear infinite;
	}

	.status {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@keyframes spin {
		to {
			rotate: 360deg;
		}
	}

	@media (max-width: 22rem) {
		button:not(.fill) {
			padding: 0 0.5rem;
		}

		.text {
			padding: 0 0.25rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.surface[data-ready],
		[data-active] path {
			transition: none;
		}

		button:active {
			scale: 1;
		}

		.spinner {
			animation-duration: 3s;
		}
	}
</style>
