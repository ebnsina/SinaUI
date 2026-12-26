<script lang="ts">
	import { brand } from '#lib/brand.ts';
	import { skill } from '#lib/docs/markdown.ts';
	import Code from '#lib/site/Code.svelte';
	import Head from '#lib/site/Head.svelte';
	import { link } from '#lib/site/link.ts';

	const prompts = [
		`Read ${brand.site}/llms.txt, then add the Dialog and Menu components.`,
		'Replace our custom dropdown with the Morph select. Keep the same options and form field name.',
		'Check every copied component with only the keyboard, using the keys listed on its docs page.'
	];
</script>

<Head
	title="Use with AI"
	description="Plain-text docs, an agent skill and prompts for adding {brand.name} components with Claude, Codex and similar tools."
/>

<section>
	<h1>Use with AI</h1>
	<p class="lede">Give your coding agent the real docs, so it writes working code and not a guess.</p>
</section>

<section>
	<h2 id="plain-text">Plain-text docs</h2>
	<ul>
		<li><a href={link('/llms.txt')} data-sveltekit-reload>/llms.txt</a> lists every page.</li>
		<li>
			<a href={link('/llms-full.txt')} data-sveltekit-reload>/llms-full.txt</a> has everything in one file.
		</li>
		<li>Add <code>.md</code> to any docs address to get that page as Markdown.</li>
	</ul>
</section>

<section>
	<h2 id="skill">Agent skill</h2>
	<p>
		Save it as <code>.claude/skills/{brand.slug}/SKILL.md</code>, or wherever your
		agent keeps its skills.
	</p>
	<Code lang="text" label="agent skill" code={skill} />
	<p><a href={link('/skill.md')} data-sveltekit-reload>Open the skill as a file</a></p>
</section>

<section>
	<h2 id="prompts">Prompts to start from</h2>
	{#each prompts as prompt, i (prompt)}<Code lang="text" label="prompt {i + 1}" code={prompt} />{/each}
</section>

<style>
	ul {
		display: grid;
		gap: 0.375rem;
		margin: 0;
		padding-left: 1.25rem;
	}

	a {
		color: inherit;
	}

</style>
