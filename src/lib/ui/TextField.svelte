<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { Field, FieldLabel } from '@ui-sdk/svelte/field';
	import { Input } from '@ui-sdk/svelte/input';
	import FieldMessage from './FieldMessage.svelte';

	type Props = {
		label: string;
		value?: string;
		/** A line of help under the field. */
		hint?: string;
		/** Your own message, like one from the server. Without it, browser checks show theirs. */
		error?: string;
		type?: 'text' | 'email' | 'url' | 'tel' | 'search';
		/** Sits before the text. */
		icon?: Snippet;
		/** The most characters. Shows a count. */
		maxlength?: number;
		placeholder?: string;
		name?: string;
		autocomplete?: HTMLInputAttributes['autocomplete'];
		required?: boolean;
		disabled?: boolean;
	};

	let {
		label,
		value = $bindable(''),
		hint,
		error,
		type = 'text',
		icon,
		maxlength,
		disabled = false,
		...rest
	}: Props = $props();
</script>

<Field class="kit-field" invalid={error ? true : undefined} {disabled}>
	<div class="top">
		<FieldLabel class="kit-label">{label}</FieldLabel>
		{#if maxlength}
			<span class="count" aria-hidden="true">{value.length} / {maxlength}</span>
		{/if}
	</div>
	<!-- Pressing the icon goes to the text, like pressing the label. -->
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div
		class="kit-box"
		onclick={(event) => event.currentTarget.querySelector<HTMLElement>('.kit-bare')?.focus()}
	>
		{#if icon}<span class="icon" aria-hidden="true">{@render icon()}</span>{/if}
		<Input bind:value {type} class="kit-bare" {maxlength} {...rest} />
	</div>
	<FieldMessage {hint} {error} />
</Field>

<style>
	.top {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}

	.count {
		color: var(--kit-ink-muted);
		font-size: 0.8125rem;
		font-variant-numeric: tabular-nums;
	}

	.icon {
		display: grid;
		flex: none;
		color: var(--kit-ink-muted);
	}
</style>
