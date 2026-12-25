<script lang="ts">
	import { AvatarGroup, Skeleton } from '#lib';

	let loading = $state(true);
</script>

<div>
	<Skeleton {loading} picture lines={3}>
		<article>
			<AvatarGroup label="Weaver" people={[{ name: 'Leyla Karimova' }]} />
			<p><strong>Leyla Karimova</strong><br />Finished the medallion last night.<br />Starts the border on Monday.</p>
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
