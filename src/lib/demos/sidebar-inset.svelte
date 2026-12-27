<script lang="ts">
	import {
		BookOpen01Icon,
		Home01Icon,
		Notification01Icon,
		Settings01Icon,
		UserGroupIcon
	} from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Avatar, Sidebar } from '#lib';

	let current = $state('/docs/sidebar?inset=loans');
	/** Only for this example. In an app the address says which page is open. */
	const hold = (event: MouseEvent) => {
		const link = (event.target as HTMLElement).closest('a');
		if (!link) return;
		event.preventDefault();
		current = `/docs/sidebar${link.search}`;
	};
</script>

{#snippet home()}<HugeiconsIcon icon={Home01Icon} />{/snippet}
{#snippet books()}<HugeiconsIcon icon={BookOpen01Icon} />{/snippet}
{#snippet readers()}<HugeiconsIcon icon={UserGroupIcon} />{/snippet}
{#snippet news()}<HugeiconsIcon icon={Notification01Icon} />{/snippet}
{#snippet settings()}<HugeiconsIcon icon={Settings01Icon} />{/snippet}

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="app" onclickcapture={hold}>
	<Sidebar
		label="Library, inset"
		hideCollapseLabel
		muted
		inset
		{current}
		groups={[
			{
				items: [
					{ label: 'Home', href: '/docs/sidebar?inset=home', icon: home },
					{
						label: 'Books',
						icon: books,
						items: [
							{ label: 'All books', href: '/docs/sidebar?inset=books' },
							{ label: 'On loan', href: '/docs/sidebar?inset=loans' }
						]
					},
					{ label: 'Readers', href: '/docs/sidebar?inset=readers', icon: readers }
				]
			},
			{
				title: 'You',
				items: [
					{ label: 'News', href: '/docs/sidebar?inset=news', icon: news, note: '3' },
					{ label: 'Settings', href: '/docs/sidebar?inset=settings', icon: settings }
				]
			}
		]}
	>
		{#snippet header(collapsed)}
			<div class={['person', { collapsed }]}><Avatar name="Maryam Ali" size="small" decorative /><b>Maryam Ali</b></div>
		{/snippet}
		{#snippet footer(collapsed)}
			<div class={['person', { collapsed }]}><Avatar name="Yusuf Karim" size="small" decorative /><b>Yusuf Karim</b></div>
		{/snippet}
		<div class="page">
			<b>{current.replace(/.*=/, '').replace(/^./, (letter) => letter.toUpperCase())}</b>
			<p>Your page goes here. It keeps its place while the sidebar folds.</p>
		</div>
	</Sidebar>
</div>

<style>
	.app {
		width: 100%;
		min-height: 30rem;
		overflow: clip;
		border: 1px solid var(--kit-line);
		border-radius: var(--kit-radius-panel);
		text-align: start;
	}

	.person {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		height: 2.5rem;
		padding-inline: 0.375rem;
		font-size: 0.875rem;
		white-space: nowrap;
	}

	.person > b {
		transition: opacity var(--kit-fast) var(--kit-ease);
	}

	.collapsed > b {
		opacity: 0;
	}

	.page {
		padding: 1.5rem;
	}

	p {
		margin: 0.25rem 0 0;
		color: var(--kit-ink-muted);
	}
</style>
