<script
	lang="ts"
	generics="Step extends { value: string; label: string; note?: string; error?: string }"
>
	import { tick, type Snippet } from 'svelte';
	import {
		Stepper,
		StepperDescription,
		StepperIndicator,
		StepperItem,
		StepperList,
		StepperPanel,
		StepperPrevious,
		StepperSeparator,
		StepperTitle,
		StepperTrigger,
		createStepperController
	} from '@ui-sdk/svelte/stepper';
	import Button from './Button.svelte';
	import GlidingHeight from './GlidingHeight.svelte';
	import { words } from './words';

	type Answer = boolean | void | Promise<boolean | void>;

	type Props = {
		/** Names the steps for screen readers. */
		label: string;
		/** Give a step an `error` and it shows a warning mark and says why. */
		steps: Step[];
		/** The step showing. */
		value?: string | null;
		panel: Snippet<[Step]>;
		/** Puts the steps beside the panel. Where there is no room, they go above it. */
		orientation?: 'horizontal' | 'vertical';
		/** Runs on Next. Return false, or a promise of it, to stay on the step. */
		onnext?: (step: Step) => Answer;
		/** Runs instead of Next on the last step. Return false to stay. */
		ondone: () => Answer;
		/** Shows once everything is done, with a button to start over. */
		finished?: Snippet;
		done?: boolean;
		/** Runs on Start over. Empty your fields here. */
		onrestart?: () => void;
		backLabel?: string;
		nextLabel?: string;
		doneLabel?: string;
		restartLabel?: string;
		/** Said after the name of a step that is done. */
		completeLabel?: string;
	};

	let {
		label,
		steps,
		value = $bindable(steps[0]?.value ?? null),
		panel,
		orientation = 'horizontal',
		onnext,
		ondone,
		finished,
		done = $bindable(false),
		onrestart,
		backLabel = words.back,
		nextLabel = words.next,
		doneLabel = words.finish,
		restartLabel = words.restart,
		completeLabel = words.done
	}: Props = $props();

	const uid = $props.id();
	const controller = createStepperController();
	const placeOf = (value: string | null) => steps.findIndex((step) => step.value === value);
	const place = $derived(placeOf(value));
	const last = $derived(place === steps.length - 1);

	let frame = $state<HTMLElement>();
	let width = $state(Infinity);
	/** The arrow keys follow what people see. The styles turn at the same 30rem. */
	const upright = $derived(orientation === 'vertical' && width >= 480);

	/** Nothing slides on page load, only on a change. */
	let moved = $state(false);
	let gliding = $state(false);
	let direction = $state(1);
	let problem = $state('');

	function move(to: number) {
		direction = to < place ? -1 : 1;
		moved = gliding = true;
		problem = '';
	}

	function look(step: Step, index: number) {
		if (step.error) return index === place && !done ? 'failed now' : 'failed';
		if (done || index < place) return 'complete';
		return index === place ? 'now' : '';
	}

	/** Takes people to the field to fix, or says what is wrong when there is none. */
	async function stay() {
		await tick();
		const field = frame?.querySelector<HTMLElement>('.kit-step-panel [aria-invalid="true"]');
		if (field) field.focus();
		else problem = steps[place]?.error ?? '';
	}

	async function next(event: MouseEvent) {
		if (done) {
			// The second click of a double click on Finish.
			if (event.detail > 1) return;
			move(0);
			done = false;
			value = steps[0].value;
			onrestart?.();
			return;
		}
		problem = '';
		if (last) {
			if ((await ondone()) === false) return stay();
			if (!finished) return;
			move(steps.length);
			done = true;
		} else {
			if ((await onnext?.(steps[place])) === false) return stay();
			controller.next();
		}
	}
</script>

