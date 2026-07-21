<script lang="ts">
	// Fabric doesn't participate in mesh rules (it's a material choice, not a
	// mesh-visibility one - see $lib/stores/configSelections.svelte.ts), so
	// this reads the raw store directly and passes no `disabledValues`.
	import VariantDrawer from './VariantDrawer.svelte';
	import fabrics from '$lib/data/fabrics.json';
	import { fabricImageUrl } from '$lib/data/fabricImages';
	import { configSelections } from '$lib/stores/configSelections.svelte';
</script>

<VariantDrawer
	title="Fabric"
	sectionLabel="PREMIUM PATTERNS"
	options={fabrics}
	imageUrl={fabricImageUrl}
	getValue={(fabric) => fabric.id}
	selectedValue={configSelections.fabric}
	onSelect={(id) => (configSelections.fabric = id)}
/>
