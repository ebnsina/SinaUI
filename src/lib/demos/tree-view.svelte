<script lang="ts">
	import TreeView, { type TreeNode } from '#lib/ui/TreeView.svelte';

	const shelves: TreeNode[] = [
		{
			value: 'astronomy',
			label: 'Astronomy',
			children: [
				{ value: 'stars', label: 'Book of Fixed Stars' },
				{
					value: 'tables',
					label: 'Tables',
					children: [
						{ value: 'toledo', label: 'Tables of Toledo' },
						{ value: 'ilkhanic', label: 'Ilkhanic Tables' }
					]
				}
			]
		},
		{
			value: 'medicine',
			label: 'Medicine',
			children: [
				{ value: 'canon', label: 'The Canon of Medicine' },
				{ value: 'tasrif', label: 'Al-Tasrif' }
			]
		},
		{ value: 'algebra', label: 'Algebra' }
	];
	let open = $state(['astronomy']);
	let book = $state<string | null>('stars');
</script>

<div class="shelves">
	<TreeView label="Shelves" items={shelves} bind:expanded={open} bind:value={book} />
</div>

<style>
	.shelves {
		width: min(20rem, 100%);
		min-height: 17rem;
	}
</style>
