<script lang="ts">
	import { NumberField, SegmentedControl, Switch, Tabs } from '#lib';
	import Code from './Code.svelte';
	import { theme } from './theme.svelte.ts';

	const parts = [
		{ value: 'plate', label: 'Plate', text: 'A flat disc, engraved for one latitude.' },
		{ value: 'rete', label: 'Rete', text: 'A pierced map of the stars that turns over the plate. Each pointer is one bright star.' },
		{ value: 'alidade', label: 'Alidade', text: 'A ruler on the back, for sighting a star.' }
	];
	let slow = $state(false);
	let copies = $state<number | null>(12);

	const keys = [
		{ key: 'Tab', label: 'Tab' },
		{ key: 'ArrowLeft', label: '←' },
		{ key: 'ArrowRight', label: '→' },
		{ key: 'Home', label: 'Home' },
		{ key: 'End', label: 'End' }
	];
	let pressed = $state<string>();
	let script = $state<string | null>('naskh');

	let numbers = $state(true);
	const code = $derived(
		`<script>\n\tlet numbers = $state(${numbers});\n</` +
			`script>\n\n<Switch label="Page numbers"\n\tbind:checked={numbers} />`
	);
</script>

<svelte:window
	onkeydown={(event) => (pressed = event.key)}
	onkeyup={() => (pressed = undefined)}
	onblur={() => (pressed = undefined)}
/>

<ul class="reasons">
	<li class="wide">
		<h3>Motion shows what changed</h3>
		<p>The mark travels, numbers turn, and nothing moves just to look lively.</p>
		<div class={['try', { slow }]}>
			<Tabs label="Parts of an astrolabe" tabs={parts}>
				{#snippet panel(tab)}{tab.text}{/snippet}
			</Tabs>
			<div class="row">
				<NumberField label="Copies" min={1} max={99} bind:value={copies} />
				<Switch label="Slow it down" bind:checked={slow} />
			</div>
		</div>
	</li>
	<li>
		<h3>Keyboards don’t wait</h3>
		<p>Pick a script, then use your arrow keys. The change is instant, however fast you go.</p>
		<div class="try">
			<SegmentedControl
				label="Script"
				options={[
					{ value: 'kufic', label: 'Kufic' },
					{ value: 'naskh', label: 'Naskh' },
					{ value: 'thuluth', label: 'Thuluth' }
				]}
				bind:value={script}
			/>
			<div class="keys" aria-hidden="true">
				{#each keys as { key, label } (key)}
					<kbd class={{ down: pressed === key }}>{label}</kbd>
				{/each}
			</div>
		</div>
	</li>
	<li>
		<h3>One place to set the look</h3>
		<p>Colors, corners and speed live in one stylesheet. Try it: this changes the whole site.</p>
		<div class="try">
			<SegmentedControl
				label="Color"
				options={[
					{ value: '', label: 'Plain' },
					{ value: 'blue', label: 'Blue' },
					{ value: 'pink', label: 'Pink' },
					{ value: 'lime', label: 'Lime' }
				]}
				bind:value={() => theme.accent, (next) => ((theme.accent = next ?? ''), theme.saveAccent())}
			/>
			<SegmentedControl
				label="Corners"
				options={[
					{ value: '0', label: 'Square' },
					{ value: '8', label: 'Soft' },
					{ value: '20', label: 'Full' }
				]}
				bind:value={() => theme.radius, (next) => ((theme.radius = next ?? '0'), theme.saveRadius())}
			/>
			<SegmentedControl
				label="Appearance"
				options={[
					{ value: 'system', label: 'System' },
					{ value: 'light', label: 'Light' },
					{ value: 'dark', label: 'Dark' }
				]}
				bind:value={() => theme.mode, (next) => ((theme.mode = next ?? 'system'), theme.saveMode())}
			/>
		</div>
	</li>
	<li class="wide">
		<h3>The code is yours</h3>
		<p>Copy one Svelte file, then read it and change it. Values use Svelte’s own <code>bind:</code>.</p>
		<div class="try pair">
			<Switch label="Page numbers" bind:checked={numbers} />
			<Code label="switch example" {code} />
		</div>
	</li>
</ul>

<style>
	.reasons {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 1rem;
		margin: 2.5rem 0 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		flex-direction: column;
		grid-column: span 2;
		min-width: 0;
		padding: 1.5rem;
		border: 1px solid var(--kit-line);
		border-radius: var(--kit-radius-panel);
		background: var(--kit-surface);
	}

	.wide {
		grid-column: span 3;
	}

	h3 {
		margin: 0;
		font-size: 1.125rem;
		font-weight: 600;
		letter-spacing: -0.014em;
	}

	p {
		max-width: 52ch;
		margin: 0.375rem 0 0;
		color: var(--kit-ink-muted);
	}

	.try {
		display: grid;
		flex: 1;
		align-content: end;
		justify-items: start;
		gap: 1.25rem;
		min-width: 0;
		padding-top: 1.75rem;
	}

	.slow {
		--kit-press: 0.8s;
		--kit-fast: 1.2s;
		--kit-base: 1.8s;
		--kit-slow: 2.4s;
		--kit-settle: 3s;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		justify-content: space-between;
		gap: 1rem 2rem;
		width: 100%;
	}

	/* Beside a field, the switch sits level with its box, not its label. */
	.row > :global(:last-child) {
		min-height: var(--kit-height);
	}

	.keys {
		display: flex;
		flex-wrap: wrap;
		gap: 0.375rem;
	}

	kbd {
		display: grid;
		place-items: center;
		box-sizing: border-box;
		min-width: 2.5rem;
		height: 2.5rem;
		padding: 0 0.625rem;
		border: 1px solid var(--kit-line);
		border-bottom-width: 3px;
		border-radius: var(--kit-radius-small);
		color: var(--kit-ink-muted);
		font: inherit;
		font-size: 0.8125rem;
	}

	.down {
		border-color: var(--kit-accent-edge);
		background: var(--kit-accent);
		color: var(--kit-on-accent);
	}

	.pair {
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		align-content: center;
		gap: 1.5rem 2.5rem;
	}

	.pair > :global(.code) {
		width: 100%;
	}

	@media (max-width: 60rem) {
		li,
		.wide {
			grid-column: 1 / -1;
		}
	}

	@media (max-width: 40rem) {
		.pair {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
