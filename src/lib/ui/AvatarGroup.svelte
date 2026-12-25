<script lang="ts">
	import { flip } from 'svelte/animate';
	import { prefersReducedMotion } from 'svelte/motion';
	import { scale } from 'svelte/transition';
	import Avatar from './Avatar.svelte';

	type Person = { name: string; src?: string };
	type Props = {
		/** Names the group for screen readers. */
		label: string;
		people: Person[];
		/** The rest become a number. */
		max?: number;
		size?: 'small' | 'medium' | 'large';
		/** Says who the number stands for. */
		more?: (names: string[]) => string;
	};

	let {
		label,
		people,
		max = 4,
		size = 'medium',
		more = (names) => `And ${names.join(', ')}`
	}: Props = $props();

	/** One left over fits in the number's own place. */
	const shown = $derived(people.length <= max + 1 ? people : people.slice(0, max));
	const rest = $derived(people.slice(shown.length));
	const duration = $derived(prefersReducedMotion.current ? 0 : 240);
</script>

<ul aria-label={label} class="kit-avatar-{size}">
	{#each shown as person (person.name)}
		<li
			in:scale={{ start: 0.6, duration }}
			out:scale={{ start: 0.6, duration: duration / 1.5 }}
			animate:flip={{ duration }}
		>
			<Avatar name={person.name} src={person.src} {size} />
		</li>
	{/each}
	{#if rest.length}
		<li>
			<span class="kit-avatar count" aria-hidden="true">
				{#key rest.length}<span class="number">+{rest.length}</span>{/key}
			</span>
			<span class="spoken">{more(rest.map(({ name }) => name))}</span>
		</li>
	{/if}
</ul>

<style>
	ul {
		display: flex;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		position: relative;
		flex: none;
	}

	li + li {
		margin-inline-start: calc(var(--size) * -0.15);
	}

	/* A gap in the page's own color, so faces never touch. */
	li :global(.kit-avatar) {
		box-shadow: 0 0 0 2px var(--kit-bg);
	}

	/* The next face covers this side, so the letters move over to the middle of what shows. */
	li:not(:last-child) :global(.kit-avatar-letters) {
		padding-inline-end: calc(var(--size) * 0.15 + 2px);
	}

	.number {
		transition:
			translate var(--kit-settle) var(--kit-spring),
			opacity var(--kit-base) var(--kit-ease);

		@starting-style {
			translate: 0 0.5rem;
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

	:global {
		.kit-avatar.count {
			background: var(--kit-accent);
			color: var(--kit-on-accent);
			font-variant-numeric: tabular-nums;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.number {
			transition: none;
		}
	}
</style>
