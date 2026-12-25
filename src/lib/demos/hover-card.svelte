<script lang="ts">
	import { HoverCard } from '#lib';
</script>

<p>
	Woven by
	<HoverCard href="/docs">
		Leyla Karimova
		{#snippet card()}
			<strong>Leyla Karimova</strong>
			<span>Weaves in Bukhara. Known for stars with sixteen points.</span>
			<small>42 rugs since 2009</small>
		{/snippet}
	</HoverCard>
	over nine weeks.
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
