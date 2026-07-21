// ---------------------------------------------------------------------------
// Fitting an arbitrarily-scaled/positioned model into a predictable view.
//
// Source .glb files can come out of Blender at any scale or origin,
// depending on how the artist set up the scene. Rather than rely on export
// settings staying consistent forever, this normalizes whatever we're given
// at load time: center it at the origin and scale it to a fixed target size,
// then work out how far back the camera needs to sit to frame it at a
// chosen fraction of the canvas height.
// ---------------------------------------------------------------------------

import * as THREE from 'three';

export interface NormalizeResult {
	/** The uniform scale factor that was applied to reach `targetSize`. */
	scale: number;
	/** The model's height (its Y-axis size) after scaling - feeds computeCameraDistance. */
	scaledHeight: number;
}

/**
 * Mutates `object` in place: recenters it on the origin and scales it
 * uniformly so its largest dimension equals `targetSize` (in scene units).
 */
export function normalizeModelScale(object: THREE.Object3D, targetSize: number): NormalizeResult {
	const box = new THREE.Box3().setFromObject(object);
	const size = new THREE.Vector3();
	const center = new THREE.Vector3();
	box.getSize(size);
	box.getCenter(center);

	const maxDim = Math.max(size.x, size.y, size.z) || 1;
	const scale = targetSize / maxDim;

	object.scale.setScalar(scale);
	object.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

	return { scale, scaledHeight: size.y * scale };
}

/**
 * Distance a perspective camera must sit from the origin so an object of
 * `scaledHeight` fills `heightFillRatio` of the visible canvas height, given
 * `fovDegrees` vertical field of view.
 *
 * Basic perspective-camera trig: at distance d, a camera with vertical FOV
 * `fov` sees a height of `2 * d * tan(fov / 2)` at the origin's depth. We
 * want that visible height to equal `scaledHeight / heightFillRatio` (so the
 * model itself occupies `heightFillRatio` of it), and solve for `d`.
 */
export function computeCameraDistance(
	scaledHeight: number,
	fovDegrees: number,
	heightFillRatio: number
): number {
	const fovRadians = (fovDegrees * Math.PI) / 180;
	return scaledHeight / (2 * heightFillRatio * Math.tan(fovRadians / 2));
}
