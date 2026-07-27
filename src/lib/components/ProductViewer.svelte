<script lang="ts">
	// -------------------------------------------------------------------
	// ProductViewer: the 3D viewport.
	//
	// This component is intentionally thin - it wires together small,
	// independently-readable modules rather than doing everything inline:
	//
	//   $lib/three/modelLoader.ts     load the .glb (Draco-compressed) and
	//                                 index its meshes by name
	//   $lib/three/modelNormalize.ts  scale/center the loaded model and work
	//                                 out how far back the camera should sit
	//   $lib/three/fabricMaterial.ts  fabric texture loading/caching, and
	//                                 applying one to every garment mesh
	//   $lib/three/buttonColorMaterial.ts  applying a solid color to the
	//                                 button/thread meshes
	//   $lib/three/meshVisibility.ts  deciding which mesh per category is
	//                                 shown, given the current (rule-adjusted)
	//                                 selections
	//
	// If you're adding a new kind of "thing the model does in response to a
	// selection", it almost certainly belongs as a new module alongside
	// these, wired in below, rather than as more inline logic here.
	// -------------------------------------------------------------------
	import { onMount } from 'svelte';
	import { Canvas, T } from '@threlte/core';
	import * as THREE from 'three';
	import CameraControls from './CameraControls.svelte';
	import modelUrl from '$lib/assets/models/model.glb?url';
	import { variantCategories } from '$lib/data/variantCategories';
	import { dependentMeshes } from '$lib/data/dependentMeshes';
	import {
		configSelections,
		effectiveSelections,
		getExtraHiddenMeshes,
		getExtraVisibleMeshes
	} from '$lib/stores/configSelections.svelte';
	import type { MeshVariantCategory } from '$lib/types/meshVariants';
	import { loadGarmentModel } from '$lib/three/modelLoader';
	import { normalizeModelScale, computeCameraDistance } from '$lib/three/modelNormalize';
	import { createFabricTextureManager, applyFabricToMeshes } from '$lib/three/fabricMaterial';
	import { applyButtonColorsToMeshes } from '$lib/three/buttonColorMaterial';
	import type { ButtonColorGroup } from '$lib/three/buttonMeshes';
	import { focusMeshesForPanel } from '$lib/three/focusTargets';
	import { applyMeshVisibility } from '$lib/three/meshVisibility';

	interface Props {
		/** Spin the garment 180° to show its back - see CameraControls' spinTarget/targetRotationY. */
		showBack?: boolean;
		/**
		 * Id of the open drawer. Drawers about a specific part of the garment
		 * zoom the view to it, the rest zoom back out - see focusTargets.ts
		 * and the focus $effect below.
		 */
		focusPanel?: string | null;
		/** Bound outward - see CameraControls' prop of the same name. */
		zoomedIn?: boolean;
		/**
		 * Bump to send the view back to the opening framing. A counter rather
		 * than a boolean because the interesting event is the request itself:
		 * pressing zoom-out twice, or pressing it while the drawer it would
		 * switch to is already open, has to work the same as the first time.
		 */
		resetNonce?: number;
	}

	let {
		showBack = false,
		focusPanel = null,
		zoomedIn = $bindable(false),
		resetNonce = 0
	}: Props = $props();

	// The model is normalized to this size (in Threlte scene units)
	// regardless of how it was scaled when exported from Blender - see
	// modelNormalize.ts's normalizeModelScale().
	const TARGET_SIZE = 1.4;
	// Camera vertical field of view, in degrees. Used both for the actual
	// <T.PerspectiveCamera> below and to compute camDistance - the two must
	// stay in sync, or the "model fills HEIGHT_FILL_RATIO of the canvas"
	// framing math silently stops matching what's actually rendered.
	const FOV = 35;
	// Fraction of the canvas height the model should visually occupy once framed.
	const HEIGHT_FILL_RATIO = 0.8;
	// Tallest slice of the garment a focus will try to frame, as a fraction of
	// TARGET_SIZE. Caps how far back a focus on a long part pulls - see the
	// focus $effect below.
	const MAX_FOCUS_HEIGHT_RATIO = 0.35;

	// Distance the camera sits from the origin. Starts as a reasonable
	// placeholder for the single frame before the model's real size is
	// known, then gets recomputed once it loads (see onMount below).
	let camDistance = $state(2.4);

	// How far the view may pan up/down the garment - see CameraControls'
	// panLimitY. Same story as camDistance: a placeholder until the model's
	// real size is known.
	let modelHalfHeight = $state(0.7);

	// The loaded, normalized model root. Stays undefined until the async
	// load in onMount finishes; the <T is={scene}> below is gated on that so
	// nothing tries to render a half-loaded model.
	let scene = $state<THREE.Object3D | undefined>(undefined);

	// Every mesh in the model, keyed by name (e.g. "collar1"). Deliberately
	// NOT $state: it's populated once (see onMount) and read imperatively
	// from inside the $effects below, which is why they also each call their
	// apply-function directly, once, right after this is first populated -
	// an effect only re-runs when a reactive value it reads changes, and
	// reassigning a plain variable from inside an unrelated async callback
	// doesn't count as that.
	let meshesByName: Map<string, THREE.Mesh> | undefined;

	const fabricTextures = createFabricTextureManager();

	// effectiveSelections is a get-accessor object (see configSelections.svelte.ts
	// for why it has to be exposed that way, rather than as a plain object).
	// Its properties must be read directly inside Svelte-compiled code (a
	// component's script/template, an $effect body) to correctly register as
	// a dependency - reading them only inside a plain imported function
	// (like applyMeshVisibility) does not reliably track, so callers resolve
	// a plain snapshot here first and pass that along instead of the live
	// getter object itself.
	function snapshotEffectiveSelections(): Record<MeshVariantCategory, string> {
		return {
			collar: effectiveSelections.collar,
			fit: effectiveSelections.fit,
			sleeve: effectiveSelections.sleeve,
			placket: effectiveSelections.placket,
			button: effectiveSelections.button,
			buttonThread: effectiveSelections.buttonThread
		};
	}

	// Fabric is independent of mesh-variant visibility (see fabricMaterial.ts
	// header comment) - kept as its own $effect, reading only
	// configSelections.fabric, so switching collar/fit/sleeve/placket never
	// redundantly re-touches every mesh's material.
	$effect(() => {
		const fabricId = configSelections.fabric;
		if (!meshesByName) return;
		applyFabricToMeshes(meshesByName, fabricId, fabricTextures);
	});

	// Button/thread colors: same independence rationale as fabric above - a
	// material property on a fixed set of meshes (see
	// buttonColorMaterial.ts), unrelated to mesh visibility or the fabric
	// texture, so switching one never redundantly re-touches either. Each
	// group's field is read directly here so all three track as dependencies.
	function snapshotButtonColors(): Record<ButtonColorGroup, string> {
		return {
			buttonColor: configSelections.buttonColor,
			buttonholeThreadColor: configSelections.buttonholeThreadColor,
			buttonThreadColor: configSelections.buttonThreadColor
		};
	}

	$effect(() => {
		const colors = snapshotButtonColors();
		if (!meshesByName) return;
		applyButtonColorsToMeshes(meshesByName, colors);
	});

	// Mesh visibility reacts to the RULE-ADJUSTED selections
	// (effectiveSelections/getExtraVisibleMeshes()/getExtraHiddenMeshes(),
	// exported from the store), not the raw configSelections - so a mesh
	// compatibility rule (see $lib/data/meshRules.ts) changes what's
	// actually shown even when the user's own raw pick in that category
	// hasn't changed. See snapshotEffectiveSelections() above for why this
	// reads through that helper instead of passing effectiveSelections
	// straight through - getExtraVisibleMeshes()/getExtraHiddenMeshes() need
	// the same care: call them directly here, don't pass the store's getter
	// exports into a helper and read them only there.
	$effect(() => {
		const selections = snapshotEffectiveSelections();
		const visibleMeshes = getExtraVisibleMeshes();
		const hiddenMeshes = getExtraHiddenMeshes();

		if (!meshesByName) return;
		applyMeshVisibility(
			meshesByName,
			variantCategories,
			selections,
			dependentMeshes,
			visibleMeshes,
			hiddenMeshes
		);
	});

	// Where the camera should glide to, handed to CameraControls. A new
	// object each time so re-opening the same drawer re-focuses, rather than
	// leaving the user wherever they last dragged to - see CameraControls'
	// `focus` prop.
	let focusRequest = $state<{ y: number; distance: number } | undefined>(undefined);

	/**
	 * Top edge and height of the highest currently-visible mesh among
	 * `names`. Highest rather than the union of them all: a button group's
	 * meshes run from the collar down the placket, and framing that whole span
	 * shows the detail no better than the default view did. The collar end is
	 * also where these details read most clearly.
	 */
	function measureFocusMesh(names: string[]): { top: number; height: number } | undefined {
		if (!meshesByName) return undefined;
		const box = new THREE.Box3();
		const center = new THREE.Vector3();
		const size = new THREE.Vector3();
		let found: { top: number; height: number; y: number } | undefined;
		for (const name of names) {
			const mesh = meshesByName.get(name);
			// Hidden meshes still have geometry and would happily report a
			// position - skip them, or the view frames a variant that isn't
			// the one currently on the garment.
			if (!mesh || !mesh.visible) continue;
			// setFromObject reads matrixWorld, which is only refreshed as part
			// of a render. Refresh it here (ancestors included - the model root
			// carries the normalizing scale) so a focus computed between
			// frames doesn't measure the model at its raw export size.
			mesh.updateWorldMatrix(true, true);
			box.setFromObject(mesh);
			if (box.isEmpty()) continue;
			const { y } = box.getCenter(center);
			if (!found || y > found.y) found = { y, top: box.max.y, height: box.getSize(size).y };
		}
		return found;
	}

	// An explicit request to zoom out, independent of which drawer is open -
	// the button stays useful when the drawer it switches to is already the
	// open one and the user has zoomed in by hand.
	$effect(() => {
		resetNonce;
		if (!scene) return;
		focusRequest = { y: 0, distance: camDistance };
	});

	$effect(() => {
		const panel = focusPanel;
		// Re-frame when the selection changes too, not only when the drawer
		// opens: picking a different collar changes what there is to look at,
		// and "No Placket" means there's nothing to look at until a placket is
		// chosen - without this the view stays zoomed out for the one that
		// follows. Declared after the visibility $effect above so mesh.visible
		// has already settled for these selections.
		snapshotEffectiveSelections();
		// scene is read to re-run once the model exists; without it this
		// measures an empty map on the first pass and never tries again.
		if (!scene) return;

		const names = panel === null ? undefined : focusMeshesForPanel(panel);
		if (!names) {
			// A drawer about the garment as a whole. Leaving the view buried
			// in a close-up of a button would make it harder to judge than
			// before the zoom existed, so go back to the opening framing.
			focusRequest = { y: 0, distance: camDistance };
			return;
		}

		const measured = measureFocusMesh(names);
		// This drawer does have a subject, there just isn't one on the garment
		// right now - "No Placket" being the case that matters. Leave the view
		// alone rather than yanking it out to full garment: picking a placket
		// re-runs this and frames it, and until then the user is most likely
		// already looking at the right area.
		if (!measured) return;

		// Frame the top of the part, capped at a fraction of the garment.
		// Without the cap a tall part is "framed" from so far back that
		// opening its drawer does nothing visible - the placket runs nearly
		// the full shirt, and fitting all of it means not zooming at all.
		// Its top is where the style actually reads, same as for the collar
		// and the buttons.
		const height = Math.min(measured.height, TARGET_SIZE * MAX_FOCUS_HEIGHT_RATIO);
		focusRequest = {
			// Centre on the framed slice, which for a part shorter than the cap
			// is simply the part's own centre.
			y: measured.top - height / 2,
			// Fill the same fraction of the canvas the whole model does at
			// rest. CameraControls clamps, so an impossibly close request for
			// something button-sized is fine rather than a case to guard here.
			distance: computeCameraDistance(height, FOV, HEIGHT_FILL_RATIO)
		};
	});

	onMount(() => {
		loadGarmentModel(modelUrl)
			.then((loaded) => {
				const { scaledHeight } = normalizeModelScale(loaded.scene, TARGET_SIZE);
				camDistance = computeCameraDistance(scaledHeight, FOV, HEIGHT_FILL_RATIO);
				modelHalfHeight = scaledHeight / 2;

				meshesByName = loaded.meshesByName;
				// Apply current state immediately - see the "deliberately NOT
				// $state" comment above for why the two $effects above can't
				// be relied on to do this on their own the first time.
				applyFabricToMeshes(meshesByName, configSelections.fabric, fabricTextures);
				applyButtonColorsToMeshes(meshesByName, snapshotButtonColors());
				applyMeshVisibility(
					meshesByName,
					variantCategories,
					snapshotEffectiveSelections(),
					dependentMeshes,
					getExtraVisibleMeshes(),
					getExtraHiddenMeshes()
				);

				scene = loaded.scene;
			})
			.catch((error) => {
				// Deliberately minimal: this is a small internal tool, not a
				// customer-facing product, so a failed load just leaves the
				// canvas empty rather than showing a dedicated error state.
				// Worth revisiting if this viewer is ever exposed to end
				// users who wouldn't think to check the console.
				console.error('Failed to load garment model:', error);
			});
	});
</script>

<Canvas shadows={THREE.VSMShadowMap}>
	<T.PerspectiveCamera makeDefault position={[0, camDistance * 0.08, camDistance]} fov={FOV}>
		<CameraControls
			minDistance={camDistance * 0.5}
			maxDistance={camDistance * 2}
			panLimitY={modelHalfHeight}
			focus={focusRequest}
			bind:zoomedIn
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
