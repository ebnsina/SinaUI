<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import Button from './Button.svelte';
	import { words } from './words';

	type State = 'idle' | 'copied' | 'failed';
	type Props = Pick<ComponentProps<typeof Button>, 'variant' | 'size' | 'square' | 'class'> & {
		/** What lands on the clipboard. */
		text: string;
		label?: string;
		copiedLabel?: string;
		failedLabel?: string;
	};

	let {
		text,
		label = words.copy,
		copiedLabel = words.copied,
		failedLabel = words.copyFailed,
		variant = 'outline',
		size,
		square = false,
		class: className
	}: Props = $props();

	let state = $state<State>('idle');
	let timer: ReturnType<typeof setTimeout>;

	// Shapes from Hugeicons, written out so the component needs no icon package.
	const faces = $derived([
		{ name: 'idle', label, path: 'M7.5 14.5C7.5 11.2002 7.5 9.55025 8.52513 8.52513C9.55025 7.5 11.2002 7.5 14.5 7.5C17.7998 7.5 19.4497 7.5 20.4749 8.52513C21.5 9.55025 21.5 11.2002 21.5 14.5C21.5 17.7998 21.5 19.4497 20.4749 20.4749C19.4497 21.5 17.7998 21.5 14.5 21.5C11.2002 21.5 9.55025 21.5 8.52513 20.4749C7.5 19.4497 7.5 17.7998 7.5 14.5ZM7.5 16.5C6.10355 16.5 5.40533 16.5 4.84402 16.3036C3.83866 15.9518 3.0482 15.1613 2.69641 14.156C2.5 13.5947 2.5 12.8964 2.5 11.5V9.5C2.5 6.20017 2.5 4.55025 3.52513 3.52513C4.55025 2.5 6.20017 2.5 9.5 2.5H11.5C12.8964 2.5 13.5947 2.5 14.156 2.69641C15.1613 3.0482 15.9518 3.83866 16.3036 4.84402C16.5 5.40533 16.5 6.10355 16.5 7.5' },
		{ name: 'copied', label: copiedLabel, path: 'M5 14L8.5 17.5L19 6.5' },
		{ name: 'failed', label: failedLabel, path: 'M18.9991 19L5 5.00098M19 5L5.00092 18.999' }
	]);

	async function copy() {
		clearTimeout(timer);
		try {
			await navigator.clipboard.writeText(text);
			state = 'copied';
		} catch (error) {
			console.error('CopyButton: the browser refused', error);
			state = 'failed';
		}
		timer = setTimeout(() => (state = 'idle'), 2000);
	}

	$effect(() => () => clearTimeout(timer));
</script>

<span class="copy">
	<Button {variant} {size} {square} class={className} aria-label={label} onclick={() => void copy()}>
		<!-- All three faces share one spot, so the button is always as wide as the widest. -->
		<span class="faces">
			{#each faces as face (face.name)}
				<span class="face" data-face={face.name} data-on={state === face.name || undefined}>
					<svg viewBox="0 0 24 24" width="1.125rem" height="1.125rem" aria-hidden="true">
						<path d={face.path} />
					</svg>
					{#if !square}{face.label}{/if}
				</span>
			{/each}
		</span>
	</Button>
	<span class="status" role="status">
		{state === 'copied' ? copiedLabel : state === 'failed' ? failedLabel : ''}
	</span>
</span>

<style>
	.copy {
		position: relative;
		display: inline-flex;
	}

	.faces {
		display: grid;
	}

	.face {
		grid-area: 1 / 1;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		opacity: 0;
		scale: 0.8;
		filter: blur(3px);
		transition:
			opacity var(--kit-press) var(--kit-ease),
			filter var(--kit-press) var(--kit-ease),
			scale var(--kit-press) var(--kit-ease);
	}

	/* A solid button keeps its own text color, which is the one that reads on it. */
	.copy:not(:has(:global(.solid))) .face[data-face='failed'] {
		color: var(--kit-danger);
	}

	.face[data-on] {
		opacity: 1;
		scale: 1;
		filter: none;
		transition:
			opacity var(--kit-fast) var(--kit-ease),
			filter var(--kit-base) var(--kit-ease),
			scale var(--kit-settle) var(--kit-spring);
	}

	svg {
		flex: none;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.status {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (prefers-reduced-motion: reduce) {
		.face,
		.face[data-on] {
			filter: none;
			scale: 1;
			transition: opacity var(--kit-press) var(--kit-ease);
		}
	}
</style>
