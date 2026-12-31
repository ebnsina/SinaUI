<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type Column<Row> = {
		/** The field it shows and sorts by. */
		key: string;
		label: string;
		/** What to sort, search and show, when it isn't simply the field. */
		value?: (row: Row) => string | number | Date | null | undefined;
		/** Your own content for the cell. */
		cell?: Snippet<[Row]>;
		/** Lines numbers up on the right, and sorts the largest first. */
		number?: boolean;
		/** On by default. */
		sortable?: boolean;
		/** Any CSS width. */
		width?: string;
	};

	export type Sort = { key: string; direction: 'asc' | 'desc' };
</script>

<script lang="ts" generics="Row extends object">
	import {
		columnFilteringFeature,
		createFilteredRowModel,
		createPaginatedRowModel,
		createSortedRowModel,
		createTable,
		globalFilteringFeature,
		rowPaginationFeature,
		rowSelectionFeature,
		rowSortingFeature,
		tableFeatures
	} from '@tanstack/svelte-table';
	import { createVirtualizer } from '@tanstack/svelte-virtual';
	import { tick, untrack } from 'svelte';
	import { flip } from 'svelte/animate';
	import { prefersReducedMotion } from 'svelte/motion';
	import { get } from 'svelte/store';
	import Button from './Button.svelte';
	import Checkbox from './Checkbox.svelte';
	import MorphSelect from './MorphSelect.svelte';
	import Pagination from './Pagination.svelte';
	import { reachable } from './reachable';
	import RollingNumber from './RollingNumber.svelte';
	import { words } from './words';

	type Props = {
		/** Names the table for screen readers. */
		label: string;
		columns: Column<Row>[];
		rows: Row[];
		/** The field that tells rows apart. */
		rowKey: keyof Row & string;
		sort?: Sort;
		/** Shows only the rows that contain this. */
		search?: string;
		/** Adds a checkbox to every row. */
		selectable?: boolean;
		/** The rowKey of every chosen row. */
		selected?: string[];
		/** Splits the rows into pages of this many. */
		pageSize?: number;
		/** Lets people choose how many rows a page has, like [20, 50, 100]. Bind `pageSize` to keep the choice. */
		pageSizes?: number[];
		page?: number;
		/** How many rows your server has. Sorting, searching and paging are then up to the server. */
		total?: number;
		/** The tallest it gets before its rows scroll. Only the rows in view are drawn. */
		height?: string;
		loading?: boolean;
		/** Opens a row, when it is clicked or its first cell is pressed. */
		onopen?: (row: Row) => void;
		/** Shown when there are no rows. */
		empty?: string | Snippet;
		/** The line under the rows. */
		summary?: (total: number, selected: number) => string;
		selectLabel?: (name: string) => string;
		selectAllLabel?: string;
		clearLabel?: string;
	};

	let {
		label,
		columns,
		rows,
		rowKey,
		sort = $bindable(),
		search = '',
		selectable = false,
		selected = $bindable([]),
		pageSize = $bindable(),
		pageSizes,
		page = $bindable(1),
		total,
		height,
		loading = false,
		onopen,
		empty = words.nothing,
		summary = words.rows,
		selectLabel = words.select,
		selectAllLabel = words.selectAll,
		clearLabel = words.clear
	}: Props = $props();

	const uid = $props.id();
	const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
	/** "Sūfī" is found by typing "sufi". */
	const plain = (text: unknown) =>
		String(text ?? '')
			.normalize('NFD')
			.replace(/\p{M}/gu, '')
			.toLowerCase();

	const features = tableFeatures({
		rowSortingFeature,
		columnFilteringFeature,
		globalFilteringFeature,
		rowPaginationFeature,
		rowSelectionFeature,
		sortedRowModel: createSortedRowModel(),
		filteredRowModel: createFilteredRowModel(),
		paginatedRowModel: createPaginatedRowModel()
	});

	/** Made once for each list of columns: a new list on every read would sort all rows again. */
	const definitions = $derived(
		columns.map(({ key, value, sortable = true, number = false }) => ({
			id: key,
			// Empty values stay last in both directions, which only works with undefined.
			accessorFn: (row: Row) => (value ? value(row) : row[key as keyof Row]) ?? undefined,
			enableSorting: sortable,
			sortDescFirst: number,
			sortUndefined: 'last' as const,
			sortFn: (a: { getValue: (id: string) => unknown }, b: typeof a, id: string) => {
				const [x, y] = [a.getValue(id), b.getValue(id)];
				return typeof x === 'string' ? collator.compare(x, String(y)) : Number(x) - Number(y);
			}
		}))
	);

	/** The table only notices a new list, so a row added to the same one gives it a new one. */
	const data = $derived([...rows]);

	const table = createTable<typeof features, Row>({
		features,
		get data() {
			return data;
		},
		get columns() {
			return definitions;
		},
		getRowId: (row) => String(row[rowKey]),
		// New data must not throw people back to the first page. A new search or sort does, below.
		autoResetPageIndex: false,
		enableMultiSort: false,
		enableSortingRemoval: false,
		getColumnCanGlobalFilter: () => true,
		globalFilterFn: (row, id, text) => plain(row.getValue(id)).includes(plain(text)),
		isRowRangeSelectionEvent: (event) => (event as { shiftKey: boolean }).shiftKey,
		get manualSorting() {
			return total !== undefined;
		},
		get manualFiltering() {
			return total !== undefined;
		},
		get manualPagination() {
			return total !== undefined || !pageSize;
		},
		get rowCount() {
			return total;
		},
		state: {
			get sorting() {
				return sort ? [{ id: sort.key, desc: sort.direction === 'desc' }] : [];
			},
			get globalFilter() {
				return search.trim();
			},
			get pagination() {
				return { pageIndex: page - 1, pageSize: pageSize ?? Math.max(1, rows.length) };
			},
			get rowSelection() {
				return Object.fromEntries(selected.map((id) => [id, true as const]));
			}
		},
		onSortingChange: (next) => {
			const [first] = typeof next === 'function' ? next(table.atoms.sorting.get()) : next;
			sort = first && { key: first.id, direction: first.desc ? 'desc' : 'asc' };
			page = 1;
		},
		onPaginationChange: (next) => {
			page = (typeof next === 'function' ? next(table.atoms.pagination.get()) : next).pageIndex + 1;
		},
		onRowSelectionChange: (next) => {
			selected = Object.keys(typeof next === 'function' ? next(table.atoms.rowSelection.get()) : next);
		}
	});

	const count = $derived(total ?? table.getFilteredRowModel().rows.length);
	const pages = $derived(pageSize ? Math.max(1, Math.ceil(count / pageSize)) : 1);
	const shown = $derived(table.getRowModel().rows);
	const line = $derived(summary(count, selected.length));

	/** Stays on the page that has the row people were at the top of. */
	function resize(next: string | null) {
		const first = (page - 1) * (pageSize ?? 0);
		pageSize = Number(next);
		page = Math.floor(first / pageSize) + 1;
	}

	let searched = untrack(() => search);
	$effect.pre(() => {
		if (search === searched) return;
		searched = search;
		page = 1;
	});

	// Deleting the last rows of the last page would leave an empty page behind.
	$effect(() => {
		if (!loading && page > pages) page = pages;
	});

	let scroller = $state<HTMLElement>();
	const options = $derived({
		count: height ? shown.length : 0,
		getScrollElement: () => scroller ?? null,
		getItemKey: (index: number) => shown[index]?.id ?? index
	});
	const virtualizer = createVirtualizer<HTMLElement, HTMLTableRowElement>({
		count: 0,
		getScrollElement: () => null,
		estimateSize: () => 45,
		overscan: 8,
		// What the server draws, before there is a screen to measure.
		initialRect: { width: 0, height: 480 }
	});
	$effect.pre(() => get(virtualizer).setOptions(options));

	/** The rows to draw, and the room the others take above and below. */
	const view = $derived.by(() => {
		if (!height) return { rows: shown.map((row, index) => ({ row, index })), above: 0, below: 0 };
		const items = $virtualizer.getVirtualItems().filter(({ index }) => index < shown.length);
		return {
			rows: items.map(({ index }) => ({ row: shown[index], index })),
			above: items[0]?.start ?? 0,
			below: $virtualizer.getTotalSize() - (items.at(-1)?.end ?? 0)
		};
	});

	/** Rows travel only after a click on a heading. From the keyboard, or while you type, they are just there. */
	let glides = $state(false);
	const spring = (t: number) => 1 - Math.exp(-7 * t) * Math.cos(4.2 * t);

	async function sortBy(key: string, event: MouseEvent) {
		glides = event.detail > 0 && !height && !prefersReducedMotion.current;
		table.getColumn(key)?.toggleSorting();
		await tick();
		glides = false;
	}

	/** Anywhere in the row counts, except on its own controls and at the end of selecting text. */
	function openFrom(event: MouseEvent, row: Row) {
		if ((event.target as HTMLElement).closest('a, button, input, label, .pick')) return;
		if (getSelection()?.toString()) return;
		onopen?.(row);
	}

	/** The click that changes a checkbox tells whether Shift was down. */
	let shiftKey = false;

	/** Up and down go through the checkboxes, like through a list. */
	function step(event: KeyboardEvent) {
		const way = { ArrowDown: 'nextElementSibling', ArrowUp: 'previousElementSibling' } as const;
		if (!(event.key in way)) return;
		const row = (event.target as HTMLElement).closest('tr')!;
		const next = row[way[event.key as keyof typeof way]]?.querySelector<HTMLElement>('.kit-checkbox');
		if (!next) return;
		event.preventDefault();
		next.focus();
	}

	const span = $derived(columns.length + (selectable ? 1 : 0));
	const sorted = $derived(columns.find(({ key }) => key === sort?.key));
