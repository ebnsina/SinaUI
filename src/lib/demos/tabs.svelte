<script lang="ts">
	import { Tabs } from '#lib';

	const parts = [
		{ value: 'plate', label: 'Plate', text: 'A flat disc, engraved for one latitude.' },
		{ value: 'rete', label: 'Rete', text: 'A pierced map of the stars that turns over the plate. Each pointer is one bright star, so you line it up with the sky and read the hour. It is cut away as much as it can be, so the lines underneath stay easy to read.' },
		{ value: 'alidade', label: 'Alidade', text: 'A ruler on the back, for sighting a star.' }
	];
</script>

<Tabs label="Parts of an astrolabe" tabs={parts}>
	{#snippet panel(tab)}{tab.text}{/snippet}
</Tabs>
