<script lang="ts">
	import { Rating } from '#lib';

	let score = $state<number | null>(4);
</script>

<Rating label="How was the book?" bind:value={score} />
