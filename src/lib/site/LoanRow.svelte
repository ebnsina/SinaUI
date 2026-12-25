<script lang="ts" module>
	export const stages = {
		shelf: { label: 'On the shelf' },
		loan: { label: 'On loan', tone: 'info' },
		copying: { label: 'Being copied', dot: 'live' },
		late: { label: 'Late', tone: 'warning' }
	} as const;

	export type Stage = keyof typeof stages;
	export type Loan = {
		title: string;
		author: string;
		reader: string;
		/** A day, like "2027-01-08". */
		due: string | null;
		stage: Stage;
	};
</script>

<script lang="ts">
	import { DrawerClose } from '@ui-sdk/svelte/drawer';
	import { toast } from '@ui-sdk/svelte/toast';
	import { Avatar, Badge, DatePicker, Drawer, MorphSelect, TextField } from '#lib';

	let { loan = $bindable() }: { loan: Loan } = $props();

	let open = $state(false);
	/** Changes wait here until Save. */
	let draft = $state({ ...loan });

	const day = (date: string) =>
		new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(
			new Date(date)
		);

	function save() {
		const before = { ...loan };
		loan = { ...draft };
		toast.success(`${loan.title} updated`, {
			action: { label: 'Undo', onAction: () => void (loan = before) }
		});
	}
</script>

<li>
	<div class="book">
		<Drawer
			side="auto"
			class="ghost small"
			trigger={loan.title}
			title={loan.title}
			description="By {loan.author}"
			bind:open={() => open, (next) => ((open = next), next && (draft = { ...loan }))}
		>
			<MorphSelect
				label="Status"
				options={Object.entries(stages).map(([value, { label }]) => ({ value, label }))}
				bind:value={() => draft.stage, (next) => next && (draft.stage = next as Stage)}
			/>
			<TextField label="Reader" bind:value={draft.reader} />
			<DatePicker label="Due back" bind:value={draft.due} />
			{#snippet actions()}
				<DrawerClose class="kit-button">Cancel</DrawerClose>
				<DrawerClose class="kit-button solid" onclick={save}>Save</DrawerClose>
			{/snippet}
		</Drawer>
		<span class="author">{loan.author}</span>
	</div>
	<div class="reader">
		{#if loan.reader}<Avatar name={loan.reader} size="small" decorative />{loan.reader}{/if}
	</div>
	<div class="due">{loan.due ? day(loan.due) : ''}</div>
	<div class="stage"><Badge {...stages[loan.stage]} /></div>
</li>

<style>
	li {
		display: grid;
		grid-template-columns: minmax(0, 2.2fr) minmax(0, 1.3fr) 4rem 8rem;
		align-items: center;
		gap: 0.25rem 1rem;
		padding: 0.625rem 1.25rem;
		border-top: 1px solid var(--kit-line);
		font-size: 0.875rem;
	}

	.book {
		display: grid;
		justify-items: start;
		min-width: 0;
	}

	/* The title lines up with the author under it, not with the button's edge. */
	.book > :global(.kit-button) {
		justify-content: start;
		max-width: calc(100% + 1.5rem + 2px);
		height: auto;
		min-height: calc(var(--kit-height) - 0.5rem);
		margin-inline-start: calc(-0.75rem - 1px);
		font-size: 0.875rem;
		text-align: start;
		line-height: 1.25rem;
		white-space: normal;
	}

	.author,
	.due {
		color: var(--kit-ink-muted);
	}

	.due {
		font-variant-numeric: tabular-nums;
	}

	.reader {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		min-width: 0;
	}

	.stage {
		justify-self: end;
	}

	@media (max-width: 48rem) {
		li {
			grid-template-columns: minmax(0, 1fr) auto;
		}

		.reader,
		.due {
			display: none;
		}
	}
</style>
