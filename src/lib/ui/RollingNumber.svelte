<script lang="ts">
	import { flip } from 'svelte/animate';
	import { fade } from 'svelte/transition';

	type Props = {
		text: string;
		/** False shows the new number at once. */
		rolling: boolean;
	};

	let { text, rolling }: Props = $props();

	type Cell = { place: number; char: string; row?: number };
	let shown: Cell[] = [];

	/** Each digit is a wheel. It turns the short way round, so 9 to 0 is one row and not nine. */
	const cells = $derived.by(() => {
		const before = new Map(shown.map((cell) => [cell.place, cell.row]));
		shown = [...text].map((char, i, all) => {
			const place = all.length - i;
			if (!/[0-9]/.test(char)) return { place, char };
			const from = before.get(place) ?? Number(char);
			const ahead = (((Number(char) - from) % 10) + 10) % 10;
			return { place, char, row: from + (ahead > 5 ? ahead - 10 : ahead) };
		});
		return shown;
	});

	/** The rows near the one showing: enough to stay filled while it turns fast. */
	const around = (row: number) => Array.from({ length: 19 }, (_, i) => row + i - 9);
</script>

<!-- For the eyes only: put the number where screen readers find it too. -->
<span class={['digits', { rolling }]} aria-hidden="true">
	{#each cells as cell (cell.place)}
		<span
			class="cell"
			animate:flip={{ duration: rolling ? 240 : 0 }}
			out:fade={{ duration: rolling ? 120 : 0 }}
		>
			{cell.char}{#if cell.row !== undefined}
				<span class="wheel" style:--row={cell.row}>
					{#each around(cell.row) as row (row)}
						<span style:--at={row}>{((row % 10) + 10) % 10}</span>
					{/each}
				</span>
			{/if}</span
		>
	{/each}
</span>

<style>
	.digits {
		display: inline-flex;
		font-variant-numeric: tabular-nums;
		line-height: 1.25rem;
		white-space: pre;
	}

	.cell {
		position: relative;
		height: 1.25rem;
	}

	/* The plain character only holds the width. The wheel is what shows. */
	.cell:has(.wheel) {
		overflow: hidden;
		color: transparent;
		mask-image: linear-gradient(transparent, #000 15%, #000 85%, transparent);
	}

	.rolling .cell {
		transition:
			translate var(--kit-settle) var(--kit-spring),
			opacity var(--kit-fast) var(--kit-ease);

		@starting-style {
			translate: 0 0.625rem;
			opacity: 0;
		}
	}

	.wheel {
		position: absolute;
		inset: 0;
		color: var(--digits, var(--kit-ink));
		translate: 0 calc(var(--row) * -1.25rem);
	}

	.rolling .wheel {
		transition: translate calc(var(--kit-settle) * 1.25) var(--kit-spring);
	}

	.wheel span {
		position: absolute;
		top: calc(var(--at) * 1.25rem);
		left: 0;
	}

	@media (prefers-reduced-motion: reduce) {
		.rolling :is(.cell, .wheel) {
			transition: none;
		}
	}
</style>
