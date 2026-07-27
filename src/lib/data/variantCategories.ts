// ---------------------------------------------------------------------------
// The mesh-variant categories, assembled from the individual option data
// files.
//
// This replaces the old meshVariants.json, which listed each category's mesh
// names separately from the option files that also named them - two places
// to keep in sync, and a mesh missing from one of them failed silently. Now
// each option file is the single source of truth for its own category, and
// everything that needs "all meshes in this category" derives it here.
//
// A .ts file rather than .json so it can be typed against
// MeshVariantCategory: a category added to the union but forgotten here is a
// compile error rather than a mesh that never shows up.
// ---------------------------------------------------------------------------

import collars from './collars.json';
import fits from './fits.json';
import sleeves from './sleeves.json';
import plackets from './plackets.json';
import buttons from './buttons.json';
import buttonThreads from './buttonThreads.json';
import type { MeshVariantCategory, MeshVariants } from '$lib/types/meshVariants';

export const variantCategories: MeshVariants = {
	collar: collars,
	fit: fits,
	sleeve: sleeves,
	placket: plackets,
	button: buttons,
	buttonThread: buttonThreads
};

/**
 * Every mesh name a category can show, across all its options. Used by the
 * material modules (see $lib/three/buttonMeshes.ts) that need to act on a
 * whole category's meshes regardless of which option is currently selected.
 */
export function categoryMeshNames(category: MeshVariantCategory): string[] {
	return variantCategories[category].flatMap((option) => option.mesh);
}
