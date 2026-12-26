<script lang="ts">
	import { prefersReducedMotion } from 'svelte/motion';
	import { scale } from 'svelte/transition';
	import { Avatar, AvatarImage } from '@ui-sdk/svelte/avatar';

	type Props = {
		name: string;
		/** A picture. Until it loads, or if it never does, the initials show. */
		src?: string;
		size?: 'small' | 'medium' | 'large';
		status?: 'online' | 'offline';
		/** Said after the name. The status itself by default. */
		statusLabel?: string;
		/** For when the name is written right beside it, so it isn't said twice. */
		decorative?: boolean;
	};

	let {
		name,
		src,
		size = 'medium',
		status,
		statusLabel = status,
		decorative = false
	}: Props = $props();

	const motion = $derived({ start: 0, duration: prefersReducedMotion.current ? 0 : 240 });

	/** The first letter of the first and last name. */
	const initials = $derived.by(() => {
		const words = name.trim().split(/\s+/);
		return [words[0], ...words.slice(1).slice(-1)]
			.map((word) => [...word][0] ?? '')
			.join('')
			.toLocaleUpperCase();
	});

	const spoken = $derived([decorative ? '' : name, statusLabel].filter(Boolean).join(', '));
</script>

<span class="holder kit-avatar-{size}">
	<Avatar class="kit-avatar">
		<!-- Stays under the picture, so they trade places without a gap. -->
		<span class="kit-avatar-letters" aria-hidden="true">{initials}</span>
		{#if src}<AvatarImage {src} alt="" class="kit-avatar-image" />{/if}
	</Avatar>
	{#if status}<span class={['status', status]} transition:scale={motion}></span>{/if}
	{#if spoken}<span class="spoken">{spoken}</span>{/if}
</span>

<style>
	.holder {
		position: relative;
		display: inline-grid;
		flex: none;
		vertical-align: middle;
	}

	/* Full when online, hollow when offline, so nobody has to rely on color. */
	.status {
		--dot: max(8px, var(--size) * 0.25);
		position: absolute;
		/* On the corner of a square, and on the edge of a circle. */
		inset: auto min(0px, var(--kit-radius-control) * 0.3 - var(--dot) * 0.35)
			min(0px, var(--kit-radius-control) * 0.3 - var(--dot) * 0.35) auto;
		box-sizing: border-box;
		width: var(--dot);
		height: var(--dot);
		border: 2px solid var(--kit-accent-edge);
		border-radius: 50%;
		box-shadow: 0 0 0 2px var(--kit-bg);
		background: var(--kit-accent-edge);
		transition:
			background-color var(--kit-base) var(--kit-ease),
			border-color var(--kit-base) var(--kit-ease);
	}

	:global([dir='rtl']) .status {
		right: auto;
		left: min(0px, var(--kit-radius-control) * 0.3 - var(--dot) * 0.35);
	}

	.offline {
		border-color: var(--kit-ink-muted);
		background: var(--kit-bg);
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
		.kit-avatar-small {
			--size: 1.75rem;
		}

		.kit-avatar-medium {
			--size: 2.5rem;
		}

		.kit-avatar-large {
			--size: 3.5rem;
		}

		.kit-avatar {
			box-sizing: border-box;
			display: grid;
			place-items: center;
			width: var(--size);
			height: var(--size);
			overflow: hidden;
			border: 0;
			border-radius: var(--kit-radius-control);
			background: var(--kit-accent-fill);
			color: var(--kit-accent-ink);
			font-size: calc(var(--size) * 0.32);
			font-weight: 500;
			letter-spacing: 0.01em;
			line-height: 1;
			-webkit-user-select: none;
			user-select: none;
		}

		.kit-avatar-letters {
			grid-area: 1 / 1;
			box-sizing: border-box;
			display: grid;
			place-items: center;
			width: 100%;
			height: 100%;
			transition: opacity var(--kit-base) var(--kit-ease);
		}

		.kit-avatar[data-loading-status='loaded'] .kit-avatar-letters {
			opacity: 0;
		}

		.kit-avatar-image {
			grid-area: 1 / 1;
			width: 100%;
			height: 100%;
			object-fit: cover;
		}

		.kit-avatar-image[data-loading-status='loaded'] {
			transition: opacity var(--kit-base) var(--kit-ease);

			@starting-style {
				opacity: 0;
			}
		}
	}
</style>
