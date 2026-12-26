<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type TreeNode = {
		value: string;
		label: string;
		/** Leave it out for an item, or pass an empty list for an empty folder. */
		children?: TreeNode[];
		/** Instead of the folder or the page. */
		icon?: Snippet;
		disabled?: boolean;
	};
</script>

<script lang="ts">
	import {
		Tree,
		TreeGroup,
		TreeItem,
		TreeItemCheckbox,
		TreeItemIndicator,
		TreeItemLabel
	} from '@ui-sdk/svelte/tree';

	type Props = {
		/** Names the tree for screen readers. */
		label: string;
		items: TreeNode[];
		/** The chosen item. */
		value?: string | null;
		/** The open folders. */
		expanded?: string[];
		/** Adds checkboxes. Checking a folder checks all that is in it. */
		checkable?: boolean;
		/** The checked items, without the folders around them. */
		checked?: string[];
		/** Draws a folder or a page before each name. */
		icons?: boolean;
		/** Runs when someone presses an item or Enter on it, like to open a file. */
		onopen?: (value: string) => void;
	};

	let {
		label,
		items,
		value = $bindable(null),
		expanded = $bindable([]),
		checkable = false,
		checked = $bindable([]),
		icons = !checkable,
		onopen
	}: Props = $props();

	const isItem = (nodes: TreeNode[], value: string): boolean =>
		nodes.some((node) => (node.value === value ? !node.children : isItem(node.children ?? [], value)));

	/** With checkboxes, a press on the name does what a press on the box does. */
	function act(value: string) {
		if (checkable && isItem(items, value))
			checked = checked.includes(value)
				? checked.filter((other) => other !== value)
				: [...checked, value];
		onopen?.(value);
	}
</script>