<div class="frame" bind:this={frame} bind:clientWidth={width}>
	<Stepper
		bind:value
		{controller}
		orientation={upright ? 'vertical' : 'horizontal'}
		aria-label={label}
		class="kit-stepper {orientation}"
		onValueChange={(to, details) => {
			move(placeOf(to));
			// From the finished view, Back opens the last step again.
			if (done && details.reason === 'previous-press') details.cancel();
			done = false;
		}}
	>
		<StepperList class="kit-steps">
			{#each steps as step, index (step.value)}
				{const status = $derived(look(step, index))}
				{const passed = $derived(done || index < place)}
				<StepperItem value={step.value} class="kit-step {status}">
					<!-- Named "2 Size", so saying either one to voice control works. -->
					<StepperTrigger
						class="kit-step-button kit-touch"
						aria-labelledby="{uid}-{index}-number {uid}-{index}-title{status === 'complete'
							? ` ${uid}-complete`
							: ''}"
					>
						<StepperIndicator class="kit-step-mark">
							<span class="number" id="{uid}-{index}-number">{index + 1}</span>
							<svg class="tick" viewBox="0 0 24 24" width="1rem" height="1rem" aria-hidden="true">
								<path pathLength="1" d="M5 14L8.5 17.5L19 6.5" />
							</svg>
							<!-- The middle of the alert circle, drawn larger. -->
							<svg class="alert" viewBox="5 5 14 14" width="1rem" height="1rem" aria-hidden="true">
								<path d="M12 8V12" /><path d="M12 16H12.009" />
							</svg>
						</StepperIndicator>
					</StepperTrigger>
					{#if index < steps.length - 1}
						<StepperSeparator class="kit-step-line{passed ? ' passed' : ''}" />
					{/if}
					<div class="words">
						<StepperTitle id="{uid}-{index}-title" class="kit-step-title">{step.label}</StepperTitle>
						{#if step.error || step.note}
							<StepperDescription class="kit-step-note">
								<!-- Moves only when the words change. -->
								{#key step.error}
									<span class={['note', { swapped: moved || step.error }]}>{step.error || step.note}</span>
								{/key}
							</StepperDescription>
						{/if}
					</div>
				</StepperItem>
			{/each}
		</StepperList>
		<span class="hidden" id="{uid}-complete" aria-hidden="true">{completeLabel}</span>
		<div class="main">
			<!-- Phones have no room for every name, so only this step's shows. The list already says it aloud. -->
			{#if !done}<p class="current" aria-hidden="true">{steps[place]?.label}</p>{/if}
			<GlidingHeight bind:gliding>
				<div style:--direction={direction}>
					{#if !done || !finished}
						{#each steps as step (step.value)}
							<StepperPanel value={step.value} class="kit-step-panel">
								<div class={['view', { moved }]}>{@render panel(step)}</div>
							</StepperPanel>
						{/each}
					{/if}
					<div role="status">
						{#if done && finished}
							<div class={['kit-step-panel view', { moved }]}>{@render finished()}</div>
						{:else if problem}
							<span class="hidden">{problem}</span>
						{/if}
					</div>
				</div>
			</GlidingHeight>
			<div class="actions">
				<StepperPrevious class="kit-button">{backLabel}</StepperPrevious>
				<Button onclick={next}>{done ? restartLabel : last ? doneLabel : nextLabel}</Button>
			</div>
		</div>
	</Stepper>
</div>

<style>
	.number,
	svg {
		grid-area: 1 / 1;
	}

	.number {
		transition:
			scale var(--kit-base) var(--kit-ease),
			opacity var(--kit-fast) var(--kit-ease);
	}

	:global(.complete) .number,
	:global(.failed) .number {
		scale: 0.5;
		opacity: 0;
	}

	svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.tick {
		opacity: 0;
		transition: opacity var(--kit-fast) var(--kit-ease);
	}

	/* Fades out whole, and only then winds back. */
	.tick path {
		stroke-dasharray: 1.2;
		stroke-dashoffset: 1.2;
		transition: stroke-dashoffset 0s var(--kit-fast);
	}

	:global(.complete) .tick {
		opacity: 1;
		transition-duration: 0s;
	}

	:global(.complete) .tick path {
		stroke-dashoffset: 0;
		transition: stroke-dashoffset var(--kit-slow) var(--kit-ease) var(--kit-press);
	}

	.alert {
		opacity: 0;
		scale: 0.5;
		transition:
			scale var(--kit-settle) var(--kit-spring),
			opacity var(--kit-fast) var(--kit-ease);
	}

	:global(.failed) .alert {
		opacity: 1;
		scale: 1;
	}

	.note {
		display: block;
	}

	.note.swapped {
		transition:
			translate var(--kit-settle) var(--kit-spring),
			opacity var(--kit-base) var(--kit-ease);

		@starting-style {
			translate: 0 -0.25rem;
			opacity: 0;
		}
	}

	:global(.failed) .note {
		color: var(--kit-danger);
		font-weight: 500;
	}

	/* Comes in from the side it was on. */
	.view.moved {
		transition:
			translate var(--kit-settle) var(--kit-spring),
			opacity var(--kit-base) var(--kit-ease);

		@starting-style {
			translate: calc(var(--direction) * var(--side, 1) * 0.75rem);
			opacity: 0;
		}
	}

	:global([dir='rtl']) .view {
		--side: -1;
	}

	.frame {
		container-type: inline-size;
		width: 100%;
		min-width: 0;
	}

	.main {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		min-width: 0;
	}

	.hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.words {
		grid-column: 1 / -1;
		padding-inline-end: 0.75rem;
	}

	.current {
		display: none;
		margin: 0;
		font-size: 1rem;
		font-weight: 600;
	}

	.actions {
		display: flex;
		justify-content: end;
		gap: 0.5rem;
		margin-top: auto;
	}

	:global {
		.kit-stepper {
			display: grid;
			gap: 1.5rem;
			width: 100%;
			min-width: 0;
		}

		.kit-steps {
			display: flex;
			gap: 0;
			width: 100%;
			margin: 0;
			padding: 0;
			list-style: none;
		}

		.kit-step {
			display: grid;
			flex: 1;
			grid-template-columns: auto minmax(0, 1fr);
			align-content: start;
			align-items: center;
			gap: 0.625rem 0;
			min-width: 0;
		}

		.kit-step-button {
			margin: 0;
			padding: 0;
			border: 0;
			border-radius: 50%;
			background: transparent;
			color: inherit;
			font: inherit;
			cursor: pointer;
		}

		.kit-step-button[data-disabled] {
			cursor: not-allowed;
		}

		.kit-step-button:focus-visible {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		.kit-step-mark {
			box-sizing: border-box;
			display: grid;
			place-items: center;
			width: 2rem;
			height: 2rem;
			border: 1px solid var(--kit-line);
			border-radius: var(--kit-radius-small);
			background: var(--kit-surface);
			color: var(--kit-ink-muted);
			font-size: 0.875rem;
			font-weight: 500;
			font-variant-numeric: tabular-nums;
			/* Waits for the line to arrive. */
			transition:
				background-color var(--kit-fast) ease var(--kit-fast),
				border-color var(--kit-fast) ease var(--kit-fast),
				color var(--kit-fast) ease var(--kit-fast);
		}

		.kit-step-button {
			border-radius: var(--kit-radius-small);
		}

		.kit-step.now .kit-step-mark {
			border-color: var(--kit-accent-edge);
			background: var(--kit-accent);
			color: var(--kit-on-accent);
		}

		.kit-step.complete .kit-step-mark {
			border-color: var(--kit-accent-edge);
			color: var(--kit-accent-ink);
			transition-delay: 0s;
		}

		.kit-step.failed .kit-step-mark {
			border-color: var(--kit-danger);
			color: var(--kit-danger);
			transition-delay: 0s;
		}

		.kit-step.failed.now .kit-step-mark {
			background: var(--kit-danger);
			color: var(--kit-bg);
		}

		.kit-step-line {
			position: relative;
			width: auto;
			height: 1px;
			margin: 0 0.75rem;
			border: 0;
			background: var(--kit-line);
		}

		.kit-step-line::after {
			position: absolute;
			inset: 0;
			background: var(--kit-accent-edge);
			scale: 0 1;
			transform-origin: left;
			transition: scale var(--kit-slow) var(--kit-ease);
			content: '';
		}

		[dir='rtl'] .kit-step-line::after {
			transform-origin: right;
		}

		.kit-step-line.passed::after {
			scale: 1;
		}

		.kit-step-title {
			color: var(--kit-ink-muted);
			font-size: 0.875rem;
			font-weight: 500;
			line-height: 1.25rem;
		}

		.kit-step:is(.now, .complete, .failed) .kit-step-title {
			color: var(--kit-ink);
		}

		.kit-step-note {
			margin: 0;
			color: var(--kit-ink-muted);
			font-size: 0.8125rem;
			line-height: 1.125rem;
		}

		.kit-step-panel {
			min-width: 0;
			padding: 0;
			border: 0;
			color: var(--kit-ink);
			font-size: 0.9375rem;
			line-height: 1.5;
			outline: none;
		}

		.kit-step-panel:focus-visible {
			outline: var(--kit-ring);
			outline-offset: 4px;
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-step-line::after,
			.kit-step :is(.number, .alert, .note, .tick, .tick path),
			.kit-stepper .view {
				transition: none !important;
			}
		}
	}

	/* The last one is only as wide as its words, so the line before it ends at its mark. */
	:global(.kit-step:last-of-type) {
		flex: 0 1 auto;
	}

	@container (width >= 30rem) {
		:global {
			.kit-stepper.vertical {
				grid-template-columns: 12rem minmax(0, 1fr);
				gap: 2rem;
			}

			.vertical > .kit-steps {
				flex-direction: column;
			}

			.vertical .kit-step {
				flex: none;
				grid-template-rows: auto 1fr;
				gap: 0 0.75rem;
			}

			.vertical .kit-step-line {
				grid-area: 2 / 1;
				align-self: stretch;
				justify-self: center;
				width: 1px;
				height: auto;
				margin: 0.375rem 0;
			}

			.vertical .kit-step-line:not(.passed)::after {
				scale: 1 0;
			}

			.vertical .kit-step-line::after {
				transform-origin: top;
			}
		}

		:global(.vertical) .words {
			grid-area: 1 / 2 / span 2;
			align-self: start;
			/* Centers the name on its mark. */
			padding: 0.375rem 0 1.25rem;
		}

		/* Puts the panel's first line level with the first name. */
		:global(.vertical) .main {
			padding-top: 0.3125rem;
		}

		:global(.vertical .kit-step:last-of-type) .words {
			padding-bottom: 0;
		}
	}

	@container (width < 30rem) {
		.words {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}

		.current {
			display: block;
		}
	}
</style>
