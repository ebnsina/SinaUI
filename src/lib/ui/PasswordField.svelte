<script lang="ts">
	import { Field, FieldLabel } from '@ui-sdk/svelte/field';
	import {
		PasswordInput,
		PasswordInputControl,
		PasswordInputToggle
	} from '@ui-sdk/svelte/password-input';
	import FieldMessage from './FieldMessage.svelte';
	import { words } from './words';

	type Props = {
		label: string;
		value?: string;
		/** An example of the length, like "••••••••••". */
		placeholder?: string;
		/** For choosing a password. Password managers then offer to make one. */
		fresh?: boolean;
		/** What a new password needs. Each one ticks itself off. */
		rules?: { label: string; test: (value: string) => boolean }[];
		hint?: string;
		error?: string;
		/** Names the eye button. */
		showLabel?: string;
		capsLabel?: string;
		/** Read out after a rule that is met. */
		metLabel?: string;
		name?: string;
		required?: boolean;
		disabled?: boolean;
	};

	let {
		label,
		value = $bindable(''),
		placeholder,
		fresh = false,
		rules = [],
		hint,
		error,
		showLabel = words.showPassword,
		capsLabel = words.capsLock,
		metLabel = words.done,
		disabled = false,
		...rest
	}: Props = $props();
</script>

<Field class="kit-field" invalid={error ? true : undefined} {disabled}>
	<FieldLabel class="kit-label">{label}</FieldLabel>
	<PasswordInput
		bind:value
		class="kit-box kit-password"
		autoComplete={fresh ? 'new-password' : 'current-password'}
		{...rest}
	>
		{#snippet children(state)}
			<PasswordInputControl class="kit-bare" {placeholder} />
			<span class="caps" role="status">{state.capsLock ? capsLabel : ''}</span>
			<PasswordInputToggle class="kit-password-eye kit-touch" aria-label={showLabel}>
				<svg viewBox="0 0 24 24" width="1.125rem" height="1.125rem" aria-hidden="true">
					<path d="M21.544 11.045C21.848 11.4713 22 11.6845 22 12C22 12.3155 21.848 12.5287 21.544 12.955C20.1779 14.8706 16.6892 19 12 19C7.31078 19 3.8221 14.8706 2.45604 12.955C2.15201 12.5287 2 12.3155 2 12C2 11.6845 2.15201 11.4713 2.45604 11.045C3.8221 9.12944 7.31078 5 12 5C16.6892 5 20.1779 9.12944 21.544 11.045Z" />
					<path d="M15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15C13.6569 15 15 13.6569 15 12Z" />
					<!-- The first clears a gap in the eye for the second. -->
					<path class="slash gap" pathLength="1" d="M4.5 1.5L22.5 19.5" />
					<path class="slash" pathLength="1" d="M3 3L21 21" />
				</svg>
			</PasswordInputToggle>
		{/snippet}
	</PasswordInput>
	{#if rules.length}
		<ul>
			{#each rules as rule (rule.label)}
				{const met = $derived(rule.test(value))}
				<li class={{ met }}>
					<svg viewBox="0 0 24 24" width="1rem" height="1rem" aria-hidden="true">
						<circle cx="12" cy="12" r="3" />
						<path pathLength="1" d="M5 14L8.5 17.5L19 6.5" />
					</svg>
					{rule.label}{#if met}<span class="spoken">, {metLabel}</span>{/if}
				</li>
			{/each}
		</ul>
	{/if}
	<FieldMessage {hint} {error} />
</Field>

<style>
	svg {
		flex: none;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.caps {
		flex: none;
		color: var(--kit-ink-muted);
		font-size: 0.8125rem;
	}

	.caps:empty {
		position: absolute;
	}

	.slash {
		stroke-dasharray: 1.2;
		stroke-dashoffset: 1.2;
		transition: stroke-dashoffset var(--kit-base) var(--kit-ease);
	}

	.gap {
		stroke: var(--kit-surface);
		stroke-width: 2.5;
	}

	:global([data-visible]) > svg > .slash {
		stroke-dashoffset: 0;
	}

	ul {
		display: grid;
		gap: 0.25rem;
		margin: 0.25rem 0 0;
		padding: 0;
		color: var(--kit-ink-muted);
		font-size: 0.875rem;
		line-height: 1.25rem;
		list-style: none;
	}

	li {
		display: flex;
		align-items: center;
		gap: var(--kit-gap);
		transition: color var(--kit-base) ease;
	}

	li.met {
		color: var(--kit-ink);
	}

	li circle {
		fill: currentColor;
		stroke: none;
		transform-origin: center;
		transition: scale var(--kit-base) var(--kit-ease);
	}

	li.met circle {
		scale: 0;
	}

	li path {
		stroke-dasharray: 1.2;
		stroke-dashoffset: 1.2;
		transition: stroke-dashoffset var(--kit-press) var(--kit-ease);
	}

	li.met path {
		stroke-dashoffset: 0;
		transition-duration: var(--kit-slow);
	}

	.spoken {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	:global {
		.kit-password {
			position: relative;
			padding-inline-end: 0.25rem;
		}

		/* Edge draws an eye of its own. */
		.kit-password ::-ms-reveal {
			display: none;
		}

		.kit-password > .kit-password-eye {
			display: grid;
			flex: none;
			place-items: center;
			width: 2rem;
			height: 2rem;
			margin: 0;
			padding: 0;
			border: 0;
			border-radius: max(0px, var(--kit-radius-control) - 4px);
			background: transparent;
			color: var(--kit-ink-muted);
			font: inherit;
			cursor: pointer;
		}

		.kit-password > .kit-password-eye:focus-visible {
			outline: var(--kit-ring);
			outline-offset: 0;
		}

		@media (hover: hover) and (pointer: fine) {
			.kit-password > .kit-password-eye:hover {
				color: var(--kit-ink);
			}
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.slash,
		li circle,
		li path {
			transition: none;
		}
	}
</style>
