<script lang="ts">
	import { Switch, SwitchThumb } from '@ui-sdk/svelte/switch';

	type Props = { label: string; checked?: boolean; disabled?: boolean; name?: string };

	let { label, checked = $bindable(false), disabled = false, name }: Props = $props();
</script>

<label class="kit-label">
	<Switch bind:checked {disabled} {name} class="kit-switch">
		<SwitchThumb class="kit-switch-thumb" />
	</Switch>
	{label}
</label>

<style>
	label {
		display: inline-flex;
		/* Level with the first line when the label wraps. */
		align-items: start;
		gap: 0.625rem;
		padding-block: calc((var(--kit-height) - 1.5rem) / 2);
		line-height: 1.5rem;
		touch-action: manipulation;
		-webkit-tap-highlight-color: transparent;
		cursor: pointer;
	}

	:global {
		.kit-switch {
			box-sizing: border-box;
			display: inline-block;
			flex: none;
			width: 2.5rem;
			height: 1.5rem;
			margin: 0;
			padding: 3px;
			border: 1px solid var(--kit-control);
			border-radius: min(var(--kit-radius), 12px);
			background: var(--kit-surface);
			cursor: pointer;
			transition:
				background-color var(--kit-fast) ease,
				border-color var(--kit-fast) ease;
		}

		.kit-switch[data-checked] {
			border-color: var(--kit-accent-edge);
			background: var(--kit-accent);
		}

		.kit-switch:focus-visible {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		.kit-switch[data-disabled] {
			opacity: 0.5;
			cursor: not-allowed;
		}

		/* As wide as the track inside, and clipped to a 1rem thumb. So it can stretch and travel
		   with true corners, and can never leave the track. */
		.kit-switch-thumb {
			--radius: max(0px, min(var(--kit-radius), 12px) - 4px);
			--left: 0rem;
			--right: 1rem;
			display: block;
			width: 100%;
			height: 1rem;
			margin: 0;
			border: 0;
			border-radius: var(--radius);
			background: var(--kit-control);
			box-shadow: none;
			transform: none;
			translate: none;
			clip-path: inset(0 var(--right) 0 var(--left) round var(--radius));
			transition:
				clip-path var(--kit-settle) var(--kit-spring),
				background-color var(--kit-fast) ease;
		}

		.kit-switch-thumb[data-checked],
		[dir='rtl'] .kit-switch-thumb:not([data-checked]) {
			--left: 1rem;
			--right: 0rem;
		}

		[dir='rtl'] .kit-switch-thumb[data-checked] {
			--left: 0rem;
			--right: 1rem;
		}

		.kit-switch-thumb[data-checked] {
			background: var(--kit-on-accent);
		}

		/* Reaches toward where it's about to go. */
		.kit-switch:active:not([data-disabled]) .kit-switch-thumb {
			clip-path: inset(
				0 max(0rem, var(--right) - 0.375rem) 0 max(0rem, var(--left) - 0.375rem) round var(--radius)
			);
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-switch-thumb {
				transition: background-color var(--kit-fast) ease;
			}

			.kit-switch:active:not([data-disabled]) .kit-switch-thumb {
				clip-path: inset(0 var(--right) 0 var(--left) round var(--radius));
			}
		}
	}
</style>
