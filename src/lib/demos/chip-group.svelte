<script lang="ts">
	import { ChipGroup } from '#lib';

	const rugs = [
		{ name: 'Heriz', tags: ['wool', 'red', 'large'] },
		{ name: 'Kilim', tags: ['wool', 'flat', 'red'] },
		{ name: 'Dhurrie', tags: ['cotton', 'flat'] },
		{ name: 'Qum', tags: ['silk', 'small'] },
		{ name: 'Gabbeh', tags: ['wool', 'large'] },
		{ name: 'Jajim', tags: ['wool', 'striped', 'flat'] }
	];
	const options = ['Wool', 'Cotton', 'Silk', 'Flat', 'Red', 'Striped', 'Small', 'Large'].map(
		(label) => ({ value: label.toLowerCase(), label })
	);

	let tags = $state(['wool']);
	const found = $derived(rugs.filter((rug) => tags.every((tag) => rug.tags.includes(tag))));
</script>

<div>
	<ChipGroup label="Filter rugs" {options} max={5} bind:value={tags} />
	<p role="status">
		<strong>{found.length} {found.length === 1 ? 'rug' : 'rugs'}</strong>
		{found.map((rug) => rug.name).join(', ')}
	</p>
	<button type="button" class="kit-button small" disabled={!tags.length} onclick={() => (tags = [])}>
		Clear
	</button>
</div>

<style>
	div {
		display: grid;
		justify-items: start;
		gap: 1rem;
		width: 100%;
		max-width: 26rem;
		text-align: start;
	}

	p {
		margin: 0;
		font-size: 0.875rem;
	}
</style>
