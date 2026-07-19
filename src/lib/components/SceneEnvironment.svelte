<script lang="ts">
	import { useThrelte } from '@threlte/core';
	import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
	import * as THREE from 'three';

	// Physical material properties like sheen only read against real
	// reflections - without an environment map they look flat and the
	// cloth effect disappears. RoomEnvironment is three.js's built-in
	// procedural studio backdrop, so this needs no external HDRI asset.
	const { renderer, scene } = useThrelte();

	const pmrem = new THREE.PMREMGenerator(renderer);
	const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
	scene.environment = envTexture;

	$effect(() => {
		return () => {
			envTexture.dispose();
			pmrem.dispose();
			if (scene.environment === envTexture) scene.environment = null;
		};
	});
</script>
