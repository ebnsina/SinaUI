<script lang="ts">
	import { Checkbox, MorphSelect, NumberField, Switch, Tabs } from '#lib';
	import { accents, densities, themeExample, themeTokens, wordsExample } from '#lib/docs/theming.ts';
	import Code from '#lib/site/Code.svelte';
	import Head from '#lib/site/Head.svelte';

	let copies = $state<number | null>(48);
</script>

<Head
	title="Theming"
	description="Change the colors, corners and speed of every component from one stylesheet."
/>

<section>
	<h1>Theming</h1>
	<p class="lede">
		Every component reads its look from <code>kit.css</code>. Change a token once and they all follow.
	</p>
</section>

<section>
	<h2 id="override">Override a token</h2>
	<p>
		Set only what you want to change. <code>light-dark()</code> takes the light color first, then the dark
		one.
	</p>
	<Code lang="css" label="theme example" code={themeExample} />
	<p>
		The theme follows the system. To force one, put <code>data-theme="light"</code> or
		<code>data-theme="dark"</code> on the <code>html</code> element.
	</p>
</section>

<section>
	<h2 id="ready-colors">Ready colors</h2>
	<p>
		Put <code>data-accent</code> on the <code>html</code> element with one of these:
		{#each accents as name, i (name)}{i ? ', ' : ''}<code>{name}</code>{/each}. Main buttons and
		switches take the full color. What is current or chosen, like the open page, tags and avatars, takes
		a soft tint of it.
	</p>
	<Code lang="html" label="accent example" code={'<html lang="en" data-accent="blue">'} />
</section>

<section>
	<h2 id="corners">Corners</h2>
	<p>
		Set <code>--kit-radius</code> and every size takes its share: a small button gets a smaller corner than a large one. Small parts stop early, so a checkbox
		never turns into a circle.
	</p>
	<p>Open <strong>Theme</strong> at the top right to try it on the whole site.</p>
	<div class="preview">
		<div class="buttons">
			<button type="button" class="kit-button solid">Save chapter</button>
			<button type="button" class="kit-button">Cancel</button>
		</div>
		<Tabs
			label="Side"
			tabs={[
				{ value: 'front', label: 'Front' },
				{ value: 'back', label: 'Back' }
			]}
		>
			{#snippet panel(tab)}The {tab.label.toLowerCase()} of the page.{/snippet}
		</Tabs>
		<MorphSelect
			label="Pen"
			value="fine"
			options={[
				{ value: 'fine', label: 'Fine' },
				{ value: 'heavy', label: 'Heavy' }
			]}
		/>
		<NumberField label="Copies" min={1} max={200} bind:value={copies} />
		<Checkbox label="Rule the margins" checked />
		<Switch label="Page numbers" checked />
	</div>
</section>

<section>
	<h2 id="size">Size</h2>
	<p>
		Put <code>data-density</code> on the <code>html</code> element with one of these:
		{#each densities as name, i (name)}{i ? ', ' : ''}<code>{name}</code>{/each}. Text, icons, fields,
		padding and gaps change together, by 6% down or 12% up. So does everything of your own that is
		sized in <code>rem</code>. With a finger, compact stays normal, so everything is easy to press.
	</p>
	<Code lang="html" label="size example" code={'<html lang="en" data-density="compact">'} />
	<p>
		To change only the fields and buttons, set <code>--kit-height</code>, <code>--kit-pad</code> and
		<code>--kit-gap</code>, below.
	</p>
</section>

<section>
	<h2 id="language">Another language</h2>
	<p>
		Words the components say on their own, like “Close” and “Next page”, are in <code>words.ts</code>.
		Replace any of them once. A label you pass to a component still wins.
	</p>
	<Code lang="ts" label="language example" code={wordsExample} />
	<p>
		<code>add --overwrite</code> brings back the file, so keep your words in one of your own.
	</p>
</section>

{#each themeTokens as group (group.title)}
	<section>
		<h2 id="{group.title.toLowerCase()}-tokens">{group.title} tokens</h2>
		<dl>
			{#each group.tokens as [name, meaning] (name)}
				<div>
					<dt><code>{name}</code></dt>
					<dd>{meaning}</dd>
				</div>
			{/each}
		</dl>
	</section>
{/each}

<style>
	.preview {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		gap: 2rem;
		align-items: start;
		justify-items: start;
		padding: 2rem;
		border: 1px solid var(--kit-line);
		border-radius: var(--kit-radius-panel);
	}

	.buttons {
		display: flex;
		gap: 0.5rem;
	}

	@media (max-width: 40rem) {
		.preview {
			grid-template-columns: minmax(0, 1fr);
			padding: 1.5rem;
		}
	}

	dl {
		margin: 0;
	}

	dl div {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
		gap: 0.25rem 2rem;
		padding: 0.75rem 0;
		border-top: 1px solid var(--kit-line);
	}

	dt code {
		font-size: 0.875rem;
	}

	dd {
		margin: 0;
		color: var(--kit-ink-muted);
	}

	@media (max-width: 40rem) {
		dl div {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
