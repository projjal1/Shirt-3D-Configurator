// ---------------------------------------------------------------------------
// Mesh variant visibility: collar/fit/sleeve/details.
//
// The model ships every variant mesh visible (e.g. both collar1 and
// collar2). Each category in meshVariants.json lists the exact mesh names
// that are its selectable options; only the one matching the current
// (rule-adjusted) selection stays visible, and the rest in that category are
// hidden. An empty/unmatched selection (e.g. collars.json's "No Collar",
// whose mesh is `''`) hides every mesh in that category. Categories with no
// options yet (an empty array in meshVariants.json) are skipped entirely.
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
	extraHiddenMeshes: Set<string>
): void {
	for (const category of Object.keys(meshVariants) as MeshVariantCategory[]) {
		const meshNames = meshVariants[category];
		if (meshNames.length === 0) continue;

		const selected = effectiveSelections[category];
		for (const meshName of meshNames) {
			const mesh = meshesByName.get(meshName);
			if (mesh) mesh.visible = meshName === selected;
		}
	}

	// A rule's `hideMeshes` can hide a mesh outright, independent of category
	// logic (e.g. a decorative/accessory mesh not tied to any drawer at all).
	// Applied last so it always wins over whatever the category loop above
	// just decided.
	for (const meshName of extraHiddenMeshes) {
		const mesh = meshesByName.get(meshName);
		if (mesh) mesh.visible = false;
	}
}
