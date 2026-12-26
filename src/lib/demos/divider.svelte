<script lang="ts">
	import { Button, Divider } from '#lib';
</script>

<div class="ways">
	<Button>Continue with email</Button>
	<Divider label="or" />
	<Button variant="outline">Use a library card</Button>
</div>

<style>
	.ways {
		display: grid;
		gap: 1rem;
		width: min(18rem, 100%);
	}
</style>
