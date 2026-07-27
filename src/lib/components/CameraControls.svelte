<script lang="ts">
	import { useThrelte, useTask } from '@threlte/core';
	import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
	import * as THREE from 'three';

	interface Props {
		minDistance: number;
		maxDistance: number;
		/** Object to spin toward targetRotationY (e.g. the model, for a "show the back" flip). */
		spinTarget?: THREE.Object3D;
		targetRotationY?: number;
	}

	let { minDistance, maxDistance, spinTarget, targetRotationY = 0 }: Props = $props();

	const { camera, renderer } = useThrelte();

	const controls = $derived.by(() => {
		if (!renderer) return undefined;
		const instance = new OrbitControls(camera.current, renderer.domElement);
		instance.enableDamping = true;
		// Drag orbits the camera around the garment. Panning stays off: it
		// can push the model off-screen with nothing to bring it back, and
		// the framing math in ProductViewer assumes the model sits at the
		// origin. Zoom is OrbitControls' own, clamped by min/maxDistance
		// below - both derived from the model's real size, so the user can't
		// dolly inside the mesh or lose it in the distance.
		instance.enablePan = false;
		instance.enableRotate = true;
		// Keep the camera in the upper hemisphere-ish band: a garment viewed
		// from directly underneath or straight down reads as a mistake, not
		// as a feature, and there's no horizon to re-orient against.
		instance.minPolarAngle = Math.PI * 0.15;
		instance.maxPolarAngle = Math.PI * 0.85;
		instance.target.set(0, 0, 0);
		return instance;
	});

	$effect(() => {
		if (!controls) return;
		controls.minDistance = minDistance;
		controls.maxDistance = maxDistance;
	});

	useTask(() => {
		controls?.update();
		if (spinTarget) {
			spinTarget.rotation.y = THREE.MathUtils.lerp(spinTarget.rotation.y, targetRotationY, 0.12);
		}
	});

	$effect(() => {
		return () => controls?.dispose();
	});
</script>
