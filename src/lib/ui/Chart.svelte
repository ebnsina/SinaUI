<script lang="ts" module>
	export type Series = {
		/** The number to read from each row. */
		key: string;
		label: string;
		/** Any CSS color. Without one it takes the next of --kit-series-1 to 3. */
		color?: string;
	};
</script>

<script lang="ts">
	import { areaY, barY, defineChart, group, lineY, stack, type ChartMark } from '@tanstack/charts';
	import { crosshair } from '@tanstack/charts/crosshair';
	import { scaleBand } from '@tanstack/charts/scales/band';
	import { scaleLinear } from '@tanstack/charts/scales/linear';
	import { scalePoint } from '@tanstack/charts/scales/point';
	import { Chart } from '@tanstack/charts/svelte';
	import { tooltip } from '@tanstack/charts/tooltip';
	import { reachable } from './reachable';
	import { words } from './words';

	type Point = { id: string; at: string; series: string; value: number };
	type Props = {
		/** Says what the chart shows, like "Books copied each month". */
		label: string;
		/** One row for each place along the bottom, in order. */
		data: Record<string, string | number>[];
		/** The row's own name, written along the bottom. */
		x: string;
		/** Three at most without colors of your own. With more, two charts read better. */
		series: Series[];
		kind?: 'line' | 'area' | 'bar';
		/** Piles areas or bars up, to show the whole and its parts. */
		stacked?: boolean;
		height?: number;
		/** Writes a number, like (n) => `${n} km`. */
		format?: (value: number) => string;
		tableLabel?: string;
		chartLabel?: string;
	};

	let {
		label,
		data,
		x,
		series,
		kind = 'line',
		stacked = false,
		height = 260,
		format = (value) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(value),
		tableLabel = words.showAsTable,
		chartLabel = words.showAsChart
	}: Props = $props();

	let hidden = $state<string[]>([]);
	let asTable = $state(false);

	/** A color belongs to its series, so hiding one never repaints the others. */
	const colorOf = (one: Series, index: number) => one.color ?? `var(--kit-series-${(index % 3) + 1})`;
	const painted = $derived(series.map((one, index) => ({ ...one, paint: colorOf(one, index), index })));
	const shown = $derived(painted.filter(({ key }) => !hidden.includes(key)));

	/** The last one stays: an empty chart says nothing. */
	function toggle(key: string) {
		if (hidden.includes(key)) hidden = hidden.filter((other) => other !== key);
		else if (shown.length > 1) hidden = [...hidden, key];
	}

	const pointsOf = (list: typeof painted): Point[] =>
		list.flatMap(({ key }) =>
			data.map((row) => ({ id: `${key} ${row[x]}`, at: String(row[x]), series: key, value: Number(row[key]) }))
		);

	const definition = $derived.by(() => {
		const paint = (point: Point) => painted.find(({ key }) => key === point.series)!.paint;
		const places = data.map((row) => String(row[x]));
		const piled = stacked && kind !== 'line';
		const order = shown.map(({ key }) => key);
		const base = { x: 'at', y: 'value', z: 'series', key: 'id' } as const;

		const marks: ChartMark<Point, string, number>[] =
			kind === 'bar'
				? [
						barY(pointsOf(shown), {
							...base,
							fill: paint,
							maxThickness: 24,
							inset: 1,
							radius: { end: 3 },
							// The gap between the parts of a pile is the surface showing through.
							...(piled ? { stroke: 'var(--kit-surface)', strokeWidth: 2 } : {}),
							layout: piled ? stack({ order }) : group({ padding: 0.08 })
						})
					]
				: shown.flatMap((one) => {
						const points = pointsOf([one]);
						const line = lineY(points, {
							...base,
							id: `line-${one.key}`,
							stroke: one.paint,
							strokeWidth: 2,
							// The third is dashed too, so it never depends on its shade alone.
							strokeDasharray: one.index % 3 === 2 ? '5 4' : undefined
						});
						if (kind === 'line' || piled) return kind === 'line' ? [line] : [];
						const area = areaY(points, {
							...base,
							id: `area-${one.key}`,
							y1: 0,
							y2: 'value',
							y: undefined,
							fill: one.paint,
							fillOpacity: 0.1
						});
						return [area, line];
					});
		if (kind === 'area' && piled)
			marks.push(
				areaY(pointsOf(shown), {
					...base,
					fill: paint,
					fillOpacity: 0.85,
					stroke: 'var(--kit-surface)',
					strokeWidth: 2,
					layout: stack({ order })
				})
			);
		marks.push(
			kind === 'bar'
				? crosshair({ x: { band: { fill: 'var(--kit-ink)', fillOpacity: 0.05 } }, y: false })
				: crosshair({ x: { stroke: 'var(--kit-control)', strokeWidth: 1 }, y: false })
		);

		return defineChart({
			marks,
			scales: {
				x: {
					scale: () =>
						kind === 'bar'
							? scaleBand<string>().domain(places).padding(0.25)
							: scalePoint<string>().domain(places).padding(0.1),
					axis: { line: { stroke: 'var(--kit-line)' }, ticks: { size: 0, padding: 10 }, tickLabels: { fontSize: 12 } }
				},
				y: {
					scale: scaleLinear,
					nice: true,
					grid: { stroke: 'var(--kit-line)', strokeOpacity: 1 },
					axis: { line: false, ticks: { size: 0, padding: 8, spacing: 56, format }, tickLabels: { fontSize: 12 } }
				}
			},
			theme: { foreground: 'var(--kit-ink)', muted: 'var(--kit-ink-muted)', grid: 'var(--kit-line)' },
			svgAnimation: { duration: 400, easing: (t) => 1 - (1 - t) ** 4 },
			// A bar is marked by the band behind it.
			focusRing: kind === 'bar' ? false : undefined,
			focus: 'group-x',
			maxFocusDistance: Number.POSITIVE_INFINITY,
			tooltip: {
				use: tooltip,
				className: 'kit-chart-tip',
				content: (points) => ({
					title: points[0]?.datum.at,
					rows: painted.flatMap(({ key, label, paint }) => {
						const point = points.find(({ datum }) => datum.series === key);
						return point ? [{ label, value: format(point.datum.value), color: paint }] : [];
					})
				})
			}
		});
	});
