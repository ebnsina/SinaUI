<script lang="ts">
	import { FieldDescription, FieldError } from '@ui-sdk/svelte/field';
	import { words } from './words';

	type Props = { hint?: string; error?: string };

	let { hint, error }: Props = $props();
</script>

<!-- Both sit in one cell, so they trade places without moving the page. -->
<div class="message">
	{#if hint}<FieldDescription class="kit-field-hint">{hint}</FieldDescription>{/if}
	{#if error}
		<FieldError match class="kit-field-error">{error}</FieldError>
	{:else if words.invalid}
		{#each Object.entries(words.invalid) as [flag, text] (flag)}
			<FieldError match={flag as keyof typeof words.invalid} class="kit-field-error">{text}</FieldError>
		{/each}
	{:else}
		<FieldError class="kit-field-error" />
	{/if}
</div>

<style>
	.message {
		display: grid;
		font-size: 0.875rem;
		line-height: 1.25rem;
	}

	:global {
		/* With nothing to say it takes no space, gap included. */
		.message:not(:has(> :not([hidden]))) {
			display: none;
		}

		.message > :is(.kit-field-hint, .kit-field-error) {
			grid-area: 1 / 1;
			margin: 0;
			font-size: inherit;
			line-height: inherit;
			text-wrap: pretty;
		}

		.message > .kit-field-hint {
			color: var(--kit-ink-muted);
			transition:
				opacity var(--kit-base) var(--kit-ease),
				translate var(--kit-settle) var(--kit-spring);
		}

		.message > .kit-field-hint[data-invalid] {
			opacity: 0;
			translate: 0 0.25rem;
			transition-duration: var(--kit-press);
		}

		.message > .kit-field-error {
			position: relative;
			padding-inline-start: 1.5rem;
			color: var(--kit-danger);
			font-weight: 500;
			transition:
				translate var(--kit-settle) var(--kit-spring),
				filter var(--kit-base) var(--kit-ease),
				opacity var(--kit-base) var(--kit-ease);

			@starting-style {
				translate: 0 -0.25rem;
				filter: blur(3px);
				opacity: 0;
			}
		}

		/* The alert circle. A mask, so the browser's own messages get it too. */
		.message > .kit-field-error::before {
			position: absolute;
			inset: 1px auto auto 0;
			width: 1.125rem;
			height: 1.125rem;
			background: currentColor;
			mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3Cpath d='M12 8V12'/%3E%3Cpath d='M12 16h.01' stroke-width='2'/%3E%3C/svg%3E")
				center / contain no-repeat;
			content: '';
		}

		@media (prefers-reduced-motion: reduce) {
			.message > :is(.kit-field-hint, .kit-field-error) {
				translate: none;
				transition: none;
			}
		}
	}
</style>
