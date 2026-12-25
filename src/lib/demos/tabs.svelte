<script lang="ts">
	import { Tabs } from '#lib';

	const threads = [
		{ value: 'warp', label: 'Warp', text: 'The long threads, held tight on the loom.' },
		{ value: 'weft', label: 'Weft', text: 'The thread that travels across, over and under. It can change color from row to row, so stripes and checks begin here. Pack it close for a heavy cloth, or leave it loose for a light one.' },
		{ value: 'selvedge', label: 'Selvedge', text: 'The finished edge that stops cloth fraying.' }
	];
</script>

<Tabs label="Parts of a cloth" tabs={threads}>
	{#snippet panel(tab)}{tab.text}{/snippet}
</Tabs>
