<script lang="ts">
	type Props = {
		/** A word or two in the middle, like "or". */
		label?: string;
		/** Stands between things in a row, as tall as they are. */
		vertical?: boolean;
	};

	let { label, vertical = false }: Props = $props();
</script>

{#if label}
	<div class="kit-divider named">{label}</div>
{:else if vertical}
	<div class="kit-divider vertical" role="separator" aria-orientation="vertical"></div>
{:else}
	<hr class="kit-divider" />
{/if}

<style>
	.kit-divider {
		flex: none;
		width: 100%;
		height: 1px;
		margin: 0;
		border: 0;
		background: var(--kit-line);
	}

	.vertical {
		align-self: stretch;
		width: 1px;
		height: auto;
		min-height: 1rem;
	}

	.named {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		height: auto;
		background: none;
		color: var(--kit-ink-muted);
		font-size: 0.8125rem;
		line-height: 1.25rem;
	}

	.named::before,
	.named::after {
		flex: 1;
		height: 1px;
		background: var(--kit-line);
		content: '';
	}
</style>
