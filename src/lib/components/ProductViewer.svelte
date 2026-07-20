<script lang="ts">
	import { onMount } from 'svelte';
	import { Canvas, T } from '@threlte/core';
	import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
	import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
	import * as THREE from 'three';
	import CameraControls from './CameraControls.svelte';
	import modelUrl from '$lib/assets/models/model.glb?url';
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

	const textureLoader = new THREE.TextureLoader();
	const textureCache = new Map<string, THREE.Texture>();

	// UV islands are now texel-density-matched across meshes (Average Islands
	// Scale in Blender), so a single repeat count tiles consistently everywhere.
	const REPEAT_COUNT = 12;

	function textureFor(file: string) {
		let texture = textureCache.get(file);
		if (!texture) {
			texture = textureLoader.load(fabricImageUrl(file));
			texture.colorSpace = THREE.SRGBColorSpace;
			texture.wrapS = THREE.RepeatWrapping;
			texture.wrapT = THREE.RepeatWrapping;
			texture.repeat.set(REPEAT_COUNT, REPEAT_COUNT);
			textureCache.set(file, texture);
		}
		return texture;
	}

	// Every mesh in the model, keyed by name, resolved once when the model
	// loads. Visibility toggling used to call root.getObjectByName() (a fresh
	// recursive tree walk) per mesh name on every selection change - with ~6
	// variant meshes across 3 categories, that's up to 6 tree walks per click.
	let meshesByName: Map<string, THREE.Mesh> | undefined;

	function applyFabric(fabricId: string) {
		if (!meshesByName) return;
		const fabric = fabrics.find((f) => f.id === fabricId) ?? fabrics[0];
		const texture = textureFor(fabric.file);

		for (const mesh of meshesByName.values()) {
			const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
			for (const material of materials) {
				const standard = material as THREE.MeshStandardMaterial;
				standard.map = texture;
				standard.needsUpdate = true;
			}
		}
	}

	// Groundwork for mesh-variant swapping (collar/fit/sleeve/details styles):
	// each category in meshVariants.json lists the exact mesh names that are
	// its selectable options; only the mesh matching the current selection
	// stays visible. An empty/unmatched selection (e.g. a "None" option)
	// hides every mesh in that category. Categories with no options yet are
	// skipped entirely, so this is a no-op until that data exists.
	function applyMeshVisibility() {
		if (!meshesByName) return;
		for (const category of Object.keys(meshVariants) as (keyof MeshVariants)[]) {
			const meshNames = meshVariants[category];
			if (meshNames.length === 0) continue;

			const selected = configSelections[category];
			for (const meshName of meshNames) {
				const mesh = meshesByName.get(meshName);
				if (mesh) mesh.visible = meshName === selected;
			}
		}
	}

	// Split so a collar/fit/sleeve switch doesn't also re-touch every
	// material's texture (and vice versa) - each effect only re-runs for the
	// selection fields it actually reads.
	$effect(() => {
		applyFabric(configSelections.fabric);
	});

	$effect(() => {
		configSelections.collar;
		configSelections.fit;
		configSelections.sleeve;
		configSelections.details;
		applyMeshVisibility();
	});

	onMount(() => {
		// The model is exported with Draco geometry compression, so GLTFLoader
		// needs a DRACOLoader pointed at the decoder files (copied into
		// static/draco/ from three's own examples/jsm/libs/draco/gltf/) or it
		// can't decode the mesh data at all.
		const dracoLoader = new DRACOLoader();
		dracoLoader.setDecoderPath('/draco/');

		const loader = new GLTFLoader();
		loader.setDRACOLoader(dracoLoader);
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

			meshesByName = new Map();
			gltf.scene.traverse((obj) => {
				const mesh = obj as THREE.Mesh;
				if (mesh.isMesh) meshesByName!.set(mesh.name, mesh);
			});
			applyFabric(configSelections.fabric);
			applyMeshVisibility();

			scene = gltf.scene;
			dracoLoader.dispose();
		});
	});
</script>

<Canvas>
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
