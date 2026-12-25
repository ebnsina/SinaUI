<script lang="ts">
	import { link } from '#lib/site/link.ts';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import {
		BrainIcon,
		ColorsIcon,
		CursorPointer01Icon,
		KeyboardIcon,
		SourceCodeIcon,
		UniversalAccessIcon
	} from '@hugeicons/core-free-icons';
	import { Accordion, MorphSelect, NumberField, Switch, Tabs } from '#lib';
	import { brand } from '#lib/brand.ts';
	import ConfirmDemo from '#lib/demos/confirm-morph.svelte';
	import ToastDemo from '#lib/demos/toast-stack.svelte';
	import { components } from '#lib/docs/components.ts';
	import Code from '#lib/site/Code.svelte';
	import Head from '#lib/site/Head.svelte';
	import HeroSearch from '#lib/site/HeroSearch.svelte';

	const views = [
		{ value: 'design', label: 'Design' },
		{ value: 'loom', label: 'Loom' }
	];
	let rows = $state<number | null>(48);
	let motif = $state<string | null>('star');

	const reasons = [
		{
			icon: CursorPointer01Icon,
			title: 'Motion shows what changed',
			text: 'A highlight travels, a field becomes its list. Nothing moves just to look lively.'
		},
		{
			icon: KeyboardIcon,
			title: 'Keyboards don’t wait',
			text: 'Arrow through tabs and lists and the change is instant, however fast you go.'
		},
		{
			icon: UniversalAccessIcon,
			title: 'Built on ARIA patterns',
			text: 'Roles, names and focus follow the W3C patterns, and tests cover each component.'
		},
		{
			icon: SourceCodeIcon,
			title: 'The code is yours',
			text: 'Copy one Svelte file. Read it, change it, and never wait on a release.'
		},
		{
			icon: ColorsIcon,
			title: 'Light and dark',
			text: 'It follows the reader’s system setting, or their own choice.'
		},
		{
			icon: BrainIcon,
			title: 'Ready for coding agents',
			text: 'Every component page has a Markdown version, and one skill teaches the whole set.'
		}
	];

	const questions = [
		{
			value: 'versions',
			title: 'Which Svelte version do I need?',
			text: 'Svelte 5.33 or newer. The components use runes, snippets and attachments.'
		},
		{
			value: 'library',
			title: 'Does it need an animation library?',
			text: 'No. Movement is almost all plain CSS, spring curve included.'
		},
		{
			value: 'reduced',
			title: 'What about people who turn motion off?',
			text: 'Movement goes away and short fades stay, following the system setting.'
		},
		{
			value: 'ready',
			title: 'Is it ready for production?',
			text: 'It is an early version, and the behavior layer underneath is still in beta. Pin its exact version.'
		}
	];
</script>

<Head
	description="{components.length} smooth, accessible Svelte 5 components. Copy one into your project and own the code."
/>

<section class="hero">
	<h1>Svelte components that <span>feel finished</span></h1>
	<p class="lede">
		Smooth, accessible and yours to keep. Copy one into your project and own the code: no package to
		update, nothing hidden.
	</p>
	<HeroSearch />
</section>

