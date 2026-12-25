<script lang="ts">
	import {
		CheckmarkCircle02Icon,
		CircleIcon,
		PauseCircleIcon,
		PlayCircleIcon
	} from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { MorphSelect } from '#lib';

	let status = $state<string | null>('weaving');
	let size = $state<string | null>('m');
</script>

{#snippet planned()}<HugeiconsIcon icon={CircleIcon} size={18} />{/snippet}
{#snippet weaving()}<HugeiconsIcon icon={PlayCircleIcon} size={18} />{/snippet}
{#snippet paused()}<HugeiconsIcon icon={PauseCircleIcon} size={18} />{/snippet}
{#snippet done()}<HugeiconsIcon icon={CheckmarkCircle02Icon} size={18} />{/snippet}

<div>
	<MorphSelect
		compact
		label="Status"
		options={[
			{ value: 'planned', label: 'Planned', icon: planned },
			{ value: 'weaving', label: 'Weaving', icon: weaving },
			{ value: 'paused', label: 'Paused', icon: paused },
			{ value: 'done', label: 'Done', icon: done }
		]}
		bind:value={status}
	/>
	<MorphSelect
		compact
		label="Size"
		options={[
			{ value: 's', label: 'Small', note: '60 × 90 cm' },
			{ value: 'm', label: 'Medium', note: '120 × 180 cm' },
			{ value: 'l', label: 'Large', note: '200 × 300 cm' }
		]}
		bind:value={size}
	/>
</div>

<style>
	div {
		display: grid;
		gap: 0.75rem;
		width: 100%;
		max-width: 22rem;
	}
</style>
