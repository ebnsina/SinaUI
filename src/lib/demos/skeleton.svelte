<script lang="ts">
	import { AvatarGroup, Skeleton } from '#lib';

	let loading = $state(true);
</script>

<div>
	<Skeleton {loading} picture lines={3}>
		<article>
			<AvatarGroup label="Scholar" people={[{ name: 'Ibn al-Haytham' }]} />
			<p><strong>Ibn al-Haytham</strong><br />Finished the sixth book last night.<br />Starts the seventh on Monday.</p>
		</article>
	</Skeleton>
</div>
<button type="button" class="kit-button small" onclick={() => (loading = !loading)}>
	{loading ? 'Finish loading' : 'Load again'}
</button>

<style>
	div {
		width: 100%;
		max-width: 20rem;
	}

	article {
		display: flex;
		gap: 0.875rem;
	}

	p {
		margin: 0;
		font-size: 0.875rem;
		line-height: 1.5rem;
	}
</style>
