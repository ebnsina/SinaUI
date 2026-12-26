<script lang="ts">
	import { Bookmark02Icon, FavouriteIcon, PinIcon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Toggle } from '#lib';
</script>

{#snippet save()}<HugeiconsIcon icon={Bookmark02Icon} size={18} />{/snippet}
{#snippet like()}<HugeiconsIcon icon={FavouriteIcon} size={18} />{/snippet}
{#snippet pin()}<HugeiconsIcon icon={PinIcon} size={18} />{/snippet}

<Toggle label="Save" icon={save} hideLabel />
<Toggle label="Like" icon={like} hideLabel pressed />
<Toggle label="Pin" icon={pin} hideLabel />
