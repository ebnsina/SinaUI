<script lang="ts">
	import { Carousel } from '#lib';

	const words = [
		{ word: 'Algebra', from: 'al-jabr', meaning: 'putting back together' },
		{ word: 'Zenith', from: 'samt', meaning: 'direction' },
		{ word: 'Cipher', from: 'sifr', meaning: 'empty, zero' }
	];
</script>

<Carousel label="Words from Arabic" items={words} autoplay={5} loop>
	{#snippet slide({ word, from, meaning })}
		<div class="word">
			<strong>{word}</strong>
			<span>from <i>{from}</i>, “{meaning}”</span>
		</div>
	{/snippet}
</Carousel>

<style>
	.word {
		display: grid;
		align-content: center;
		justify-items: center;
		gap: 0.25rem;
		min-height: 12rem;
		border-radius: var(--kit-radius-panel);
		background: var(--kit-fill);
	}

	strong {
		font-size: 1.5rem;
		letter-spacing: -0.02em;
	}

	span {
		color: var(--kit-ink-muted);
	}
</style>
