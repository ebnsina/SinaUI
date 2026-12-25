<script lang="ts">
	import { Breadcrumb } from '#lib';
</script>

<Breadcrumb
	label="Long path"
	max={3}
	crumbs={[
		{ label: 'Workshop', href: '/' },
		{ label: 'Bukhara', href: '/docs' },
		{ label: 'Orders', href: '/docs/install' },
		{ label: 'December', href: '/docs/theming' },
		{ label: 'Order 214', href: '/docs/breadcrumb' }
	]}
/>
