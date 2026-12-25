<script lang="ts">
	import { AvatarGroup } from '#lib';

	const people = [
		{ name: 'Ibn al-Haytham', src: '/photos/valley.jpg' },
		{ name: 'Al-Jazari', src: '/photos/tree.jpg' },
		{ name: 'Jabir ibn Hayyan' }
	];
</script>

<AvatarGroup label="Small" {people} size="small" />
<AvatarGroup label="Medium" {people} />
<AvatarGroup label="Large" {people} size="large" />
