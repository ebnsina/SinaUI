<script lang="ts">
	import type { Component } from 'svelte';
	import Avatar from '#lib/demos/avatar.svelte';
	import AvatarGroup from '#lib/demos/avatar-group.svelte';
	import ChipGroup from '#lib/demos/chip-group.svelte';
	import DatePicker from '#lib/demos/date-picker.svelte';
	import FileDrop from '#lib/demos/file-drop.svelte';
	import HoldButton from '#lib/demos/hold-button.svelte';
	import MultiSelect from '#lib/demos/multi-select.svelte';
	import Progress from '#lib/demos/progress.svelte';
	import RadioCards from '#lib/demos/radio-group-cards.svelte';
	import Slider from '#lib/demos/slider.svelte';
	import SplitButton from '#lib/demos/split-button.svelte';
	import Stepper from '#lib/demos/stepper.svelte';
	import Switch from '#lib/demos/switch.svelte';

	/** Real components, each one a docs example. Phones get the first of each column. */
	const columns: Component[][] = [
		[MultiSelect, Avatar, RadioCards, AvatarGroup, HoldButton],
		[Stepper, ChipGroup, Progress, SplitButton],
		[FileDrop, Slider, DatePicker, Switch]
	];
</script>

<div class="wall">
	{#each columns as cards, i (i)}
		<div class="column">
			{#each cards as Card, j (j)}<div class="card"><Card /></div>{/each}
		</div>
	{/each}
</div>

<style>
	.wall {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr) minmax(0, 1.1fr);
		gap: 1rem;
		width: 100%;
		text-align: start;
	}

	.column {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		min-width: 0;
	}

	.card {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		align-content: center;
		gap: 0.75rem 1.25rem;
		min-width: 0;
		padding: 1.25rem;
		border: 1px solid var(--kit-line);
		border-radius: var(--kit-radius-panel);
		background: var(--kit-surface);
	}

	/* The columns end on one line: the last card takes the difference. */
	.card:last-child {
		flex: 1;
	}

	@media (max-width: 64rem) {
		.wall {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.column:nth-child(2) {
			order: -1;
			grid-column: 1 / -1;
		}

		.column:nth-child(2) .card:nth-child(n + 3) {
			display: none;
		}
	}

	@media (max-width: 40rem) {
		.wall {
			grid-template-columns: minmax(0, 1fr);
		}

		.card:not(:first-child) {
			display: none;
		}
	}
</style>
