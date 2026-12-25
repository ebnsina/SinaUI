<script lang="ts">
	import { Copy01Icon, Delete02Icon, PencilEdit02Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { toast } from '@ui-sdk/svelte/toast';
	import { Menu } from '#lib';
</script>

{#snippet edit()}<HugeiconsIcon icon={PencilEdit02Icon} size={18} />{/snippet}
{#snippet duplicate()}<HugeiconsIcon icon={Copy01Icon} size={18} />{/snippet}
{#snippet remove()}<HugeiconsIcon icon={Delete02Icon} size={18} />{/snippet}

<Menu
	label="Book of Fixed Stars"
	items={[
		{ value: 'Renamed', label: 'Rename', icon: edit },
		{ value: 'Duplicated', label: 'Duplicate', icon: duplicate },
		{ value: 'Deleted', label: 'Delete', icon: remove, separated: true }
	]}
	onaction={(value) => void toast(value)}
>
	{#snippet area()}
		<div class="card">
			<strong>Book of Fixed Stars</strong>
			<span>Right-click, or press and hold</span>
		</div>
	{/snippet}
</Menu>

<style>
	.card {
		display: grid;
		gap: 0.25rem;
		padding: 1.25rem 1.5rem;
		border: 1px solid var(--kit-line);
		border-radius: var(--kit-radius-control);
		font-size: 0.875rem;
	}

	strong {
		font-weight: 600;
	}

	span {
		color: var(--kit-ink-muted);
	}
</style>
