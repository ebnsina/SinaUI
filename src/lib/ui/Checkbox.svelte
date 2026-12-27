<script lang="ts">
	import { Checkbox, CheckboxIndicator } from '@ui-sdk/svelte/checkbox';

	type Props = {
		label: string;
		/** Keeps the label for screen readers only, like in a table. */
		hideLabel?: boolean;
		checked?: boolean | 'indeterminate';
		disabled?: boolean;
		required?: boolean;
		name?: string;
	};

	let {
		label,
		hideLabel = false,
		checked = $bindable(false),
		disabled = false,
		required = false,
		name
	}: Props = $props();

	const marks = [
		{ on: true, path: 'M3 8.5 6.5 12 13 4.5' },
		{ on: 'indeterminate', path: 'M3 8h10' }
	];
</script>

<label class="kit-label">
	<Checkbox bind:checked {disabled} {required} {name} class="kit-checkbox">
		<CheckboxIndicator keepMounted class="kit-checkbox-mark">
			{#each marks as mark (mark.on)}
				<svg
					viewBox="0 0 16 16"
					width="0.875rem"
					height="0.875rem"
					aria-hidden="true"
					data-on={checked === mark.on || undefined}
				>
					<path d={mark.path} />
				</svg>
			{/each}
		</CheckboxIndicator>
	</Checkbox>
	<span class={{ spoken: hideLabel }}>{label}</span>
</label>

<style>
	label {
		position: relative;
		display: inline-flex;
		/* Level with the first line when the label wraps. */
		align-items: start;
		gap: 0.625rem;
		padding-block: calc((var(--kit-height) - 1.25rem) / 2);
		line-height: 1.25rem;
		touch-action: manipulation;
		-webkit-tap-highlight-color: transparent;
		cursor: pointer;
	}

	.spoken {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	/* Drawn from left to right. Going away, it fades with the box and only then rolls back. */
	svg {
		grid-area: 1 / 1;
		clip-path: inset(0 100% 0 0);
		opacity: 0;
		scale: 0.8;
		transition:
			opacity var(--kit-press) var(--kit-ease),
			scale var(--kit-press) var(--kit-ease),
			clip-path 0s var(--kit-press);
	}

	svg[data-on] {
		clip-path: inset(0);
		opacity: 1;
		scale: 1;
		transition: clip-path var(--kit-base) var(--kit-ease);
	}

	@media (prefers-reduced-motion: reduce) {
		svg,
		svg[data-on] {
			scale: 1;
			clip-path: none;
			transition: opacity var(--kit-press) var(--kit-ease);
		}
	}

	path {
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
	}

	:global {
		.kit-checkbox {
			box-sizing: border-box;
			display: inline-grid;
			flex: none;
			place-items: center;
			width: 1.25rem;
			height: 1.25rem;
			margin: 0;
			padding: 0;
			border: 1px solid var(--kit-control);
			border-radius: var(--kit-radius-mark);
			background: var(--kit-surface);
			color: var(--kit-on-accent);
			cursor: pointer;
			transition:
				background-color var(--kit-press) ease,
				border-color var(--kit-press) ease,
				scale var(--kit-settle) var(--kit-spring);
		}

		.kit-checkbox:is([data-checked], [data-indeterminate]) {
			border-color: var(--kit-accent-edge);
			background: var(--kit-accent);
		}

		.kit-checkbox:active:not([data-disabled]) {
			scale: 0.82;
		}

		.kit-checkbox:focus-visible {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		.kit-checkbox[data-disabled] {
			opacity: 0.5;
			cursor: not-allowed;
		}

		.kit-checkbox-mark {
			display: grid;
			visibility: visible;
			opacity: 1;
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-checkbox:active:not([data-disabled]) {
				scale: 1;
			}
		}
	}
</style>
