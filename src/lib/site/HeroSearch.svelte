<script lang="ts">
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Search01Icon } from '@hugeicons/core-free-icons';
	import {
		Combobox,
		ComboboxContent,
		ComboboxEmpty,
		ComboboxGroup,
		ComboboxGroupLabel,
		ComboboxInput,
		ComboboxItem,
		ComboboxLabel,
		ComboboxList
	} from '@ui-sdk/svelte/combobox';
	import { goto } from '$app/navigation';
	import { components } from '../docs/components';
	import { searchGroups } from '../docs/search';
	import { link } from './link';
</script>

<div class="search">
	<Combobox
		value={null}
		autoHighlight
		onValueChange={(path) => {
			if (typeof path === 'string') void goto(link(path));
		}}
	>
		<ComboboxLabel class="site-search-label">Search components and guides</ComboboxLabel>
		<span class="icon" aria-hidden="true"><HugeiconsIcon icon={Search01Icon} size={20} /></span>
		<ComboboxInput placeholder="Search {components.length} components" class="site-search-input" />
		<ComboboxContent class="site-search" sideOffset={8} align="start">
			<ComboboxEmpty class="site-search-empty">Nothing matches that. Try “menu” or “tabs”.</ComboboxEmpty>
			<ComboboxList class="site-search-list kit-fade">
				{#each searchGroups as group (group.label)}
					<ComboboxGroup class="site-search-group">
						<ComboboxGroupLabel class="site-search-heading">{group.label}</ComboboxGroupLabel>
						{#each group.items as item (item.value)}
							<ComboboxItem value={item.value} keywords={item.keywords} class="site-search-item">
								<span class="name">{item.label}</span>
								{#if item.hint}<span class="hint">{item.hint}</span>{/if}
							</ComboboxItem>
						{/each}
					</ComboboxGroup>
				{/each}
			</ComboboxList>
		</ComboboxContent>
	</Combobox>
</div>

<style>
	.search {
		position: relative;
		width: min(36rem, 100%);
		text-align: start;
	}

	.icon {
		position: absolute;
		top: 0;
		left: 1.125rem;
		display: grid;
		place-items: center;
		height: 3.5rem;
		color: var(--kit-ink-muted);
		pointer-events: none;
	}

	.name {
		flex: none;
	}

	.hint {
		overflow: hidden;
		color: var(--kit-ink-muted);
		font-size: 0.875rem;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	:global {
		.site-search-label {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}

		.site-search-input {
			box-sizing: border-box;
			display: block;
			width: 100%;
			height: 3.5rem;
			margin: 0;
			padding: 0 1.125rem 0 3.125rem;
			border: 1px solid var(--kit-line);
			border-radius: min(var(--kit-radius) * 1.4, 28px);
			background: var(--kit-surface);
			box-shadow: 0 6px 20px -10px light-dark(rgb(0 0 0 / 0.18), rgb(0 0 0 / 0.6));
			color: var(--kit-ink);
			font: inherit;
			font-size: 1rem;
			transition: box-shadow var(--kit-fast) ease;
		}

		.site-search-input::placeholder {
			color: var(--kit-ink-muted);
			opacity: 1;
		}

		.site-search-input:focus-visible {
			outline: var(--kit-ring);
			outline-offset: 2px;
			box-shadow: var(--kit-shadow);
		}

		.site-search {
			box-sizing: border-box;
			width: var(--anchor-width);
			min-width: 0;
			/* Short enough to fit under the field on a laptop. When it can't, it opens above. */
			max-height: min(18rem, var(--available-height));
			padding: 0;
			display: flex;
			flex-direction: column;
			overflow: hidden;
			border: 1px solid var(--kit-line);
			border-radius: var(--kit-radius-panel);
			background: var(--kit-surface);
			box-shadow: var(--kit-shadow);
			color: var(--kit-ink);
			transform-origin: var(--transform-origin);
			transition:
				opacity var(--kit-fast) var(--kit-ease),
				translate var(--kit-settle) var(--kit-spring);
		}

		.site-search:is([data-starting-style], [data-ending-style]) {
			opacity: 0;
			translate: 0 -0.5rem;
		}

		.site-search[data-ending-style] {
			transition-duration: var(--kit-press);
			transition-timing-function: var(--kit-ease);
		}

		.site-search-list {
			padding: 0.5rem;
		}

		.site-search-list:not(:has([role='option']:not([hidden]))) {
			padding: 0;
		}

		.site-search-group {
			padding: 0;
		}

		.site-search-heading {
			padding: 0.5rem 0.625rem 0.25rem;
			color: var(--kit-ink-muted);
			font-size: 0.8125rem;
			font-weight: 400;
		}

		.site-search-item {
			display: flex;
			align-items: center;
			justify-content: start;
			gap: 0.75rem;
			min-height: 2.5rem;
			padding: 0 0.625rem;
			border-radius: max(0px, var(--kit-radius-panel) - 9px);
			color: var(--kit-ink);
			font-size: 0.9375rem;
			cursor: pointer;
		}

		.site-search-item[hidden] {
			display: none;
		}

		.site-search-item[data-highlighted] {
			outline: none;
			background: var(--kit-fill);
			color: var(--kit-ink);
		}

		.site-search-empty:not(:empty) {
			padding: 1.25rem;
			color: var(--kit-ink-muted);
			font-size: 0.9375rem;
			text-align: center;
		}

		@media (prefers-reduced-motion: reduce) {
			.site-search:is([data-starting-style], [data-ending-style]) {
				translate: none;
			}
		}
	}
</style>
