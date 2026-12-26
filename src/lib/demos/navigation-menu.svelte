<script lang="ts">
	import {
		BookOpen01Icon,
		Calendar03Icon,
		Location01Icon,
		MapsIcon,
		TelescopeIcon,
		UserGroupIcon
	} from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { NavigationMenu } from '#lib';
</script>

{#snippet book()}<HugeiconsIcon icon={BookOpen01Icon} />{/snippet}
{#snippet sky()}<HugeiconsIcon icon={TelescopeIcon} />{/snippet}
{#snippet map()}<HugeiconsIcon icon={MapsIcon} />{/snippet}
{#snippet group()}<HugeiconsIcon icon={UserGroupIcon} />{/snippet}
{#snippet place()}<HugeiconsIcon icon={Location01Icon} />{/snippet}
{#snippet days()}<HugeiconsIcon icon={Calendar03Icon} />{/snippet}

<NavigationMenu
	label="Library"
	current="/docs/navigation-menu?page=example"
	items={[
		{
			label: 'Collections',
			links: [
				{ label: 'Books', href: '/docs/navigation-menu?page=books', text: 'Read them here or take them home.', icon: book },
				{ label: 'Star charts', href: '/docs/navigation-menu?page=stars', text: 'Drawn over seven centuries.', icon: sky },
				{ label: 'Maps', href: '/docs/navigation-menu?page=maps', text: 'From Córdoba to Samarkand.', icon: map },
				{ label: 'Letters', href: '/docs/navigation-menu?page=letters', text: 'What scholars asked each other.', icon: group }
			]
		},
		{
			label: 'Visit',
			links: [
				{ label: 'Find us', href: '/docs/navigation-menu?page=find-us', text: 'By the river gate.', icon: place },
				{ label: 'Opening hours', href: '/docs/navigation-menu?page=hours', text: 'Every day but Friday morning.', icon: days }
			]
		},
		{ label: 'Lessons', href: '/docs/navigation-menu?page=example' }
	]}
/>
