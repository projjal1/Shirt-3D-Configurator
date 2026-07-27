// ---------------------------------------------------------------------------
// Button color: a solid color applied to the button/thread meshes, the same
// way fabricMaterial.ts applies a texture to the garment meshes - a material
// property, independent of mesh visibility. See fabricMaterial.ts's header
// comment for why this is its own module/effect rather than folded into
// mesh-visibility logic.
//
// The button, the buttonhole thread and the button thread are each their own
// group with their own drawer, so they can be colored independently - see
// buttonMeshes.ts for the group definitions (which also feed the Sidebar and
// the store field names).
// ---------------------------------------------------------------------------

import * as THREE from 'three';
import buttonColors from '$lib/data/buttonColors.json';
import {
	BUTTON_COLOR_GROUPS,
	BUTTON_COLOR_GROUP_IDS,
	type ButtonColorGroup
} from './buttonMeshes';

// These meshes' materials were exported from Blender with no
// pbrMetallicRoughness block at all. Per the glTF spec that means the
// defaults apply - and the default metallicFactor is 1.0, i.e. fully
// metallic. A fully-metallic surface has no diffuse response, so its
// baseColor only tints reflections: under this scene's ambient + two
// directional lights that reads as flat grey no matter what color is set,
// which is exactly the "buttons look grey" symptom.
//
// So the color pass also has to force these into dielectric (non-metal)
// territory, and set a sensible roughness per group. Fixing it in the .glb
// would be the tidier home for it, but doing it here means the drawers stay
// correct regardless of how the model is re-exported.
const BUTTON_METALNESS = 0;

/**
 * Set each group's meshes to the color it currently has selected. `colors`
 * is a plain snapshot keyed by group id (NOT the live reactive store - see
 * ProductViewer.svelte's snapshot comment for why that distinction matters).
 * An unrecognized color id falls back to the first entry in buttonColors.json.
 */
export function applyButtonColorsToMeshes(
	meshesByName: Map<string, THREE.Mesh>,
	colors: Record<ButtonColorGroup, string>
): void {
	for (const group of BUTTON_COLOR_GROUP_IDS) {
		const def = BUTTON_COLOR_GROUPS[group];
		const option = buttonColors.find((c) => c.id === colors[group]) ?? buttonColors[0];

		for (const meshName of def.meshes) {
			const mesh = meshesByName.get(meshName);
			if (!mesh) continue;

			const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
			for (const material of materials) {
				const standard = material as THREE.MeshStandardMaterial;
				standard.color.set(option.color);
				standard.metalness = BUTTON_METALNESS;
				standard.roughness = def.roughness;
				// The garment texture must not multiply into these - see
				// fabricMaterial.ts, which skips them. Clearing map here too
				// covers anything the .glb itself shipped with.
				standard.map = null;
				standard.needsUpdate = true;
			}
		}
	}
}
