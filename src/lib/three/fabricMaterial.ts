// ---------------------------------------------------------------------------
// Fabric: loading swatch textures and applying one to every garment mesh.
//
// Fabric is a material/texture concern, completely independent of which
// mesh variant (collar/fit/sleeve/placket) is currently shown - see
// meshVisibility.ts for that side. Keeping them in separate modules (and,
// in ProductViewer.svelte, separate $effects) means switching a mesh
// variant never has to re-touch textures, and vice versa.
// ---------------------------------------------------------------------------

import * as THREE from 'three';
import fabrics from '$lib/data/fabrics.json';
import { fabricImageUrl } from '$lib/data/fabricImages';
import { BUTTON_MESH_NAMES } from './buttonMeshes';

// UV islands are texel-density-matched across meshes (Average Islands Scale
// in Blender), so a single repeat count tiles consistently across the
// torso, sleeves, collar, and fit pieces - if a newly-added mesh looks like
// it's tiling at a different density than the rest, that's almost always a
// Blender UV issue, not something to fix by changing this number per-mesh.
const REPEAT_COUNT = 12;

export interface FabricTextureManager {
	/**
	 * Get the ready-to-use (repeat/color-space/wrap already configured)
	 * texture for a fabric image file, loading and caching it on first use.
	 * Subsequent calls for the same file return the same Texture instance -
	 * switching back to a previously-used fabric is then just a Map lookup,
	 * not a re-fetch/re-decode.
	 */
	textureFor(file: string): THREE.Texture;
}

/** Create a fresh, independent texture cache/loader pair. */
export function createFabricTextureManager(): FabricTextureManager {
	const loader = new THREE.TextureLoader();
	const cache = new Map<string, THREE.Texture>();

	return {
		textureFor(file: string): THREE.Texture {
			let texture = cache.get(file);
			if (!texture) {
				texture = loader.load(fabricImageUrl(file));
				// Color/print textures need sRGB decoding; this is NOT the
				// default for TextureLoader, and forgetting it is the classic
				// "colors look washed out" bug.
				texture.colorSpace = THREE.SRGBColorSpace;
				texture.wrapS = THREE.RepeatWrapping;
				texture.wrapT = THREE.RepeatWrapping;
				texture.repeat.set(REPEAT_COUNT, REPEAT_COUNT);
				cache.set(file, texture);
			}
			return texture;
		}
	};
}

/**
 * Apply the texture for `fabricId` (falling back to the first fabric in
 * fabrics.json if the id is somehow unrecognized) to every mesh's material.
 */
export function applyFabricToMeshes(
	meshesByName: Map<string, THREE.Mesh>,
	fabricId: string,
	textures: FabricTextureManager
): void {
	const fabric = fabrics.find((f) => f.id === fabricId) ?? fabrics[0];
	const texture = textures.textureFor(fabric.file);

	for (const [meshName, mesh] of meshesByName) {
		// Buttons and stitching are their own material concern (a solid color
		// picked in the Buttons drawer - see buttonColorMaterial.ts). Without
		// this skip, the fabric weave would tile across them too.
		if (BUTTON_MESH_NAMES.includes(meshName)) continue;

		const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
		for (const material of materials) {
			const standard = material as THREE.MeshStandardMaterial;
			standard.map = texture;
			standard.needsUpdate = true;
		}
	}
}
