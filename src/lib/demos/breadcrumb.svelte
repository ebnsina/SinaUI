<script lang="ts">
	import { Breadcrumb } from '#lib';

	const path = [
		{ label: 'Patterns', href: '/docs' },
		{ label: 'Stars', href: '/docs/install' },
		{ label: 'Eight-point star', href: '/docs/breadcrumb' }
	];
	let depth = $state(3);
</script>

<Breadcrumb crumbs={path.slice(0, depth)} />
<button
	type="button"
	class="kit-button small"
	onclick={() => (depth = depth === path.length ? 1 : depth + 1)}
>
	{depth === path.length ? 'Back to the top' : `Open ${path[depth].label.toLowerCase()}`}
</button>
