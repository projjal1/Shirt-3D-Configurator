<script lang="ts">
	// See CollarDrawer.svelte for why selectedValue/disabledValues read from
	// effectiveSelections/disabledOptions rather than the raw store.
	import VariantDrawer from './VariantDrawer.svelte';
	import sleeves from '$lib/data/sleeves.json';
	import { sleeveImageUrl } from '$lib/data/sleeveImages';
	import {
		configSelections,
		effectiveSelections,
		disabledOptions
	} from '$lib/stores/configSelections.svelte';
</script>

<VariantDrawer
	title="Sleeve"
	sectionLabel="SLEEVE STYLES"
	options={sleeves}
	imageUrl={sleeveImageUrl}
	getValue={(sleeve) => sleeve.mesh as string}
	selectedValue={effectiveSelections.sleeve}
	disabledValues={disabledOptions.sleeve}
	onSelect={(mesh) => (configSelections.sleeve = mesh)}
/>
