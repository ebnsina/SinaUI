<script lang="ts">
	import { onDestroy, untrack } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { SvelteMap } from 'svelte/reactivity';
	import { slide } from 'svelte/transition';
	import { Field, FieldDescription, FieldLabel } from '@ui-sdk/svelte/field';
	import {
		FileInput,
		FileInputDropzone,
		FileInputItem,
		FileInputItemRemove,
		FileInputList,
		FileInputTrigger,
		formatFileSize
	} from '@ui-sdk/svelte/file-input';
	import DitherFill from './DitherFill.svelte';
	import FieldMessage from './FieldMessage.svelte';

	type Reason = 'file-type' | 'file-too-large' | 'file-too-small' | 'too-many-files';
	type State = 'sending' | 'done' | 'failed';
	type Task = { state: State; part: number | null; stop: AbortController };
	type Props = {
		label: string;
		value?: File[];
		/** The words you press to choose files. */
		chooseLabel?: string;
		/** The other ways in, under those words. */
		prompt?: string;
		/** A line of help, like which files and how big. */
		hint?: string;
		error?: string;
		/** Says why a file was left out. */
		refuse?: (file: File, reason: Reason) => string;
		/**
		 * Sends one file. Each starts as it is added, and rejecting offers a retry.
		 * Call `progress` with 0 to 1, and stop when `signal` aborts: the file was removed.
		 */
		upload?: (
			file: File,
			task: { progress: (part: number) => void; signal: AbortSignal }
		) => Promise<unknown>;
		/** The words beside each file's size. `percent` is null until progress is known. */
		status?: (state: State, percent: number | null) => string;
		retryLabel?: string;
		multiple?: boolean;
		/** Kinds of files, like ["image/*", ".pdf"]. */
		accept?: string[];
		/** The biggest file, in bytes. */
		maxSize?: number;
		maxFiles?: number;
		name?: string;
		required?: boolean;
		disabled?: boolean;
	};

	let {
		label,
		value = $bindable([]),
		chooseLabel = 'Add files',
		prompt = 'Drop, paste or browse',
		hint,
		error,
		refuse = (file, reason) =>
			({
				'file-type': `${file.name} is a kind of file we can’t take.`,
				'file-too-large': `${file.name} is too big.`,
				'file-too-small': `${file.name} is too small.`,
				'too-many-files': `${file.name} is one too many.`
			})[reason],
		upload,
		status = (state, percent) =>
			state === 'done'
				? 'Uploaded'
				: state === 'failed'
					? 'Upload failed'
					: percent === null
						? 'Uploading'
						: `Uploading ${percent}%`,
		retryLabel = 'Retry',
		disabled = false,
		...rest
	}: Props = $props();

	const uid = $props.id();

	let refused = $state<string>();
	/** Read out when a file arrives or fails. */
	let news = $state('');
	/** Files there from the start don't slide in. */
	let ready = $state(false);
	const tasks = new SvelteMap<File, Task>();
	const duration = $derived(ready && !prefersReducedMotion.current ? 280 : 0);

	async function send(file: File) {
		const stop = new AbortController();
		const set = (state: State, part: number | null) => {
			// Removed or sent again since: an old answer must not count.
			if (!stop.signal.aborted) tasks.set(file, { state, part, stop });
		};
		set('sending', null);
		try {
			await upload!(file, { progress: (part) => set('sending', part), signal: stop.signal });
			set('done', 1);
		} catch {
			set('failed', null);
		}
		const state = tasks.get(file)?.state;
		if (!stop.signal.aborted && state) news = `${file.name}: ${status(state, null)}`;
	}

	$effect(() => {
		const files = value;
		untrack(() => {
			ready = true;
			for (const [file, task] of tasks) {
				if (files.includes(file)) continue;
				task.stop.abort();
				tasks.delete(file);
			}
			if (upload) for (const file of files) if (!tasks.has(file)) send(file);
		});
	});

	onDestroy(() => tasks.forEach((task) => task.stop.abort()));

	function retry(file: File, button: HTMLElement) {
		// The button is about to go, so focus moves to the one beside it.
		button.parentElement?.querySelector<HTMLElement>('.kit-files-remove')?.focus();
		send(file);
	}

	const preview = (file: File) => (img: HTMLImageElement) => {
		const url = URL.createObjectURL(file);
		img.src = url;
		return () => URL.revokeObjectURL(url);
	};

	const icons = {
		image: [
			'M6 7.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0',
			'M2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12Z',
			'M5 21C9.37246 15.775 14.2741 8.88406 21.4975 13.5424'
		],
		video: [
			'M19 14.0052V10.6606C19 9.84276 19 9.43383 18.8478 9.06613C18.6955 8.69843 18.4065 8.40927 17.8284 7.83096L13.0919 3.09236C12.593 2.59325 12.3436 2.3437 12.0345 2.19583C11.9702 2.16508 11.9044 2.13778 11.8372 2.11406C11.5141 2 11.1614 2 10.4558 2C7.21082 2 5.58831 2 4.48933 2.88646C4.26731 3.06554 4.06508 3.26787 3.88607 3.48998C3 4.58943 3 6.21265 3 9.45908V14.0052C3 17.7781 3 19.6645 4.17157 20.8366C5.11466 21.7801 6.52043 21.9641 9 22M12 2.50022V3.00043C12 5.83009 12 7.24492 12.8787 8.12398C13.7574 9.00304 15.1716 9.00304 18 9.00304H18.5',
			'M18 19.5L19.4453 20.4635C20.1297 20.9198 20.4719 21.1479 20.7359 21.0066C21 20.8653 21 20.454 21 19.6315V18.3685C21 17.546 21 17.1347 20.7359 16.9934C20.4719 16.8521 20.1297 17.0802 19.4453 17.5365L18 18.5M18 19.5V18.5M18 19.5C18 20.4346 18 20.9019 17.799 21.25C17.6674 21.478 17.478 21.6674 17.25 21.799C16.9019 22 16.4346 22 15.5 22H15C13.5858 22 12.8787 22 12.4393 21.5607C12 21.1213 12 20.4142 12 19C12 17.5858 12 16.8787 12.4393 16.4393C12.8787 16 13.5858 16 15 16H15.5C16.4346 16 16.9019 16 17.25 16.201C17.478 16.3326 17.6674 16.522 17.799 16.75C18 17.0981 18 17.5654 18 18.5'
		],
		file: [
			'M8 17H16',
			'M8 13H12',
			'M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5M20 10.6569V14C20 17.7712 20 19.6569 18.8284 20.8284C17.6569 22 15.7712 22 12 22C8.22876 22 6.34315 22 5.17157 20.8284C4 19.6569 4 17.7712 4 14V9.45584C4 6.21082 4 4.58831 4.88607 3.48933C5.06508 3.26731 5.26731 3.06508 5.48933 2.88607C6.58831 2 8.21082 2 11.4558 2C12.1614 2 12.5141 2 12.8372 2.11401C12.9044 2.13772 12.9702 2.165 13.0345 2.19575C13.3436 2.34355 13.593 2.593 14.0919 3.09188L18.8284 7.82843C19.4065 8.40649 19.6955 8.69552 19.8478 9.06306C20 9.4306 20 9.83935 20 10.6569Z'
		],
		up: ['M12 5.5V19', 'M18 11C18 11 13.5811 5.00001 12 5C10.4188 4.99999 6 11 6 11'],
		tick: ['M5 14L8.5 17.5L19 6.5'],
		alert: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'M12 8V12', 'M12 15.75V15.74'],
		retry: [
			'M20.0092 2V5.13219C20.0092 5.42605 19.6418 5.55908 19.4537 5.33333C17.6226 3.2875 14.9617 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12'
		],
		cross: ['M18.9991 19L5 5.00098M19 5L5.00092 18.999']
	};

	function kind({ type }: File) {
		return type.startsWith('image/') ? 'image' : type.startsWith('video/') ? 'video' : 'file';
	}
