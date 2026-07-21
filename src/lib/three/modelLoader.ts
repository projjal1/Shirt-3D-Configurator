// ---------------------------------------------------------------------------
// Loading the garment .glb.
//
// Kept separate from ProductViewer.svelte so the "how do we get a usable
// Three.js scene out of the model file" concern can be read/changed on its
// own - e.g. swapping compression schemes, adding a loading-progress
// callback, or pointing at a different model entirely, without touching any
// rendering or selection logic.
// ---------------------------------------------------------------------------

import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import * as THREE from 'three';

/** Where the Draco decoder files live - see static/draco/ and the README. */
const DRACO_DECODER_PATH = '/draco/';

export interface LoadedGarment {
	/** The model's root, already containing every mesh (visible or not). */
	scene: THREE.Group;
	/**
	 * Every mesh in the model, keyed by its exact name from the .glb (e.g.
	 * "collar1"). Built once here so nothing downstream needs to repeatedly
	 * walk the scene graph to find the same handful of meshes.
	 */
	meshesByName: Map<string, THREE.Mesh>;
}

/**
 * Load `url` as a glTF/.glb model.
 *
 * The model is exported with Draco geometry compression
 * (`KHR_draco_mesh_compression`, currently marked `extensionsRequired` in
 * the file), so GLTFLoader needs a DRACOLoader attached or it can't decode
 * the geometry at all - the load would otherwise fail outright, not just
 * look wrong. The decoder itself (a separate .wasm + .js bundle three.js
 * ships) is copied into static/draco/ so it's servable at a stable URL; see
 * DRACO_DECODER_PATH above.
 *
 * If you re-export the model without Draco compression, this still works
 * unchanged - DRACOLoader is simply never invoked for non-Draco meshes.
 */
export function loadGarmentModel(url: string): Promise<LoadedGarment> {
	return new Promise((resolve, reject) => {
		const dracoLoader = new DRACOLoader();
		dracoLoader.setDecoderPath(DRACO_DECODER_PATH);

		const loader = new GLTFLoader();
		loader.setDRACOLoader(dracoLoader);

		loader.load(
			url,
			(gltf) => {
				const meshesByName = new Map<string, THREE.Mesh>();
				gltf.scene.traverse((obj) => {
					const mesh = obj as THREE.Mesh;
					if (mesh.isMesh) meshesByName.set(mesh.name, mesh);
				});

				// The decoder spins up a worker/WASM instance under the hood;
				// dispose it once decoding is done rather than keeping it
				// alive for the lifetime of the app.
				dracoLoader.dispose();
				resolve({ scene: gltf.scene, meshesByName });
			},
			undefined,
			(error) => {
				dracoLoader.dispose();
				reject(error);
			}
		);
	});
}
