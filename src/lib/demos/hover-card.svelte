<script lang="ts">
	import { HoverCard } from '#lib';
</script>

<p>
	Written by
	<HoverCard href="/docs">
		Ibn al-Haytham
		{#snippet card()}
			<strong>Ibn al-Haytham</strong>
			<span>Studied light in Cairo, and proved his ideas by testing them.</span>
			<small>Born in Basra, around 965</small>
		{/snippet}
	</HoverCard>
	over about ten years.
</p>

<style>
	p {
		margin: 0;
	}

	strong {
		display: block;
		font-size: 0.9375rem;
	}

	span,
	small {
		display: block;
		margin-top: 0.25rem;
		color: var(--kit-ink-muted);
		font-size: 0.875rem;
	}

	small {
		margin-top: 0.75rem;
		font-size: 0.8125rem;
	}
</style>
