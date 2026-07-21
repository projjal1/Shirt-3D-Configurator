<script lang="ts">
	// See CollarDrawer.svelte for why selectedValue/disabledValues read from
	// effectiveSelections/disabledOptions rather than the raw store.
	import VariantDrawer from './VariantDrawer.svelte';
	import fits from '$lib/data/fits.json';
	import { fitImageUrl } from '$lib/data/fitImages';
	import {
		configSelections,
		effectiveSelections,
		disabledOptions
	} from '$lib/stores/configSelections.svelte';
</script>

<VariantDrawer
	title="Fit"
	sectionLabel="FIT STYLES"
	options={fits}
	imageUrl={fitImageUrl}
	getValue={(fit) => fit.mesh as string}
	selectedValue={effectiveSelections.fit}
	disabledValues={disabledOptions.fit}
	onSelect={(mesh) => (configSelections.fit = mesh)}
/>
