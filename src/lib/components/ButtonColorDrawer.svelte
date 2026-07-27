<script lang="ts">
	// Like FabricDrawer: a material choice, not a mesh-visibility category, so
	// it reads/writes the raw store directly (no effectiveSelections/
	// disabledOptions - those only apply to rule-driven mesh categories).
	// Uses VariantDrawer's swatchColor mode (solid-color circles) instead of
	// imageUrl (pictured swatches) - see buttonColors.json for the palette.
	import VariantDrawer from './VariantDrawer.svelte';
	import buttonColors from '$lib/data/buttonColors.json';
	import { configSelections } from '$lib/stores/configSelections.svelte';
</script>

<VariantDrawer
	title="Button Color"
	sectionLabel="BUTTON & THREAD COLOR"
	options={buttonColors}
	swatchColor={(option) => option.color as string}
	getValue={(option) => option.id}
	selectedValue={configSelections.buttonColor}
	onSelect={(id) => (configSelections.buttonColor = id)}
/>