</script>

<div class="kit-table" aria-busy={loading}>
	<div class="frame">
		<!-- Scrollable, so it has to be reachable from the keyboard. -->
		<div
			class="scroller kit-fade"
			role="region"
			aria-labelledby="{uid}-label"
			style:max-height={height}
			bind:this={scroller}
			{@attach reachable}
		>
			<table class={{ fixed: height }} aria-rowcount={height ? shown.length + 1 : undefined}>
				<caption id="{uid}-label" class="spoken">{label}</caption>
				<colgroup>
					{#if selectable}<col class="pick" />{/if}
					{#each columns as { key, width } (key)}<col style:width />{/each}
				</colgroup>
				<thead>
					<tr aria-rowindex={height ? 1 : undefined}>
						{#if selectable}
							<th class="pick" scope="col">
								<Checkbox
									label={selectAllLabel}
									hideLabel
									disabled={!shown.length}
									bind:checked={
										() =>
											table.getIsAllRowsSelected() || (table.getIsSomeRowsSelected() && 'indeterminate'),
										(checked) => table.toggleAllRowsSelected(checked === true)
									}
								/>
							</th>
						{/if}
						{#each columns as { key, label, number, sortable = true } (key)}
							<th
								scope="col"
								class={{ number, sorted: sort?.key === key }}
								aria-sort={sort?.key !== key ? undefined : sort.direction === 'asc' ? 'ascending' : 'descending'}
							>
								{#if sortable}
									<button type="button" onclick={(event) => sortBy(key, event)}>
										{label}
										<!-- Hugeicons arrow-down-02 -->
										<svg
											class={{ up: sort?.key === key && sort.direction === 'asc' }}
											viewBox="0 0 24 24"
											width="1rem"
											height="1rem"
											aria-hidden="true"
										>
											<path d="M12 18.502V5.00195" />
											<path d="M18 13.002C18 13.002 13.5811 19.0019 12 19.002C10.4188 19.002 6 13.002 6 13.002" />
										</svg>
									</button>
								{:else}
									<span class="heading">{label}</span>
								{/if}
							</th>
						{/each}
					</tr>
				</thead>
				<tbody class={{ waiting: loading && shown.length }}>
					{#if view.above}<tr class="room" aria-hidden="true" style:height="{view.above}px"></tr>{/if}
					{#each view.rows as { row, index } (row.id)}
						<!-- The mouse gets the whole row. The button in its first cell is the control. -->
						<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
						<tr
							class={{ chosen: selectable && row.getIsSelected(), opens: onopen }}
							onclick={onopen && ((event) => openFrom(event, row.original))}
							data-index={index}
							aria-rowindex={height ? index + 2 : undefined}
							animate:flip={{ duration: glides ? 480 : 0, easing: spring }}
							{@attach (node) => {
								if (height) get(virtualizer).measureElement(node);
							}}
						>
							{#if selectable}
								<!-- Listens for the checkbox inside, which is the control. -->
								<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
								<td class="pick" onpointerdowncapture={(event) => (shiftKey = event.shiftKey)} onkeydown={step}>
									<Checkbox
										label={selectLabel(String(row.getValue(columns[0].key) ?? row.id))}
										hideLabel
										bind:checked={
											() => row.getIsSelected(),
											(checked) => {
												row.getToggleSelectedHandler()({ target: { checked: checked === true }, shiftKey });
												shiftKey = false;
											}
										}
									/>
								</td>
							{/if}
							{#each columns as { key, cell, number }, i (key)}
								{#snippet content()}{#if cell}{@render cell(row.original)}{:else}{row.getValue(key) ?? ''}{/if}{/snippet}
								<svelte:element
									this={i ? 'td' : 'th'}
									scope={i ? undefined : 'row'}
									class={['cell', { number, sorted: sort?.key === key }]}
								>
									{#if onopen && !i}
										<button type="button" class="open" onclick={() => onopen(row.original)}>{@render content()}</button>
									{:else}
										{@render content()}
									{/if}
								</svelte:element>
							{/each}
						</tr>
					{:else}
						{#if loading}
							{#each { length: Math.min(pageSize ?? 5, 10) }, i (i)}
								<tr aria-hidden="true" style:--turn={i}>
									{#if selectable}<td class="pick"></td>{/if}
									{#each columns as { key, number } (key)}
										<td class={['cell', { number }]}><span class="bone"></span></td>
									{/each}
								</tr>
							{/each}
						{:else}
							<tr>
								<td class="empty" colspan={span}>
									<div>{#if typeof empty === 'string'}{empty}{:else}{@render empty()}{/if}</div>
								</td>
							</tr>
						{/if}
					{/each}
					{#if view.below > 0}<tr class="room" aria-hidden="true" style:height="{view.below}px"></tr>{/if}
				</tbody>
			</table>
		</div>
	</div>
	<div class="foot">
		<div class="line">
			<span aria-hidden="true">
				{#each line.split(/([\d,.]*\d)/) as part, i (i)}
					{#if i % 2}<RollingNumber text={part} rolling={selected.length > 0} />{:else}{part}{/if}
				{/each}
			</span>
			{#if selected.length}
				<Button variant="ghost" size="small" onclick={() => (selected = [])}>{clearLabel}</Button>
			{/if}
		</div>
		{#if pageSizes && count > Math.min(...pageSizes)}
			<div class="size">
				<MorphSelect
					compact
					label={words.perPage}
					options={pageSizes.map((size) => ({ value: String(size), label: words.number(size) }))}
					bind:value={() => String(pageSize), resize}
				/>
			</div>
		{/if}
		{#if pages > 1}
			<div class="pages"><Pagination count={pages} bind:page label={words.pagesOf(label)} /></div>
		{/if}
	</div>
	<span class="spoken" role="status">
		{loading ? '' : line}{sorted ? `, ${sorted.label} ${sort?.direction === 'asc' ? 'ascending' : 'descending'}` : ''}
	</span>
</div>

<style>
	.kit-table {
		position: relative;
		container-type: inline-size;
		width: 100%;
		min-width: 0;
		font-size: 0.875rem;
		line-height: 1.25rem;
	}

	.frame {
		border: 1px solid var(--kit-line);
		border-radius: var(--kit-radius-layer);
		background: var(--kit-surface);
	}

	.frame:has(> :focus-visible) {
		outline: var(--kit-ring);
		outline-offset: 2px;
	}

	.scroller {
		border-radius: max(0px, var(--kit-radius-layer) - 1px);
		outline: none;
		overscroll-behavior-x: contain;
	}

	/* The headings stay on top, so that side never fades. */
	.scroller {
		animation-name: none, kit-fade-bottom, kit-fade-start, kit-fade-end;
	}

	table {
		width: 100%;
		margin: 0;
		border-collapse: separate;
		border-spacing: 0;
		text-align: start;
	}

	/* Rows come and go while it scrolls, and columns must not change width with them. */
	.fixed {
		min-width: 36rem;
		table-layout: fixed;
	}

	th,
	td {
		padding: 0;
		border: 0;
		font-weight: inherit;
		text-align: start;
	}

	tr {
		--row: var(--kit-surface);

		background: var(--row);
	}

	thead th {
		position: sticky;
		top: 0;
		z-index: 2;
		height: var(--kit-height);
		background: var(--row);
		box-shadow: inset 0 -1px var(--kit-line);
		color: var(--kit-ink-muted);
		font-size: 0.8125rem;
		font-weight: 500;
		white-space: nowrap;
	}

	button,
	.heading {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		box-sizing: border-box;
		width: 100%;
		height: 100%;
		min-height: var(--kit-height);
		padding: 0 calc(var(--kit-pad) + 0.25rem);
	}

	button {
		margin: 0;
		border: 0;
		border-radius: var(--kit-radius-mark);
		background: none;
		color: inherit;
		font: inherit;
		text-align: inherit;
		touch-action: manipulation;
		-webkit-tap-highlight-color: transparent;
		cursor: pointer;
	}

	/* The table's edge would cut a ring outside it. */
	button:focus-visible {
		outline: var(--kit-ring);
		outline-offset: -3px;
	}

	svg {
		flex: none;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
		opacity: 0;
		transition:
			rotate var(--kit-settle) var(--kit-spring),
			opacity var(--kit-fast) var(--kit-ease);
	}

	.up {
		rotate: -180deg;
	}

	button:focus-visible svg {
		opacity: 0.6;
	}

	/* Without a pointer to hover with, the arrows say what can be sorted. */
	@media (hover: none) {
		svg {
			opacity: 0.4;
		}
	}

	@media (hover: hover) and (pointer: fine) {
		button:hover {
			color: var(--kit-ink);
		}

		button:hover svg {
			opacity: 0.6;
		}

		tbody tr:hover:not(.chosen) {
			--row: color-mix(in srgb, var(--kit-fill) 45%, var(--kit-surface));
		}
	}

	.sorted {
		background: color-mix(in srgb, var(--kit-accent-fill) 50%, var(--row));
	}

	thead .sorted,
	thead .sorted button:hover {
		color: var(--kit-accent-ink);
	}

	thead .sorted svg {
		opacity: 1;
	}

	tbody .chosen {
		/* Lighter than a badge, which has to stand out on it. */
		--row: color-mix(in srgb, var(--kit-accent-fill) 60%, var(--kit-surface));
	}

	.cell,
	tbody .pick {
		height: 2.75rem;
		box-shadow: inset 0 1px var(--kit-line);
	}

	/* The header draws its own line. */
	tbody tr:first-child > * {
		box-shadow: none;
	}

	.cell {
		box-sizing: border-box;
		padding: var(--kit-gap) calc(var(--kit-pad) + 0.25rem);
		overflow-wrap: break-word;
	}

	th.cell {
		font-weight: 500;
	}

	.opens {
		cursor: pointer;
	}

	.open {
		display: block;
		min-height: 0;
		padding: 0;
	}

	/* The finger gets the whole cell. */
	.cell:has(> .open) {
		position: relative;
	}

	.open::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	.open:focus-visible {
		outline: none;
	}

	.open:focus-visible::after {
		outline: var(--kit-ring);
		outline-offset: -3px;
	}

	.number {
		font-variant-numeric: tabular-nums;
		text-align: end;
	}

	.number button {
		flex-direction: row-reverse;
	}

	.number .heading {
		justify-content: end;
	}

	.pick {
		width: 3.25rem;
	}

	/* The whole cell is the target. */
	.pick > :global(label) {
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		width: 3.25rem;
		height: 100%;
		min-height: var(--kit-height);
		padding: 0;
		user-select: none;
	}

	/* On a narrow screen the rest slides under the first column, so you always see whose row it is. */
	@container (max-width: 40rem) {
		.scroller {
			animation-name: none, kit-fade-bottom, none, kit-fade-end;
		}

		tr > :is(th[scope='row'], .pick + th, th:first-child:not(.pick)) {
			position: sticky;
			inset-inline-start: 0;
			z-index: 1;
			min-width: min(9rem, 45cqi);
			max-width: 45cqi;
			background: var(--row);
		}

		thead tr > :is(.pick + th, th:first-child:not(.pick)) {
			z-index: 3;
		}

		tr > .sorted:is(th[scope='row'], .pick + th, th:first-child:not(.pick)) {
			background: color-mix(in srgb, var(--kit-accent-fill) 50%, var(--row));
		}

		.cell:not(th) {
			white-space: nowrap;
		}
	}

	tbody {
		transition: opacity var(--kit-base) var(--kit-ease);
	}

	.waiting {
		opacity: 0.5;
	}

	.bone {
		display: inline-block;
		width: 70%;
		height: 0.75rem;
		border-radius: var(--kit-radius-mark);
		background: var(--kit-fill);
		vertical-align: middle;
		animation: breathe 1.6s ease-in-out calc(var(--turn) * 120ms) infinite;
	}

	.number .bone {
		width: 2.5rem;
	}

	@keyframes breathe {
		50% {
			opacity: 0.45;
		}
	}

	.empty {
		padding: 0;
		color: var(--kit-ink-muted);
		text-align: center;
	}

	/* As wide as the frame, not the columns, so on a phone the message is all in view. */
	.empty div {
		position: sticky;
		inset-inline-start: 0;
		box-sizing: border-box;
		width: calc(100cqi - 2px);
		padding: 2.5rem 1rem;
	}

	.foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.25rem 1rem;
		min-height: var(--kit-height);
		padding-top: 0.5rem;
	}

	.line {
		--digits: var(--kit-ink-muted);

		display: flex;
		align-items: center;
		gap: 0.25rem;
		min-height: var(--kit-height);
		padding-inline-start: calc(var(--kit-pad) + 0.25rem);
		color: var(--kit-ink-muted);
		font-variant-numeric: tabular-nums;
	}

	/* Beside the count, so it stays put when the pages come and go. */
	.size {
		margin-inline-end: auto;
	}

	.pages {
		flex: 1 1 20rem;
		display: flex;
		min-width: 0;
	}

	.pages :global(.kit-pages) {
		margin-inline-end: 0;
	}

	.spoken {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (prefers-reduced-motion: reduce) {
		svg {
			transition: opacity var(--kit-fast) var(--kit-ease);
		}

		.bone {
			animation: none;
		}
	}
</style>
