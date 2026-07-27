<script lang="ts">
	// See CollarDrawer.svelte for why selectedValue/disabledValues read from
	// effectiveSelections/disabledOptions rather than the raw store.
	import VariantDrawer from './VariantDrawer.svelte';
	import plackets from '$lib/data/plackets.json';
	import { placketImageUrl } from '$lib/data/placketImages';
	import {
		configSelections,
		effectiveSelections,
		disabledOptions
	} from '$lib/stores/configSelections.svelte';
</script>

<VariantDrawer
	title="Placket"
	sectionLabel="PLACKET STYLES"
	options={plackets}
	imageUrl={placketImageUrl}
	getValue={(placket) => placket.mesh as string}
	selectedValue={effectiveSelections.placket}
	disabledValues={disabledOptions.placket}
	onSelect={(mesh) => (configSelections.placket = mesh)}
/>
