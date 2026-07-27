// ---------------------------------------------------------------------------
// Mesh visibility: category variants (collar/fit/sleeve/placket) and
// dependent meshes (no category/drawer of their own - see
// $lib/data/dependentMeshes.ts).
//
// The model ships every variant mesh visible (e.g. both collar1 and
// collar2). Each category in meshVariants.json lists the exact mesh names
// that are its selectable options; only the one matching the current
// (rule-adjusted) selection stays visible, and the rest in that category are
// hidden. An empty/unmatched selection (e.g. collars.json's "No Collar",
// whose mesh is `''`) hides every mesh in that category. Categories with no
// options yet (an empty array in meshVariants.json) are skipped entirely.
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
		const meshNames = meshVariants[category];
		if (meshNames.length === 0) continue;

		const selected = effectiveSelections[category];
		for (const meshName of meshNames) {
			const mesh = meshesByName.get(meshName);
			if (mesh) mesh.visible = meshName === selected;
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
