<script lang="ts">
	import { Breadcrumb } from '#lib';
</script>

<Breadcrumb
	label="Long path"
	max={3}
	crumbs={[
		{ label: 'Library', href: '/' },
		{ label: 'Baghdad', href: '/docs' },
		{ label: 'Loans', href: '/docs/install' },
		{ label: 'December', href: '/docs/theming' },
		{ label: 'Loan 214', href: '/docs/breadcrumb' }
	]}
/>
