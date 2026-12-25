<script lang="ts">
	import { AvatarGroup } from '#lib';

	const people = [
		{ name: 'Leyla Karimova', src: '/people/leyla.svg' },
		{ name: 'Amina Rahman', src: '/people/amina.svg' },
		{ name: 'Yusuf Demir', src: '/people/yusuf.svg' },
		{ name: 'Zahra Haddad' },
		{ name: 'Idris Khan' },
		{ name: 'Farah Aziz' },
		{ name: 'Omar Said' }
	];
	let count = $state(6);
</script>

<AvatarGroup label="Weavers" people={people.slice(0, count)} />
<div>
	<button
		type="button"
		class="kit-button small"
		disabled={count === people.length}
		onclick={() => count++}
	>
		Add a weaver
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
