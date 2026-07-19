<script lang="ts">
	import { onMount } from 'svelte';
	import { Canvas, T } from '@threlte/core';
	import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
	import * as THREE from 'three';
	import CameraControls from './CameraControls.svelte';
	import SceneEnvironment from './SceneEnvironment.svelte';
	import modelUrl from '$lib/assets/models/model.glb?url';
	import weaveNormalUrl from '$lib/assets/textures/weave-normal.png?url';
	import fabrics from '$lib/data/fabrics.json';
	import { fabricImageUrl } from '$lib/data/fabricImages';
	import meshVariantsData from '$lib/data/meshVariants.json';
	import { configSelections } from '$lib/stores/configSelections.svelte';
	import type { MeshVariants } from '$lib/types/meshVariants';

	const meshVariants = meshVariantsData as MeshVariants;

	interface Props {
		showBack?: boolean;
	}

	let { showBack = false }: Props = $props();

	// Source .glb files can come out of Blender at arbitrary scale/origin.
	// Rather than depend on manual export settings, normalize whatever we're
	// given: center the model at the origin and scale it to a fixed target
	// size, then frame the camera so the model fills a fixed share of the
	// canvas height.
	const TARGET_SIZE = 1.4;
	const FOV = 35;
	const HEIGHT_FILL_RATIO = 0.8;

	let camDistance = $state(2.4);
	let scene = $state<THREE.Object3D | undefined>(undefined);

	const textureCache = new Map<string, THREE.Texture>();
	const MAX_ANISOTROPY = 8;

	// UV islands are texel-density-matched across meshes (Average Islands
	// Scale in Blender), so a single repeat count tiles consistently everywhere.
	const PRINT_REPEAT = 12;
	const WEAVE_REPEAT = 30;

	// Texture/material construction touches the DOM (Image elements), so it
	// must stay client-only - this app prerenders, and `document` doesn't
	// exist during that SSR pass. Everything below is created in onMount.
	let textureLoader: THREE.TextureLoader | undefined;
	let fabricMaterial: THREE.MeshPhysicalMaterial | undefined;

	function textureFor(file: string) {
		if (!textureLoader) return undefined;
		let texture = textureCache.get(file);
		if (!texture) {
			texture = textureLoader.load(fabricImageUrl(file));
			texture.colorSpace = THREE.SRGBColorSpace;
			texture.wrapS = THREE.RepeatWrapping;
			texture.wrapT = THREE.RepeatWrapping;
			texture.repeat.set(PRINT_REPEAT, PRINT_REPEAT);
			texture.anisotropy = MAX_ANISOTROPY;
			textureCache.set(file, texture);
		}
		return texture;
	}

	function applyGarmentMaterial(root: THREE.Object3D) {
		if (!fabricMaterial) return;
		const material = fabricMaterial;
		root.traverse((obj) => {
			const mesh = obj as THREE.Mesh;
			if (!mesh.isMesh) return;
			const originalMaterials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
			for (const original of originalMaterials) original.dispose();
			mesh.material = material;
		});
	}

	function applyFabric(fabricId: string) {
		if (!fabricMaterial) return;
		const fabric = fabrics.find((f) => f.id === fabricId) ?? fabrics[0];
		const texture = textureFor(fabric.file);
		if (!texture) return;
		fabricMaterial.map = texture;
		fabricMaterial.needsUpdate = true;
	}

	// Groundwork for mesh-variant swapping (collar/fit/sleeve/details styles):
	// each category in meshVariants.json lists the exact mesh names that are
	// its selectable options; only the mesh matching the current selection
	// stays visible. An empty/unmatched selection (e.g. a "None" option)
	// hides every mesh in that category. Categories with no options yet are
	// skipped entirely, so this is a no-op until that data exists.
	function applyMeshVisibility(root: THREE.Object3D) {
		for (const category of Object.keys(meshVariants) as (keyof MeshVariants)[]) {
			const meshNames = meshVariants[category];
			if (meshNames.length === 0) continue;

			const selected = configSelections[category];
			for (const meshName of meshNames) {
				const mesh = root.getObjectByName(meshName);
				if (mesh) mesh.visible = meshName === selected;
			}
		}
	}

	$effect(() => {
		applyFabric(configSelections.fabric);
	});

	$effect(() => {
		if (!scene) return;
		applyMeshVisibility(scene);
	});

	onMount(() => {
		textureLoader = new THREE.TextureLoader();

		// A weave normal map is what actually reads as "cloth" rather than flat
		// print - it's static (not swapped per-fabric), tiled much finer than
		// the print texture, and must stay in linear space (never sRGB-decoded).
		const weaveNormalMap = textureLoader.load(weaveNormalUrl);
		weaveNormalMap.colorSpace = THREE.NoColorSpace;
		weaveNormalMap.wrapS = THREE.RepeatWrapping;
		weaveNormalMap.wrapT = THREE.RepeatWrapping;
		weaveNormalMap.repeat.set(WEAVE_REPEAT, WEAVE_REPEAT);
		weaveNormalMap.anisotropy = MAX_ANISOTROPY;

		// One physical material shared across every garment mesh: sheen is what
		// gives fabric its soft rim-glow (MeshStandardMaterial has no such
		// property), and sharing a single instance means a fabric swap is one
		// map assignment rather than a re-traverse of the whole mesh tree.
		fabricMaterial = new THREE.MeshPhysicalMaterial({
			roughness: 0.85,
			metalness: 0,
			sheen: 1,
			sheenRoughness: 0.4,
			sheenColor: new THREE.Color(0xffffff),
			normalMap: weaveNormalMap,
			normalScale: new THREE.Vector2(0.4, 0.4)
		});
		applyFabric(configSelections.fabric);

		const loader = new GLTFLoader();
		loader.load(modelUrl, (gltf) => {
			const box = new THREE.Box3().setFromObject(gltf.scene);
			const size = new THREE.Vector3();
			const center = new THREE.Vector3();
			box.getSize(size);
			box.getCenter(center);

			const maxDim = Math.max(size.x, size.y, size.z) || 1;
			const scale = TARGET_SIZE / maxDim;

			gltf.scene.scale.setScalar(scale);
			gltf.scene.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

			const scaledHeight = size.y * scale;
			const fovRad = (FOV * Math.PI) / 180;
			camDistance = scaledHeight / (2 * HEIGHT_FILL_RATIO * Math.tan(fovRad / 2));

			applyGarmentMaterial(gltf.scene);
			scene = gltf.scene;
		});
	});
</script>

<Canvas>
	<SceneEnvironment />

	<T.PerspectiveCamera makeDefault position={[0, camDistance * 0.08, camDistance]} fov={FOV}>
		<CameraControls
			minDistance={camDistance * 0.5}
			maxDistance={camDistance * 2}
			spinTarget={scene}
			targetRotationY={showBack ? Math.PI : 0}
		/>
	</T.PerspectiveCamera>

	<T.AmbientLight intensity={0.8} />
	<T.DirectionalLight position={[3, 5, 4]} intensity={1.4} castShadow />
	<T.DirectionalLight position={[-3, 2, -4]} intensity={0.4} />

	{#if scene}
		<T is={scene} />
	{/if}
</Canvas>
