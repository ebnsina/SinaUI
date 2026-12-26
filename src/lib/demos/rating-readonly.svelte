<script lang="ts">
	import { Rating } from '#lib';
</script>

<div class="score">
	<Rating label="Average rating" hideLabel readonly value={4.3} />
	<span aria-hidden="true">4.3</span>
	<span class="count">from 218 readers</span>
</div>

<style>
	.score {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.875rem;
	}

	.count {
		color: var(--kit-ink-muted);
	}
</style>
