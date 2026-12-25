<script lang="ts">
	import { brand } from '../brand';

	type Props = { title?: string; description: string };
	let { title, description }: Props = $props();
	const full = $derived(title ? `${title} | ${brand.name}` : `${brand.name}: ${brand.tagline}`);
</script>

<svelte:head>
	<title>{full}</title>
	<meta name="description" content={description} />
	<meta property="og:title" content={full} />
	<meta property="og:description" content={description} />
	<meta property="og:type" content="website" />
	<meta name="twitter:card" content="summary" />
</svelte:head>