</script>

{#snippet icon(name: keyof typeof icons, size: number)}
	<svg viewBox="0 0 24 24" width={size} height={size} class={name} aria-hidden="true">
		{#each icons[name] as path (path)}<path d={path} pathLength="1" />{/each}
	</svg>
{/snippet}

<Field
	class="kit-field kit-files-field"
	invalid={error || refused ? true : undefined}
	{disabled}
>
	<FieldLabel class="kit-label"><span id="{uid}-label">{label}</span></FieldLabel>
	<FileInput
		bind:value
		class="kit-files"
		onValueChange={() => (refused = undefined)}
		onReject={([first]) => (refused = refuse(first.file, first.reasons[0] as Reason))}
		{...rest}
	>
		<FileInputDropzone class="kit-files-zone">
			<!-- What you can drop, fanning out while you are about to. -->
			<span class="fan" aria-hidden="true">
				<span class="sheet left">{@render icon('image', 18)}</span>
				<span class="sheet right">{@render icon('file', 18)}</span>
				<span class="sheet front">{@render icon('up', 18)}</span>
			</span>
			<!-- Its press area is the whole box. -->
			<!-- Said with its own words first, so voice control can press what it reads. -->
			<FileInputTrigger class="kit-files-choose" aria-labelledby="{uid}-choose {uid}-label">
				<span id="{uid}-choose">{chooseLabel}</span>
			</FileInputTrigger>
			<span class="prompt">{prompt}</span>
			{#if hint}<FieldDescription class="kit-files-hint">{hint}</FieldDescription>{/if}
		</FileInputDropzone>
		<FieldMessage error={error ?? refused} />
		<FileInputList aria-label={label} class="kit-files-list">
			<FileInputItem class="kit-files-item">
				{#snippet children({ file })}
					{const task = $derived(tasks.get(file))}
					{const state = $derived(upload ? (task?.state ?? 'sending') : undefined)}
					{const part = $derived(task?.part ?? null)}
					<div class="fold" transition:slide|global={{ duration }}>
						<div class={['card', state]}>
							<span class="picture">
								{@render icon(kind(file), 20)}
								{#if kind(file) === 'image'}
									<!-- A picture the browser can't show leaves its icon. -->
									<img
										alt=""
										{@attach preview(file)}
										onerror={(event) => ((event.currentTarget as HTMLElement).hidden = true)}
									/>
								{/if}
							</span>
							<span class="words">
								<span class="name">{file.name}</span>
								<span class="facts">
									<span class="size">{formatFileSize(file.size)}</span>
									{#if state}
										<span class="dot" aria-hidden="true">·</span>
										{#key state}
											<span class="state">
												{#if state === 'done'}{@render icon('tick', 16)}{/if}
												{#if state === 'failed'}{@render icon('alert', 16)}{/if}
												<span>{status(state, part === null ? null : Math.round(part * 100))}</span>
											</span>
										{/key}
									{/if}
								</span>
							</span>
							{#if state === 'failed'}
								<button
									type="button"
									class="kit-button small again"
									aria-label="{retryLabel} {file.name}"
									onclick={(event) => retry(file, event.currentTarget)}
								>
									{@render icon('retry', 16)}<span>{retryLabel}</span>
								</button>
							{/if}
							<FileInputItemRemove class="kit-files-remove kit-touch" tabindex={0}>
								{@render icon('cross', 18)}
							</FileInputItemRemove>
							{#if state}
								<span
									class="bar"
									role={state === 'sending' ? 'progressbar' : undefined}
									aria-label={state === 'sending' ? file.name : undefined}
									aria-valuemin={state === 'sending' ? 0 : undefined}
									aria-valuemax={state === 'sending' ? 100 : undefined}
									aria-valuenow={state === 'sending' && part !== null
										? Math.round(part * 100)
										: undefined}
								>
									<DitherFill part={part ?? 0} running={state === 'sending'} />
								</span>
							{/if}
						</div>
					</div>
				{/snippet}
			</FileInputItem>
		</FileInputList>
	</FileInput>
	{#if upload}<span class="spoken" role="status">{news}</span>{/if}
</Field>

<style>
	svg {
		flex: none;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.fan {
		display: grid;
		place-items: center;
		width: 6rem;
		height: 3.25rem;
		margin-bottom: 0.25rem;
	}

	.sheet {
		box-sizing: border-box;
		grid-area: 1 / 1;
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.75rem;
		border: 1px solid var(--kit-line);
		border-radius: var(--kit-radius-small);
		background: var(--kit-surface);
		color: var(--kit-ink-muted);
		transition:
			translate var(--kit-settle) var(--kit-spring),
			rotate var(--kit-settle) var(--kit-spring);
	}

	.left {
		translate: -1.5rem 0.125rem;
		rotate: -8deg;
	}

	.right {
		translate: 1.5rem 0.125rem;
		rotate: 8deg;
	}

	/* Toward the side the front sheet leaves free. */
	.left svg {
		translate: -0.25rem;
	}

	.right svg {
		translate: 0.25rem;
	}

	.front {
		z-index: 1;
		box-shadow: 0 4px 12px -4px light-dark(rgb(0 0 0 / 0.16), rgb(0 0 0 / 0.6));
		color: var(--kit-ink);
	}

	:global(.kit-files-zone[data-dragging]:not([data-drag-reject])) {
		.left {
			translate: -2.125rem 0.25rem;
			rotate: -14deg;
		}

		.right {
			translate: 2.125rem 0.25rem;
			rotate: 14deg;
		}

		.front {
			translate: 0 -0.25rem;
		}
	}

	@media (hover: hover) and (pointer: fine) {
		:global(.kit-files-zone:hover:not([data-disabled], [data-drag-reject])) {
			.left {
				translate: -1.75rem 0.1875rem;
				rotate: -11deg;
			}

			.right {
				translate: 1.75rem 0.1875rem;
				rotate: 11deg;
			}

			.front {
				translate: 0 -0.125rem;
			}
		}
	}

	.prompt {
		color: var(--kit-ink-muted);
		font-size: 0.875rem;
		line-height: 1.25rem;
	}

	/* The space above a row folds away with it. */
	.fold {
		padding-top: 0.5rem;
	}

	.card {
		position: relative;
		isolation: isolate;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-width: 0;
		padding: 0.5rem;
		overflow: clip;
		border: 1px solid var(--kit-line);
		border-radius: var(--kit-radius-control);
		background: var(--kit-surface);
		transition: border-color var(--kit-base) ease;
	}

	.failed {
		border-color: var(--kit-danger);
	}

	.picture {
		position: relative;
		display: grid;
		flex: none;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		overflow: hidden;
		border-radius: max(0px, var(--kit-radius-control) - 0.5rem);
		/* See-through, so it still shows on the tint. */
		background: color-mix(in srgb, var(--kit-ink) 7%, transparent);
		color: var(--kit-ink-muted);
	}

	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		background: var(--kit-fill);
		object-fit: cover;
	}

	.words {
		display: grid;
		flex: 1;
		gap: 0.125rem;
		min-width: 0;
		line-height: 1.25rem;
	}

	.name {
		overflow: hidden;
		font-size: 0.875rem;
		font-weight: 500;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.facts,
	.state {
		display: flex;
		align-items: center;
		min-width: 0;
		white-space: nowrap;
	}

	.facts {
		gap: 0.375rem;
		color: var(--kit-ink-muted);
		font-size: 0.8125rem;
		font-variant-numeric: tabular-nums;
	}

	.state {
		gap: 0.25rem;

		& > span {
			overflow: hidden;
			text-overflow: ellipsis;
		}
	}

	.failed .state {
		color: var(--kit-danger);
		font-weight: 500;
	}

	:is(.done, .failed) .state,
	.again {
		transition:
			translate var(--kit-settle) var(--kit-spring),
			opacity var(--kit-base) var(--kit-ease),
			scale var(--kit-press) var(--kit-ease),
			background-color var(--kit-press) ease;

		@starting-style {
			translate: 0 0.25rem;
			opacity: 0;
		}
	}

	/* The check draws itself. */
	.tick path {
		stroke-dasharray: 1.2;
		stroke-dashoffset: 0;
		transition: stroke-dashoffset var(--kit-slow) var(--kit-ease) var(--kit-press);

		@starting-style {
			stroke-dashoffset: 1.2;
		}
	}

	.again {
		flex: none;
		gap: 0.375rem;
	}

	/* Dots behind the whole row, filling it as the file goes up. They fade once there is a result. */
	.bar {
		position: absolute;
		inset: 0;
		z-index: -1;
		overflow: hidden;
		border-radius: inherit;
		opacity: 0;
		transition: opacity var(--kit-slow) var(--kit-ease) var(--kit-fast);
	}

	.sending .bar {
		opacity: 1;
		transition-delay: 0s;
	}

	/* Gray is too faint on the dots, and the words keep a little clear space around them. */
	.sending .words {
		text-shadow:
			0 0 1px var(--kit-surface),
			0 0 2px var(--kit-surface),
			0 0 3px var(--kit-surface),
			0 0 4px var(--kit-surface),
			0 0 6px var(--kit-surface);
	}

	.sending .facts {
		color: var(--kit-ink);
	}

	.failed .bar {
		transition-duration: var(--kit-fast);
		transition-delay: 0s;
	}

	.spoken {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@container (width < 22rem) {
		.card:has(.state) :is(.size, .dot) {
			display: none;
		}

		/* Only its icon, so the reason beside it fits. */
		.again {
			width: calc(var(--kit-height) - 0.5rem);
			padding: 0;

			& > span {
				display: none;
			}
		}
	}

	@container (width < 17rem) {
		.failed .alert {
			display: none;
		}

		.card {
			gap: 0.5rem;
		}

		.picture {
			width: 2rem;
			height: 2rem;
		}
	}

	:global {
		.kit-files {
			container-type: inline-size;
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			gap: 0;
			width: 100%;
			min-width: 0;
			max-width: none;
		}

		.kit-files > .message:has(> .kit-field-error:not(:empty)) {
			margin-top: 0.5rem;
		}

		.kit-files-zone {
			position: relative;
			box-sizing: border-box;
			display: grid;
			justify-items: center;
			gap: 0.125rem;
			width: 100%;
			padding: 1.5rem 1rem;
			border: 1px dashed var(--kit-line);
			border-radius: var(--kit-radius-control);
			background: var(--kit-surface);
			color: var(--kit-ink);
			text-align: center;
			transition:
				border-color var(--kit-fast) ease,
				background-color var(--kit-fast) ease;
		}

		.kit-files-zone > .kit-files-choose {
			height: auto;
			margin: 0;
			padding: 0;
			border: 0;
			outline: none;
			background: none;
			box-shadow: none;
			color: inherit;
			font: inherit;
			font-size: 0.9375rem;
			font-weight: 500;
			line-height: 1.5rem;
			cursor: pointer;
			-webkit-tap-highlight-color: transparent;
		}

		.kit-files-zone > .kit-files-choose::after {
			position: absolute;
			inset: 0;
			content: '';
		}

		.kit-files-zone:has(> .kit-files-choose:focus-visible) {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		.kit-files-zone > .kit-files-hint {
			margin: 0.25rem 0 0;
			color: var(--kit-ink-muted);
			font-size: 0.8125rem;
			font-weight: 400;
			line-height: 1.25rem;
			text-wrap: balance;
		}

		@media (hover: hover) and (pointer: fine) {
			.kit-files-zone:hover:not([data-disabled]) {
				border-color: var(--kit-control);
			}
		}

		.kit-files-zone[data-dragging] {
			border-color: var(--kit-accent-edge);
			background: var(--kit-fill);
		}

		.kit-files-zone[data-drag-reject] {
			border-style: dotted;
			cursor: not-allowed;
		}

		.kit-files-zone[data-disabled] {
			opacity: 0.5;
		}

		.kit-files-zone[data-disabled] > .kit-files-choose {
			cursor: not-allowed;
		}

		.kit-files-list {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			gap: 0;
			margin: 0;
			padding: 0;
			border: 0;
			border-radius: 0;
			background: none;
			list-style: none;
		}

		.kit-files-item {
			display: block;
			min-width: 0;
			min-height: 0;
			margin: 0;
			padding: 0;
			border: 0;
			outline: none;
			background: none;
		}

		.kit-files-item:focus-visible .card {
			outline: var(--kit-ring);
			outline-offset: 2px;
		}

		.card > .kit-files-remove {
			display: grid;
			flex: none;
			place-items: center;
			width: 2rem;
			height: 2rem;
			margin: 0;
			padding: 0;
			border: 0;
			border-radius: max(0px, var(--kit-radius-control) - 0.5rem);
			background: transparent;
			color: var(--kit-ink-muted);
			font: inherit;
			cursor: pointer;
		}

		.card > .kit-files-remove:focus-visible {
			outline: var(--kit-ring);
			outline-offset: 0;
		}

		@media (hover: hover) and (pointer: fine) {
			.card > .kit-files-remove:hover {
				background: var(--kit-fill);
				color: var(--kit-ink);
			}
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.sheet,
		.state,
		.again,
		.tick path,
		.bar::after {
			transition: none !important;
		}
	}
</style>
