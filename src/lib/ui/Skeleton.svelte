<script lang="ts">
	import type { Snippet } from 'svelte';
	import { words } from './words';

	type Props = {
		loading: boolean;
		/** Read out while it loads. */
		label?: string;
		/** Lines of text to stand in for. */
		lines?: number;
		/** Adds a picture before the lines. */
		picture?: boolean;
		/** The real content. */
		children: Snippet;
	};

	let { loading, label = words.loading, lines = 3, picture = false, children }: Props = $props();

	let waited = $state(false);
	$effect(() => {
		if (loading) waited = true;
	});
</script>

<div class="holder" aria-busy={loading}>
	<span class="spoken" role="status">{loading ? label : ''}</span>
	{#if loading}
		<div class="bones" aria-hidden="true">
			{#if picture}<span class="picture"></span>{/if}
			<div class="lines">
				{#each { length: lines }, index (index)}
					<span class="line" style:--turn={index + 1}></span>
				{/each}
			</div>
		</div>
	{:else}
		<div class={['content', { waited }]}>{@render children()}</div>
	{/if}
</div>

<style>
	.holder {
		width: 100%;
		min-width: 0;
	}

	.bones {
		display: flex;
		gap: 0.875rem;
	}

	.picture,
	.line {
		background: var(--kit-fill);
		animation: breathe 1.6s ease-in-out calc(var(--turn, 0) * 120ms) infinite;
	}

	.picture {
		flex: none;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: var(--kit-radius-control);
	}

	.lines {
		display: grid;
		flex: 1;
		min-width: 0;
	}

	/* A bar in a line of text: 0.75rem of ink in 1.5rem of height. */
	.line {
		height: 0.75rem;
		margin-block: 0.375rem;
		border-radius: var(--kit-radius-mark);
	}

	.line:first-child {
		width: 45%;
	}

	.line:last-child:not(:first-child) {
		width: 70%;
	}

	@keyframes breathe {
		50% {
			opacity: 0.45;
		}
	}

	.waited {
		transition:
			translate var(--kit-settle) var(--kit-spring),
			opacity var(--kit-slow) var(--kit-ease);

		@starting-style {
			translate: 0 0.375rem;
			opacity: 0;
		}
	}

	.spoken {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (prefers-reduced-motion: reduce) {
		.picture,
		.line {
			animation: none;
		}

		.waited {
			translate: none;
			transition: none;
		}
	}
</style>
