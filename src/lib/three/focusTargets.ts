// ---------------------------------------------------------------------------
// Which part of the garment the camera should frame for a given drawer.
//
// Some drawers are about a detail that's a few pixels across at the default
// framing - you can't judge a button colour or a collar shape without getting
// closer, and expecting the user to find it by hand first is busywork. Others
// (fabric, fit, sleeve) are about the garment as a whole and read best from
// the opening view.
//
// This is the whole list of the former. A panel not named here means "no
// particular part" - ProductViewer takes that as the cue to zoom back out.
// ---------------------------------------------------------------------------

import type { MeshVariantCategory } from '$lib/types/meshVariants';
import { categoryMeshNames } from '$lib/data/variantCategories';
import {
	BUTTON_COLOR_GROUPS,
	BUTTON_COLOR_GROUP_IDS,
	type ButtonColorGroup
} from './buttonMeshes';

/**
 * Mesh-variant categories worth framing up close. Sleeve and fit are
 * deliberately absent: they change the garment's silhouette, which is
 * exactly what a close-up hides.
 */
const FOCUSED_CATEGORIES: MeshVariantCategory[] = ['collar', 'placket'];

/**
 * The meshes a panel wants framed, or undefined if it has no particular
 * subject. Panel ids are the sidebar's (see Sidebar.svelte); for the
 * button/thread groups they're the group ids themselves, which is why this
 * can key straight into BUTTON_COLOR_GROUPS.
 *
 * Every candidate mesh is returned, including hidden variants - the caller
 * measures only the visible ones, so the currently-selected collar is framed
 * without this needing to know which one that is.
 */
export function focusMeshesForPanel(panelId: string): string[] | undefined {
	if (BUTTON_COLOR_GROUP_IDS.includes(panelId as ButtonColorGroup)) {
		return BUTTON_COLOR_GROUPS[panelId as ButtonColorGroup].meshes;
	}
	if (FOCUSED_CATEGORIES.includes(panelId as MeshVariantCategory)) {
		return categoryMeshNames(panelId as MeshVariantCategory);
	}
	return undefined;
}
