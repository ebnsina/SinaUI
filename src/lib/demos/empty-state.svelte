<script lang="ts">
	import { Search01Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Button, EmptyState, TextField } from '#lib';

	const books = ['Algebra', 'Book of Optics', 'The Canon of Medicine'];
	let search = $state('perfume');
	const found = $derived(books.filter((book) => book.toLowerCase().includes(search.toLowerCase())));
</script>

{#snippet lens()}<HugeiconsIcon icon={Search01Icon} />{/snippet}

<div class="search">
	<TextField label="Find a book" type="search" bind:value={search} />
	<span class="count" role="status">{found.length === 1 ? '1 book' : `${found.length} books`}</span>
	{#if found.length}
		<ul>
			{#each found as book (book)}<li>{book}</li>{/each}
		</ul>
	{:else}
		<EmptyState
			level={2}
			title="No books match “{search}”"
			text="Check the spelling, or try fewer letters."
			icon={lens}
		>
			{#snippet actions()}
				<Button variant="outline" onclick={() => (search = '')}>Show all books</Button>
			{/snippet}
		</EmptyState>
	{/if}
</div>

<style>
	.search {
		width: 100%;
		min-height: 24rem;
	}

	.count {
		display: block;
		margin-top: 0.5rem;
		color: var(--kit-ink-muted);
		font-size: 0.875rem;
	}

	ul {
		margin: 1rem 0 0;
		padding: 0;
		list-style: none;
	}

	li {
		padding: 0.75rem 0;
		border-top: 1px solid var(--kit-line);
	}
</style>
