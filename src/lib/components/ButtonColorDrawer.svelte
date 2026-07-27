<script lang="ts">
	// Like FabricDrawer: a material choice, not a mesh-visibility category, so
	// it reads/writes the raw store directly (no effectiveSelections/
	// disabledOptions - those only apply to rule-driven mesh categories).
	// Uses VariantDrawer's swatchColor mode (solid-color circles) instead of
	// imageUrl (pictured swatches) - see buttonColors.json for the palette.
	//
	// One component serves all three button-color groups rather than three
	// near-identical wrappers: the group id is both the store field name and
	// the key into BUTTON_COLOR_GROUPS, so title/section label/target meshes
	// all follow from it.
	import VariantDrawer from './VariantDrawer.svelte';
	import buttonColors from '$lib/data/buttonColors.json';
	import { configSelections } from '$lib/stores/configSelections.svelte';
	import { BUTTON_COLOR_GROUPS, type ButtonColorGroup } from '$lib/three/buttonMeshes';

	interface Props {
		group: ButtonColorGroup;
	}

	let { group }: Props = $props();

	const def = $derived(BUTTON_COLOR_GROUPS[group]);
</script>

<VariantDrawer
	title={def.label}
	sectionLabel={def.sectionLabel}
	options={buttonColors}
	swatchColor={(option) => option.color as string}
	getValue={(option) => option.id}
	selectedValue={configSelections[group]}
	onSelect={(id) => (configSelections[group] = id)}
/>
