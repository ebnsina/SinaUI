<script lang="ts">
	import TreeView, { type TreeNode } from '#lib/ui/TreeView.svelte';

	const parts: TreeNode[] = [
		{
			value: 'book',
			label: 'The book',
			children: [
				{ value: 'text', label: 'Text' },
				{ value: 'drawings', label: 'Drawings' },
				{ value: 'notes', label: 'Notes in the margin' }
			]
		},
		{ value: 'cover', label: 'Cover' }
	];
	let chosen = $state(['text', 'drawings']);
</script>

<div class="parts">
	<TreeView label="What to copy" items={parts} checkable expanded={['book']} bind:checked={chosen} />
</div>

<style>
	.parts {
		width: min(20rem, 100%);
	}
</style>
