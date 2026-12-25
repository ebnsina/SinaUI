<script lang="ts">
	import { Search01Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Button, ChipGroup, TextField } from '#lib';
	import LoanRow, { stages, type Loan } from './LoanRow.svelte';

	let loans = $state<Loan[]>([
		{ title: 'The Book of Optics', author: 'Ibn al-Haytham', reader: 'Maryam', due: '2027-01-08', stage: 'loan' },
		{ title: 'The Canon of Medicine', author: 'Ibn Sina', reader: 'Idris', due: '2026-12-19', stage: 'late' },
		{ title: 'The Book of Fixed Stars', author: 'Al-Sufi', reader: 'Fatima', due: '2027-01-15', stage: 'copying' },
		{ title: 'Al-Jabr', author: 'Al-Khwarizmi', reader: '', due: null, stage: 'shelf' },
		{ title: 'Ingenious Devices', author: 'Banu Musa', reader: 'Yusuf', due: '2027-01-21', stage: 'loan' }
	]);

	let query = $state('');
	let stage = $state<string[]>([]);

	const matches = (loan: Loan) =>
		(!stage.length || stage.includes(loan.stage)) &&
		`${loan.title} ${loan.author} ${loan.reader}`.toLowerCase().includes(query.trim().toLowerCase());
	const none = $derived(!loans.some(matches));

	function reset() {
		query = '';
		stage = [];
	}
</script>

{#snippet glass()}<HugeiconsIcon icon={Search01Icon} size={18} />{/snippet}

<div class="app">
	<div class="tools">
		<TextField label="Find a book" type="search" icon={glass} placeholder="Title, author or reader" bind:value={query} />
		<ChipGroup
			label="Status"
			options={Object.entries(stages).map(([value, { label }]) => ({
				value,
				label,
				count: loans.filter((loan) => loan.stage === value).length
			}))}
			bind:value={stage}
		/>
	</div>
	<ul aria-label="Books">
		{#each loans as loan, i (loan.author)}
			{#if matches(loan)}<LoanRow bind:loan={loans[i]} />{/if}
		{/each}
	</ul>
	{#if none}
		<div class="none">
			<p>No book matches that.</p>
			<Button variant="outline" size="small" onclick={reset}>Show all books</Button>
		</div>
	{/if}
</div>

<style>
	.app {
		border: 1px solid var(--kit-line);
		border-radius: var(--kit-radius-panel);
		background: var(--kit-surface);
		box-shadow: var(--kit-shadow);
	}

	.tools {
		display: grid;
		grid-template-columns: minmax(0, 20rem) auto;
		align-items: end;
		justify-content: space-between;
		gap: 1rem 2rem;
		padding: 1.25rem;
	}

	/* Chips are a little shorter than the field, so they sit on its middle line. */
	.tools > :global(:last-child) {
		min-height: var(--kit-height);
		align-content: center;
	}

	ul {
		margin: 0;
		padding: 0 0 0.375rem;
		list-style: none;
	}

	.none {
		display: grid;
		justify-items: center;
		gap: 0.75rem;
		padding: 2.5rem 1.25rem;
		border-top: 1px solid var(--kit-line);
	}

	p {
		margin: 0;
		color: var(--kit-ink-muted);
	}

	@media (max-width: 60rem) {
		.tools {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
