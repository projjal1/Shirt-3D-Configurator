// ---------------------------------------------------------------------------
// The button/thread meshes, grouped by which color drawer drives them.
//
// Lives in its own module because both sides of the material split need it
// and neither should import the other:
//   - buttonColorMaterial.ts colors each group from its own drawer
//   - fabricMaterial.ts skips all of them, so the garment weave never tiles
//     across the buttons and stitching
//
// Color and shape are separate concerns here. `button` and `buttonThread`
// ARE mesh-variant categories (see meshVariants.json) - which shape is shown
// is the visibility engine's job - while the groups below say what color
// whichever shape is shown gets painted. So each group takes its mesh list
// from meshVariants.json rather than naming meshes itself: adding a second
// button shape later then needs no change here, its color follows
// automatically. `buttonholeThread` has no shape variants, so it names its
// mesh directly.
// ---------------------------------------------------------------------------

import meshVariantsData from '$lib/data/meshVariants.json';
import type { MeshVariants } from '$lib/types/meshVariants';

const meshVariants = meshVariantsData as MeshVariants;

/**
 * One independently-colorable group. The key doubles as the field name in
 * configSelections (see configSelections.svelte.ts) and as the Sidebar panel
 * id, so the three stay in sync by construction.
 */
export type ButtonColorGroup = 'buttonColor' | 'buttonholeThreadColor' | 'buttonThreadColor';

export interface ButtonColorGroupDef {
	/** Drawer header + Sidebar label. */
	label: string;
	/** Small label above the swatch grid. */
	sectionLabel: string;
	/**
	 * Exact .glb node names this group colors. Where the group corresponds to
	 * a mesh-variant category, this is every variant in it - the ones not
	 * currently selected are hidden anyway, so coloring them all costs
	 * nothing and means a newly-added variant is never missed.
	 */
	meshes: string[];
	/**
	 * Surface finish for this group. Buttons are moulded plastic (a soft
	 * sheen); thread is matte fibre - see buttonColorMaterial.ts for why
	 * these have to be set at all rather than inherited from the .glb.
	 */
	roughness: number;
}

export const BUTTON_COLOR_GROUPS: Record<ButtonColorGroup, ButtonColorGroupDef> = {
	buttonColor: {
		label: 'Buttons',
		sectionLabel: 'BUTTON COLOR',
		meshes: meshVariants.button,
		roughness: 0.4
	},
	buttonholeThreadColor: {
		label: 'Hole Thread',
		sectionLabel: 'BUTTONHOLE THREAD COLOR',
		meshes: ['buttonholethread'],
		roughness: 0.75
	},
	buttonThreadColor: {
		label: 'Btn Thread',
		sectionLabel: 'BUTTON THREAD COLOR',
		meshes: meshVariants.buttonThread,
		roughness: 0.75
	}
};

export const BUTTON_COLOR_GROUP_IDS = Object.keys(BUTTON_COLOR_GROUPS) as ButtonColorGroup[];

/** Every mesh across all groups - what fabricMaterial.ts skips. */
export const BUTTON_MESH_NAMES = BUTTON_COLOR_GROUP_IDS.flatMap(
	(group) => BUTTON_COLOR_GROUPS[group].meshes
);
