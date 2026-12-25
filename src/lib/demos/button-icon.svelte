<script lang="ts">
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Add01Icon } from '@hugeicons/core-free-icons';
	import { Button } from '#lib';
</script>

<Button variant="outline">
	<HugeiconsIcon icon={Add01Icon} size={18} />
	Add a chapter
</Button>
<Button variant="outline" square aria-label="Add a chapter">
	<HugeiconsIcon icon={Add01Icon} size={18} />
</Button>
