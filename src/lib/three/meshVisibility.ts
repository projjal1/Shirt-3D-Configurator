// ---------------------------------------------------------------------------
// Mesh visibility: category variants (collar/fit/sleeve/placket) and
// dependent meshes (no category/drawer of their own - see
// $lib/data/dependentMeshes.ts).
//
// The model ships every variant mesh visible (e.g. both classic and
// semispread). Each category (see $lib/data/variantCategories.ts) lists its
// selectable options; only the meshes belonging to the option matching the
// current (rule-adjusted) selection stay visible, and every other mesh in
// that category is hidden.
//
// Selections are matched by option ID, not mesh name - an option can own
// several meshes that always appear together (see MeshVariantOption). An
// unmatched selection, or an option with an empty `mesh` array (e.g.
// plackets.json's "No Placket"), hides everything in the category.
//
// Dependent meshes have no category to give them a "natural" state, so they
// default to hidden and are shown only when a mesh rule's `showMeshes`
// includes them (see $lib/rules/resolveMeshRules.ts).
//
// "Rule-adjusted" selection, not the user's raw pick, is what this reads -
// see $lib/rules/resolveMeshRules.ts and $lib/stores/configSelections.svelte.ts
// for how a mesh compatibility rule can override what's effectively selected
// without touching what the user actually clicked.
// ---------------------------------------------------------------------------

import type * as THREE from 'three';
import type { MeshVariantCategory, MeshVariants } from '$lib/types/meshVariants';

export function applyMeshVisibility(
	meshesByName: Map<string, THREE.Mesh>,
	meshVariants: MeshVariants,
	effectiveSelections: Record<MeshVariantCategory, string>,
	dependentMeshes: string[],
	extraVisibleMeshes: Set<string>,
	extraHiddenMeshes: Set<string>
): void {
	for (const category of Object.keys(meshVariants) as MeshVariantCategory[]) {
		const selected = effectiveSelections[category];

		for (const option of meshVariants[category]) {
			const isSelected = option.id === selected;
			for (const meshName of option.mesh) {
				const mesh = meshesByName.get(meshName);
				if (mesh) mesh.visible = isSelected;
			}
		}
	}

	// Dependent meshes have no category loop to set them above, so they need
	// an explicit default: hidden unless a matching rule's `showMeshes`
	// currently includes them.
	for (const meshName of dependentMeshes) {
		const mesh = meshesByName.get(meshName);
		if (mesh) mesh.visible = extraVisibleMeshes.has(meshName);
	}

	// A rule's `hideMeshes` can hide a mesh outright, independent of
	// everything above (category logic or a dependent mesh's own
	// showMeshes) - applied last so it always wins.
	for (const meshName of extraHiddenMeshes) {
		const mesh = meshesByName.get(meshName);
		if (mesh) mesh.visible = false;
	}
}
