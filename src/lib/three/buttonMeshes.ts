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
// ARE mesh-variant categories (see $lib/data/variantCategories.ts) - which
// shape is shown is the visibility engine's job - while the groups below say
// what color whichever shape is shown gets painted. So each group takes its
// mesh list from its category rather than naming meshes itself: adding a
// second button shape later then needs no change here, its color follows
// automatically. `buttonholeThread` has no shape variants, so it names its
// meshes directly.
// ---------------------------------------------------------------------------

import { categoryMeshNames } from '$lib/data/variantCategories';
import buttonColors from '$lib/data/buttonColors.json';
import threadColors from '$lib/data/threadColors.json';

/** One swatch in a group's palette - a CSS color plus its drawer copy. */
export interface ButtonColorOption {
	id: string;
	name: string;
	color: string;
	description: string;
	// Structurally compatible with VariantDrawer's VariantOption, which is
	// generic over the option shape and so carries an index signature.
	[key: string]: unknown;
}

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
	/**
	 * The swatches this group's drawer offers. Buttons and thread get
	 * different palettes, and deliberately non-overlapping ones: the thread
	 * range is the conventional one (neutrals from white to black, plus
	 * navy/sky/burgundy/tan/forest), so the button range is picked to sit
	 * against it - warm, mid-value and off-hue - rather than repeating those
	 * same colors under different names. A button and its stitching should
	 * read as two things. The two thread groups deliberately share one
	 * palette: they're the same thread on a real shirt, and they're still
	 * chosen independently because each has its own store field. Split
	 * threadColors.json in two if they ever need to diverge.
	 */
	palette: ButtonColorOption[];
}

export const BUTTON_COLOR_GROUPS: Record<ButtonColorGroup, ButtonColorGroupDef> = {
	buttonColor: {
		label: 'Buttons',
		sectionLabel: 'BUTTON COLOR',
		meshes: categoryMeshNames('button'),
		roughness: 0.4,
		palette: buttonColors
	},
	buttonholeThreadColor: {
		label: 'Hole Thread',
		sectionLabel: 'BUTTONHOLE THREAD COLOR',
		meshes: ['buttonholethread', 'CollarButtonHole'],
		roughness: 0.75,
		palette: threadColors
	},
	buttonThreadColor: {
		label: 'Btn Thread',
		sectionLabel: 'BUTTON THREAD COLOR',
		meshes: categoryMeshNames('buttonThread'),
		roughness: 0.75,
		palette: threadColors
	}
};

export const BUTTON_COLOR_GROUP_IDS = Object.keys(BUTTON_COLOR_GROUPS) as ButtonColorGroup[];

/** Every mesh across all groups - what fabricMaterial.ts skips. */
export const BUTTON_MESH_NAMES = BUTTON_COLOR_GROUP_IDS.flatMap(
	(group) => BUTTON_COLOR_GROUPS[group].meshes
);
