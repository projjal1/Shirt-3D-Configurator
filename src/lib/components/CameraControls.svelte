<script lang="ts">
	import { useThrelte, useTask } from '@threlte/core';
	import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

	interface Props {
		minDistance: number;
		maxDistance: number;
	}

	let { minDistance, maxDistance }: Props = $props();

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
	});

	$effect(() => {
		return () => controls?.dispose();
	});
</script>