</script>

<div class="kit-chart">
	<div class="top">
		{#if series.length > 1}
			<div class="legend" role="group" aria-label={label}>
				{#each painted as one (one.key)}
					<button
						type="button"
						class="kit-touch"
						aria-pressed={!hidden.includes(one.key)}
						style:--paint={one.paint}
						onclick={() => toggle(one.key)}
					>
						<span class={['key', { dashed: kind !== 'bar' && one.index % 3 === 2 }]}></span>{one.label}
					</button>
				{/each}
			</div>
		{/if}
		<button type="button" class="kit-button ghost small swap" onclick={() => (asTable = !asTable)}>
			{asTable ? chartLabel : tableLabel}
		</button>
	</div>
	{#if asTable}
		<div class="table kit-fade" style:max-height="{height}px" {@attach reachable}>
			<table>
				<caption class="spoken">{label}</caption>
				<thead>
					<tr>
						<td></td>
						{#each shown as one (one.key)}<th scope="col">{one.label}</th>{/each}
					</tr>
				</thead>
				<tbody>
					{#each data as row, i (i)}
						<tr>
							<th scope="row">{row[x]}</th>
							{#each shown as one (one.key)}<td>{format(Number(row[one.key]))}</td>{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{:else}
		<Chart {definition} {height} initialWidth={640} ariaLabel={label} class="kit-chart-plot" />
	{/if}
</div>

<style>
	.kit-chart {
		display: grid;
		gap: 1rem;
		width: 100%;
		min-width: 0;
		color: var(--kit-ink);
		font-size: 0.875rem;
	}

	.top {
		display: flex;
		align-items: center;
		gap: 0.5rem 1rem;
		min-width: 0;
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		min-width: 0;
	}

	.legend > button {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		height: 2rem;
		padding: 0;
		border: 0;
		border-radius: var(--kit-radius-mark);
		background: none;
		color: var(--kit-ink);
		font: inherit;
		cursor: pointer;
		transition: color var(--kit-press) ease;
	}

	.key {
		flex: none;
		width: 0.75rem;
		height: 0.75rem;
		border-radius: min(var(--kit-radius-mark), 3px);
		background: var(--paint);
		transition:
			scale var(--kit-settle) var(--kit-spring),
			opacity var(--kit-press) ease;
	}

	.key.dashed {
		background: repeating-linear-gradient(90deg, var(--paint) 0 5px, transparent 5px 7px) center / 100%
			3px no-repeat;
	}

	/* A series that is off keeps its place, crossed out and hollow. */
	.legend > [aria-pressed='false'] {
		color: var(--kit-ink-muted);
		text-decoration: line-through;
	}

	.legend > [aria-pressed='false'] > .key {
		opacity: 0.35;
		scale: 0.6;
	}

	.legend > button:focus-visible {
		outline: var(--kit-ring);
		outline-offset: 2px;
	}

	.swap {
		flex: none;
		margin-inline: auto -0.75rem;
		color: var(--kit-ink-muted);
	}

	.table {
		min-width: 0;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
	}

	tr + tr,
	tbody > tr {
		border-top: 1px solid var(--kit-line);
	}

	:is(th, td) {
		padding: 0.5rem 0.75rem;
		font-weight: 400;
		text-align: end;
	}

	tr > :first-child {
		padding-inline-start: 0;
		text-align: start;
	}

	tr > :last-child {
		padding-inline-end: 0;
	}

	thead th {
		color: var(--kit-ink-muted);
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
		.kit-chart-plot {
			--ts-chart-tooltip-background: var(--kit-surface);
			--ts-chart-tooltip-color: var(--kit-ink);
			--ts-chart-tooltip-border: 1px solid var(--kit-line);
			--ts-chart-tooltip-border-radius: var(--kit-radius-small);
			--ts-chart-tooltip-shadow: var(--kit-shadow);
			--ts-chart-tooltip-padding: 0.625rem 0.75rem;

			min-width: 0;
			font-variant-numeric: tabular-nums;
		}

		.kit-chart-plot svg {
			font-family: inherit;
		}

		.kit-chart-plot :focus-visible {
			outline: var(--kit-ring);
			outline-offset: 2px;
			border-radius: var(--kit-radius-mark);
		}
	}
</style>
