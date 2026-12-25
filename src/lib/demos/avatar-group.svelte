<script lang="ts">
	import { AvatarGroup } from '#lib';

	const people = [
		{ name: 'Ibn al-Haytham', src: '/photos/valley.jpg' },
		{ name: 'Al-Ijliyya', src: '/photos/forest.jpg' },
		{ name: 'Al-Jazari', src: '/photos/tree.jpg' },
		{ name: 'Jabir ibn Hayyan' },
		{ name: 'Al-Biruni' },
		{ name: 'Ibn Sina' },
		{ name: 'Thabit ibn Qurra' }
	];
	let count = $state(6);
</script>

<AvatarGroup label="Scholars" people={people.slice(0, count)} />
<div>
	<button
		type="button"
		class="kit-button small"
		disabled={count === people.length}
		onclick={() => count++}
	>
		Add a scholar
	</button>
	<button type="button" class="kit-button small" disabled={count === 1} onclick={() => count--}>
		Remove one
	</button>
</div>

<style>
	div {
		display: flex;
		gap: 0.5rem;
	}
</style>
