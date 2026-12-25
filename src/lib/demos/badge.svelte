<script lang="ts">
	import { Badge } from '#lib';

	const stages = [
		{ label: 'Draft' },
		{ label: 'Being copied', dot: 'live' },
		{ label: 'Drying', tone: 'info' },
		{ label: 'Ready', tone: 'success' }
	] as const;
	let stage = $state(1);
</script>

<Badge {...stages[stage]} />
<button
	type="button"
	class="kit-button small"
	onclick={() => (stage = (stage + 1) % stages.length)}
>
	Next stage
</button>
