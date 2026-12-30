<script lang="ts">
	import { DialogClose } from '@ui-sdk/svelte/dialog';
	import Button from './Button.svelte';
	import Dialog from './Dialog.svelte';
	import { words } from './words';

	type Props = {
		trigger: string;
		/** The question, like "Empty the trash?". */
		title: string;
		/** What happens, and whether it can be undone. */
		description: string;
		confirmLabel: string;
		cancelLabel?: string;
		/** Something is deleted for good: the button is red. */
		danger?: boolean;
		/** Return a promise and the dialog waits. Reject it and the dialog stays, showing `failedLabel`. */
		onconfirm: () => void | Promise<void>;
		failedLabel?: string;
		open?: boolean;
	};

	let {
		trigger,
		title,
		description,
		confirmLabel,
		cancelLabel = words.cancel,
		danger = false,
		onconfirm,
		failedLabel = words.failed,
		open = $bindable(false)
	}: Props = $props();

	async function confirm() {
		try {
			await onconfirm();
		} catch (error) {
			console.error('ConfirmDialog: the action failed', error);
			throw error;
		}
	}
</script>

<Dialog {trigger} {title} {description} alert bind:open>
	{#snippet actions()}
		<!-- First, so focus lands here and a second Enter never destroys anything. -->
		<DialogClose class="kit-button">{cancelLabel}</DialogClose>
		<DialogClose value="confirm" action={confirm}>
			{#snippet render({ props, state })}
				<div class="failed" role="alert" data-on={state.error ? '' : undefined}>
					<p>{state.error ? failedLabel : ''}</p>
				</div>
				<Button {...props} variant={danger ? 'danger' : 'solid'}>{confirmLabel}</Button>
			{/snippet}
		</DialogClose>
	{/snippet}
</Dialog>

<style>
	/* On its own row above the buttons, opening to make room for the message. */
	.failed {
		display: grid;
		flex: 1 0 100%;
		grid-template-rows: 0fr;
		order: -1;
		margin-bottom: -0.5rem;
		opacity: 0;
		transition:
			grid-template-rows var(--kit-slow) var(--kit-ease),
			margin var(--kit-slow) var(--kit-ease),
			opacity var(--kit-base) var(--kit-ease);
	}

	.failed[data-on] {
		grid-template-rows: 1fr;
		margin-bottom: 0.5rem;
		opacity: 1;
	}

	p {
		min-height: 0;
		margin: 0;
		overflow: hidden;
		color: var(--kit-danger);
		font-size: 0.875rem;
		font-weight: 500;
	}

	@media (prefers-reduced-motion: reduce) {
		.failed {
			transition: opacity var(--kit-base) var(--kit-ease);
		}
	}
</style>
