// ---------------------------------------------------------------------------
// Button color: a solid color applied to the button/thread meshes, the same
// way fabricMaterial.ts applies a texture to the garment meshes - a material
// property, independent of mesh visibility. See fabricMaterial.ts's header
// comment for why this is its own module/effect rather than folded into
// mesh-visibility logic.
//
// These 3 meshes aren't a mesh-variant "category" (meshVariants.json) -
// there's nothing to show/hide between them, they're always all present.
// The color choice is a material change only, so the mesh names are listed
// directly here rather than routed through meshVariants.json/the rules
// engine (which are both about visibility, not color).
// ---------------------------------------------------------------------------

import * as THREE from 'three';
import buttonColors from '$lib/data/buttonColors.json';

const BUTTON_MESH_NAMES = ['cylinderbutton', 'buttonholethread', 'buttonthread1'];

/**
 * Set the color of every button/thread mesh's existing material(s) to match
 * `colorId` (falling back to the first color in buttonColors.json if
 * unrecognized). Mutates each mesh's own material in place - same approach
 * fabricMaterial.ts uses for the texture map - so whatever roughness/
 * metalness the artist set in Blender for these parts is preserved.
 */
export function applyButtonColorToMeshes(
	meshesByName: Map<string, THREE.Mesh>,
	colorId: string
): void {
	const option = buttonColors.find((c) => c.id === colorId) ?? buttonColors[0];

	for (const meshName of BUTTON_MESH_NAMES) {
		const mesh = meshesByName.get(meshName);
		if (!mesh) continue;

		const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
		for (const material of materials) {
			const standard = material as THREE.MeshStandardMaterial;
			standard.color.set(option.color);
			standard.needsUpdate = true;
		}
	}
}
