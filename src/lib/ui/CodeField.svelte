<script lang="ts">
	import { Field, FieldLabel } from '@ui-sdk/svelte/field';
	import { OTPInput, OTPInputGroup, OTPInputSlot } from '@ui-sdk/svelte/otp-input';
	import FieldMessage from './FieldMessage.svelte';

	type Props = {
		label: string;
		value?: string;
		length?: number;
		/** Which characters it takes. Anything else is ignored. */
		pattern?: 'digits' | 'letters' | 'alphanumeric';
		hint?: string;
		/** Shakes the code once and shows under it. */
		error?: string;
		/** Runs when the last character is in. */
		onfilled?: (value: string) => void;
		name?: string;
		required?: boolean;
		disabled?: boolean;
	};

	let {
		label,
		value = $bindable(''),
		length = 6,
		pattern = 'digits',
		hint,
		error,
		onfilled,
		disabled = false,
		...rest
	}: Props = $props();
</script>

<Field class="kit-field" invalid={error ? true : undefined} {disabled}>
	<FieldLabel class="kit-label">{label}</FieldLabel>
	<OTPInput
		bind:value
		maxLength={length}
		{pattern}
		onValueCommit={(code) => onfilled?.(code)}
		class={['kit-code', error && 'wrong']}
		{...rest}
	>
		<OTPInputGroup class="kit-code-row">
			{#each { length }, index (index)}
				<OTPInputSlot {index} class="kit-code-slot">
					{#snippet children(slot)}
						{#key slot.char}<span style:--wait="{index * 25}ms">{slot.char ?? ''}</span>{/key}
					{/snippet}
				</OTPInputSlot>
			{/each}
		</OTPInputGroup>
	</OTPInput>
	<FieldMessage {hint} {error} />
</Field>

<style>
	/* A typed one rises at once. A pasted code arrives as a short wave. */
	span {
		transition:
			translate var(--kit-settle) var(--kit-spring) var(--wait),
			filter var(--kit-base) var(--kit-ease) var(--wait),
			opacity var(--kit-fast) var(--kit-ease) var(--wait);

		@starting-style {
			translate: 0 0.5rem;
			filter: blur(3px);
			opacity: 0;
		}
	}

	:global {
		.kit-code {
			width: 100%;
		}

		.kit-code.wrong .kit-code-row {
			animation: kit-code-shake var(--kit-slow) var(--kit-ease);
		}

		@keyframes kit-code-shake {
			20% {
				translate: -5px;
			}
			45% {
				translate: 4px;
			}
			70% {
				translate: -2px;
			}
		}

		.kit-code-row {
			display: flex;
			width: 100%;
			gap: 0.5rem;
		}

		.kit-code-slot {
			position: relative;
			box-sizing: border-box;
			display: grid;
			flex: 1;
			place-items: center;
			min-width: 0;
			max-width: 2.75rem;
			height: 3rem;
			margin: 0;
			border: 1px solid var(--kit-line);
			border-radius: var(--kit-radius-small);
			outline: none;
			background: var(--kit-surface);
			box-shadow: none;
			color: var(--kit-ink);
			font-size: 1.125rem;
			font-weight: 500;
			font-variant-numeric: tabular-nums;
		}

		.kit-code-slot[data-active] {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		.kit-code.wrong .kit-code-slot {
			border-color: var(--kit-danger);
			outline-color: var(--kit-danger);
		}

		.kit-code-slot[data-fake-caret]::after {
			position: absolute;
			width: 1.5px;
			height: 1.25rem;
			background: currentColor;
			animation: kit-code-caret 1.1s step-end infinite;
			content: '';
		}

		@keyframes kit-code-caret {
			50% {
				opacity: 0;
			}
		}

		.kit-code[data-disabled] {
			opacity: 0.5;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		span {
			transition: none;
		}

		:global(.kit-code.wrong .kit-code-row),
		:global(.kit-code-slot[data-fake-caret])::after {
			animation: none;
		}
	}
</style>