<section class="try" aria-labelledby="try">
	<h2 id="try">Go on, press things</h2>
	<div class="bench">
		<Tabs label="Pattern" tabs={views}>
			{#snippet panel(tab)}
				<div class="fields">
					{#if tab.value === 'design'}
						<MorphSelect
							label="Motif"
							options={[
								{ value: 'star', label: 'Eight-point star' },
								{ value: 'diamond', label: 'Stepped diamond' },
								{ value: 'stripe', label: 'Wide stripe' }
							]}
							bind:value={motif}
						/>
						<NumberField label="Rows woven" min={1} max={200} bind:value={rows} />
					{:else}
						<Switch label="Even tension" checked />
						<Switch label="Stop on a broken thread" />
					{/if}
				</div>
			{/snippet}
		</Tabs>
		<div class="presses">
			<div class="row"><ConfirmDemo /></div>
			<div class="row"><ToastDemo /></div>
		</div>
	</div>
</section>

<section aria-labelledby="why">
	<h2 id="why">Calm by default</h2>
	<p class="lede">Most interfaces move too much or not at all. These do the useful part.</p>
	<ul class="reasons">
		{#each reasons as reason (reason.title)}
			<li>
				<h3><HugeiconsIcon icon={reason.icon} size={20} />{reason.title}</h3>
				<p>{reason.text}</p>
			</li>
		{/each}
	</ul>
</section>

<section aria-labelledby="how">
	<h2 id="how">From docs to your app in three steps</h2>
	<ol class="steps">
		<li>
			<h3>Add the behavior layer</h3>
			<p>It handles focus, keys and ARIA, and brings no look of its own.</p>
			<Code label="install command" code={'npm install -E \\\n  @ui-sdk/svelte @ui-sdk/core'} />
		</li>
		<li>
			<h3>Copy a component</h3>
			<p>Each docs page has the full source, ready to paste next to the shared styles.</p>
			<Code label="file locations" code={'src/lib/ui/kit.css\nsrc/lib/ui/MorphSelect.svelte'} />
		</li>
		<li>
			<h3>Bind it</h3>
			<p>Values use Svelte’s own <code>bind:</code>, so there is nothing new to learn.</p>
			<Code label="usage example" code={'<Switch label="Snap to grid"\n  bind:checked={snap} />'} />
		</li>
	</ol>
</section>

<section class="faq" aria-labelledby="faq">
	<h2 id="faq">Questions people ask</h2>
	<Accordion items={questions}>
		{#snippet panel(item)}{item.text}{/snippet}
	</Accordion>
</section>

<section class="closing" aria-labelledby="closing">
	<h2 id="closing">Start with <span>one component</span></h2>
	<p class="lede">Replace the control that annoys you most in your app.</p>
	<div class="actions">
		<a class="kit-button solid" href={link('/docs')}>Browse components</a>
		<a class="kit-button" href={link('/docs/install')}>Install</a>
	</div>
</section>

<style>
	/* Edge to edge, with the content held in a centered column. */
	section {
		padding: clamp(4rem, 8vw, 6.5rem) max(1.5rem, (100% - 72rem) / 2);
	}

	/* Every other section is tinted, so each one reads as its own. */
	section:nth-of-type(even) {
		background: color-mix(in srgb, var(--kit-fill) 45%, var(--kit-bg));
	}

	h1,
	h2,
	h3,
	p {
		margin: 0;
	}

	h1 {
		max-width: 14ch;
		font-size: clamp(34px, 5vw, 60px);
		font-weight: 700;
		line-height: 1.02;
		letter-spacing: -0.038em;
		text-wrap: balance;
	}

	h1 span {
		font-weight: 400;
	}

	h2 {
		font-size: clamp(22px, 2.4vw, 28px);
		font-weight: 700;
		line-height: 1.1;
		letter-spacing: -0.026em;
		text-align: center;
		text-wrap: balance;
	}

	h3 {
		font-size: 1rem;
		font-weight: 600;
		letter-spacing: -0.01em;
	}

	section p {
		color: var(--kit-ink-muted);
	}

	.lede {
		max-width: 54ch;
		font-size: 1rem;
	}

	.hero {
		display: grid;
		justify-items: center;
		gap: 1.5rem;
		text-align: center;
	}

	.hero {
		padding-top: clamp(2.5rem, 5vw, 4rem);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}

	.bench {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 2rem;
		max-width: 46rem;
		box-sizing: border-box;
		margin: 2.5rem auto 0;
		padding: 2rem;
		border: 1px solid var(--kit-line);
		border-radius: var(--kit-radius-panel);
		background: var(--kit-bg);
	}

	.fields,
	.presses {
		display: grid;
		gap: 1.5rem;
		justify-items: start;
		align-content: start;
	}

	.presses {
		grid-template-columns: minmax(0, 1fr);
		gap: 0.75rem;
	}

	.fields {
		align-content: start;
		min-height: 10.5rem;
		padding-top: 0.5rem;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		max-width: 100%;
	}

	.reasons,
	.steps {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(20rem, 100%), 1fr));
		gap: 1rem;
		margin: 2.5rem 0 0;
		padding: 0;
		list-style: none;
	}

	.reasons li,
	.steps li {
		display: grid;
		align-content: start;
		gap: 0.5rem;
		min-width: 0;
		padding: 1.5rem;
		border: 1px solid var(--kit-line);
		border-radius: var(--kit-radius-panel);
		background: var(--kit-surface);
	}

	.reasons h3 {
		display: flex;
		align-items: center;
		gap: 0.625rem;
	}

	.reasons h3 :global(svg) {
		flex: none;
	}

	/* The text takes the spare room, so the code lines up across the row. */
	.steps li {
		grid-template-rows: auto 1fr auto;
	}

	#why + .lede {
		margin: 0.75rem auto 0;
		text-align: center;
	}

	.steps p {
		margin-bottom: 0.5rem;
	}

	.faq :global(.kit-accordion) {
		max-width: 46rem;
		margin: 2rem auto 0;
	}

	/* Ends the page the way the hero starts it. */
	.closing {
		display: grid;
		justify-items: center;
		gap: 1.25rem;
		text-align: center;
	}

	.closing h2 {
		font-size: clamp(28px, 3.4vw, 40px);
		line-height: 1.02;
		letter-spacing: -0.032em;
		text-wrap: balance;
	}

	.closing h2 span {
		font-weight: 400;
	}

	.closing .actions {
		justify-content: center;
		margin-top: 0.75rem;
	}

	@media (max-width: 48rem) {
		.bench {
			grid-template-columns: minmax(0, 1fr);
			padding: 1.5rem;
		}
	}
</style>
