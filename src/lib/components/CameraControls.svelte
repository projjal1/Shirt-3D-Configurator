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
		instance.enablePan = false;
		instance.enableRotate = false;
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