{#snippet rows(nodes: TreeNode[])}
	{#each nodes as node (node.value)}
		<TreeItem value={node.value} branch={!!node.children} disabled={node.disabled} class="kit-tree-item">
			<TreeItemLabel class="kit-tree-row">
				{#if node.children}
					<TreeItemIndicator class="kit-tree-arrow">
						<svg viewBox="0 0 24 24" aria-hidden="true">
							<path d="M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18" />
						</svg>
					</TreeItemIndicator>
				{:else}
					<span class="space"></span>
				{/if}
				{#if checkable}
					<TreeItemCheckbox class="kit-tree-check">
						<svg class="all" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5" /></svg>
						<svg class="some" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10" /></svg>
					</TreeItemCheckbox>
				{/if}
				{#if node.icon}
					<span class="icon" aria-hidden="true">{@render node.icon()}</span>
				{:else if icons && node.children}
					<span class="icon folder" aria-hidden="true">
						<svg class="shut" viewBox="0 0 24 24">
							<path d="M13.6656 6.49446H16C18.8284 6.49446 20.2426 6.49446 21.1213 7.37314C22 8.25182 22 9.66603 22 12.4945V14.5C22 17.3284 22 18.7426 21.1213 19.6213C20.2426 20.5 18.8284 20.5 16 20.5H8C5.17157 20.5 3.75736 20.5 2.87868 19.6213C2 18.7426 2 17.3284 2 14.5V8.99183C2 6.65409 2 5.48521 2.61604 4.67881C2.7778 4.46706 2.96706 4.2778 3.17881 4.11604C3.98521 3.5 5.15409 3.5 7.49183 3.5C8.16633 3.5 8.50358 3.5 8.81392 3.60442C8.8976 3.63257 8.97932 3.66623 9.05854 3.70518C9.35239 3.84965 9.59179 4.08719 10.0706 4.56227L10.8483 5.33389C11.4254 5.9066 11.714 6.19295 12.08 6.3437C12.446 6.49446 12.8525 6.49446 13.6656 6.49446Z" />
						</svg>
						<svg class="open" viewBox="0 0 24 24">
							<path d="M3.93802 21H14.9395C17.1335 21 18.2305 21 19.0351 20.3884C19.8398 19.7768 20.1334 18.7198 20.7206 16.6059L21.9197 12.289C21.973 12.0972 22 11.8991 22 11.7001C22 10.485 21.015 9.5 19.7999 9.5H12.5634C10.5123 9.5 9.48671 9.5 8.71918 10.0273C8.59312 10.1139 8.47387 10.21 8.36246 10.3148C7.68418 10.9528 7.46632 11.9549 7.03061 13.9592L5.83181 19.4737C5.63814 20.3646 4.84972 21 3.93802 21ZM3.93802 21C2.86768 21 2 20.1323 2 19.062V7.76613C2 5.53633 2 4.42144 2.68424 3.72186C2.69664 3.70918 2.70918 3.69664 2.72186 3.68424C3.42144 3 4.53633 3 6.76613 3C7.37053 3 7.67273 3 7.94502 3.11102C7.95015 3.11311 7.95527 3.11523 7.96038 3.11738C8.23142 3.23142 8.4451 3.4451 8.87248 3.87248L9.62132 4.62132C10.0549 5.05487 10.2716 5.27164 10.5473 5.38582C10.823 5.5 11.1295 5.5 11.7426 5.5H16.5C17.5245 5.5 18.0367 5.5 18.4454 5.65383C19.0922 5.89728 19.6027 6.40776 19.8462 7.0546C20 7.46331 20 7.97554 20 9" />
						</svg>
					</span>
				{:else if icons}
					<span class="icon" aria-hidden="true">
						<svg viewBox="0 0 24 24">
							<path d="M8 7L16 7M8 11L12 11" />
							<path d="M13 21.5V21C13 18.1716 13 16.7574 13.8787 15.8787C14.7574 15 16.1716 15 19 15H19.5M20 13.3431V10C20 6.22876 20 4.34315 18.8284 3.17157C17.6569 2 15.7712 2 12 2C8.22877 2 6.34315 2 5.17157 3.17157C4 4.34314 4 6.22876 4 10L4 14.5442C4 17.7892 4 19.4117 4.88607 20.5107C5.06508 20.7327 5.26731 20.9349 5.48933 21.1139C6.58831 22 8.21082 22 11.4558 22C12.1614 22 12.5141 22 12.8372 21.886C12.9044 21.8623 12.9702 21.835 13.0345 21.8043C13.3436 21.6564 13.593 21.407 14.0919 20.9081L18.8284 16.1716C19.4065 15.5935 19.6955 15.3045 19.8478 14.9369C20 14.5694 20 14.1606 20 13.3431Z" />
						</svg>
					</span>
				{/if}
				<span class="name">{node.label}</span>
			</TreeItemLabel>
			{#if node.children}
				<TreeGroup class="kit-tree-group">{@render rows(node.children)}</TreeGroup>
			{/if}
		</TreeItem>
	{/each}
{/snippet}

<Tree
	aria-label={label}
	{items}
	mode={checkable ? 'none' : 'single'}
	bind:value={() => (checkable ? undefined : value) as never, (next) => (value = next as string | null)}
	bind:expanded
	{checkable}
	bind:checked
	onAction={act}
	class="kit-tree"
>
	{@render rows(items)}
</Tree>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.space {
		flex: none;
		width: 1rem;
	}

	.icon {
		display: grid;
		flex: none;
		width: 1.125rem;
		height: 1.125rem;
		color: var(--kit-ink-muted);
	}

	.folder > svg {
		grid-area: 1 / 1;
		transition:
			opacity var(--kit-fast) var(--kit-ease),
			scale var(--kit-settle) var(--kit-spring);
	}

	.open {
		opacity: 0;
		scale: 0.8;
	}

	.name {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	:global {
		.kit-tree {
			display: grid;
			align-content: start;
			width: 100%;
			min-width: 0;
			margin: 0;
			padding: 0;
			color: var(--kit-ink);
			font-size: 0.9375rem;
			list-style: none;
		}

		.kit-tree-item {
			min-width: 0;
			margin: 0;
			padding: 0;
			outline: none;
			list-style: none;
		}

		.kit-tree-row {
			box-sizing: border-box;
			display: flex;
			align-items: center;
			gap: 0.5rem;
			width: 100%;
			min-height: var(--kit-row);
			padding: 0 0.5rem;
			border-radius: var(--kit-radius-small);
			cursor: pointer;
			-webkit-user-select: none;
			user-select: none;
			-webkit-tap-highlight-color: transparent;
			transition: background-color var(--kit-press) ease;
		}

		.kit-tree-row[data-selected] {
			background: var(--kit-accent-fill);
			color: var(--kit-accent-ink);
			font-weight: 500;
		}

		.kit-tree-row[data-selected] .icon {
			color: inherit;
		}

		.kit-tree-row[data-disabled] {
			opacity: 0.5;
			cursor: not-allowed;
		}

		.kit-tree-item:focus-visible > .kit-tree-row {
			outline: var(--kit-ring);
			outline-offset: -2px;
		}

		.kit-tree-arrow {
			display: grid;
			flex: none;
			width: 1rem;
			height: 1rem;
			color: var(--kit-ink-muted);
			rotate: 0deg;
			transition: rotate var(--kit-settle) var(--kit-spring);
		}

		[dir='rtl'] .kit-tree-arrow {
			rotate: 180deg;
		}

		.kit-tree-arrow[data-expanded] {
			rotate: 90deg;
		}

		.kit-tree-row[data-expanded] .open {
			opacity: 1;
			scale: 1;
		}

		.kit-tree-row[data-expanded] .shut {
			opacity: 0;
			scale: 0.8;
		}

		/* The line runs down from the middle of the arrow above. */
		.kit-tree-group {
			position: relative;
			height: var(--tree-group-height);
			margin: 0;
			padding: 0 0 0 1.25rem;
			overflow: clip;
			list-style: none;
			transition:
				height var(--kit-base) var(--kit-ease),
				opacity var(--kit-base) var(--kit-ease);
		}

		[dir='rtl'] .kit-tree-group {
			padding: 0 1.25rem 0 0;
		}

		.kit-tree-group::before {
			position: absolute;
			inset-block: 0.125rem;
			inset-inline-start: 1rem;
			width: 1px;
			background: var(--kit-line);
			content: '';
		}

		.kit-tree-group:is([data-starting-style], [data-ending-style]) {
			height: 0;
			opacity: 0;
		}

		.kit-tree-check {
			box-sizing: border-box;
			display: grid;
			flex: none;
			place-items: center;
			width: 1.125rem;
			height: 1.125rem;
			border: 1px solid var(--kit-control);
			border-radius: var(--kit-radius-mark);
			background: var(--kit-surface);
			color: var(--kit-on-accent);
			transition:
				background-color var(--kit-press) ease,
				border-color var(--kit-press) ease,
				scale var(--kit-settle) var(--kit-spring);
		}

		.kit-tree-check:is([data-checked], [data-indeterminate]) {
			border-color: var(--kit-accent-edge);
			background: var(--kit-accent);
		}

		.kit-tree-check:active {
			scale: 0.82;
		}

		.kit-tree-check > svg {
			grid-area: 1 / 1;
			width: 0.75rem;
			height: 0.75rem;
			stroke-width: 2;
			opacity: 0;
			scale: 0.6;
			transition:
				opacity var(--kit-press) var(--kit-ease),
				scale var(--kit-settle) var(--kit-spring);
		}

		.kit-tree-check[data-checked]:not([data-indeterminate]) > .all,
		.kit-tree-check[data-indeterminate] > .some {
			opacity: 1;
			scale: 1;
		}

		@media (hover: hover) and (pointer: fine) {
			.kit-tree-row:hover:not([data-selected], [data-disabled]) {
				background: var(--kit-fill);
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.kit-tree-group {
				transition: opacity var(--kit-fast) var(--kit-ease);
			}

			.kit-tree :is(.kit-tree-arrow, .icon > svg, .kit-tree-check, .kit-tree-check > svg) {
				transition: none;
			}
		}
	}
</style>
