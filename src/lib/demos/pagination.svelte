<script lang="ts">
	import { Pagination } from '#lib';

	let page = $state(4);
</script>

<Pagination count={12} bind:page />
