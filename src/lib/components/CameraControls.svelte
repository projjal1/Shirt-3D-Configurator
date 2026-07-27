<script lang="ts">
	// ---------------------------------------------------------------------
	// Camera interaction: horizontal orbit, zoom, and vertical panning.
	//
	// The vertical axis is deliberately NOT an orbit. Tumbling a garment
	// over the top or under the hem reads as a bug rather than a feature,
	// and it doesn't solve the thing a user actually wants from vertical
	// drag: zoom pulls toward the orbit target, which sits at the model's
	// centre, so zooming in to inspect the collar pushes the collar out of
	// frame. So vertical drag pans instead - it slides the camera and its
	// target together up the garment, which is what brings the collar (or
	// the hem) into view and keeps it there while zoomed.
	//
	// OrbitControls can't put rotate and pan on the same mouse button, so
	// the split is done by hand: OrbitControls keeps the horizontal orbit
	// and the zoom (its polar angle is locked, so it ignores vertical drag
	// entirely), and the pointer handler below adds the vertical pan on top.
	// ---------------------------------------------------------------------
	import { useThrelte, useTask } from '@threlte/core';
	import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
	import * as THREE from 'three';

	interface Props {
		minDistance: number;
		maxDistance: number;
		/**
		 * How far the view may pan above/below the model's centre, in scene
		 * units. Should be roughly the model's half-height: enough to reach
		 * the collar and the hem, not so much that the garment can be
		 * scrolled off-screen entirely.
		 */
		panLimitY?: number;
	/**
		 * Ask the view to glide to a height on the garment and to a viewing
		 * distance (see ProductViewer, which measures both from the part being
		 * framed). The distance is clamped to the same limits dragging obeys,
		 * so a request to sit closer than the controls allow simply zooms as
		 * far as it can. A NEW object triggers the move, so re-opening the
		 * same drawer re-focuses even though nothing about the request
		 * changed; undefined leaves the view exactly where the user left it.
		 */
	focus?: { y: number; distance: number };
		/**
		 * Bound outward: true whenever the view sits closer than, or panned
		 * away from, the opening framing. Drives the zoom-out button, which
		 * has nothing to do when this is false.
		 */
		zoomedIn?: boolean;
		/** Object to spin toward targetRotationY (e.g. the model, for a "show the back" flip). */
		spinTarget?: THREE.Object3D;
		targetRotationY?: number;
	}

	let {
		minDistance,
		maxDistance,
		panLimitY = 0.7,
		focus,
		zoomedIn = $bindable(false),
		spinTarget,
		targetRotationY = 0
	}: Props = $props();

	const { camera, renderer } = useThrelte();

	/** Fraction of the remaining distance a focus glide covers per frame. */
	const FOCUS_EASE = 0.12;

	const controls = $derived.by(() => {
		if (!renderer) return undefined;
		const instance = new OrbitControls(camera.current, renderer.domElement);
		instance.enableDamping = true;
		// Pan is handled by hand below, not by OrbitControls - its own pan is
		// unconstrained in both axes and would let the model be dragged
		// off-screen sideways with nothing to bring it back.
		instance.enablePan = false;
		instance.enableRotate = false;
		// Lock the polar angle to whatever the initial framing gives us, so
		// drag orbits horizontally only. Zoom stays clamped by
		// min/maxDistance below, both derived from the model's real size.
		const polar = instance.getPolarAngle();
		instance.minPolarAngle = polar;
		instance.maxPolarAngle = polar;
		instance.target.set(0, 0, 0);
		return instance;
	});

	// The zoom limits. Shared with the focus glide below, which clamps to
	// them - if the two drifted apart, OrbitControls.update() would quietly
	// haul the camera back and the focus would never settle.
	const nearDistance = $derived(minDistance * 0.6);
	const farDistance = $derived(maxDistance * 0.5);

	$effect(() => {
		if (!controls) return;
		controls.minDistance = nearDistance;
		controls.maxDistance = farDistance;
	});

	// Vertical pan. Moving the camera and the orbit target by the same
	// amount keeps the locked polar angle intact - only the height being
	// looked at changes.
	$effect(() => {
		const dom = renderer?.domElement;
		if (!dom || !controls) return;

		let dragging = false;

		const onPointerDown = (event: PointerEvent) => {
			if (event.button === 0) dragging = true;
			// The user taking hold of the garment outranks a focus still
			// gliding, otherwise the two fight over the camera mid-drag.
			focusing = false;
		};

		const onPointerMove = (event: PointerEvent) => {
			if (!dragging || event.movementY === 0) return;

			const cam = camera.current as THREE.PerspectiveCamera;
			// Convert the drag in pixels to scene units at the distance the
			// model is being viewed from, so a drag moves the garment by the
			// distance under the cursor no matter how far zoomed in we are.
			const distance = cam.position.distanceTo(controls.target);
			const worldPerPixel =
				(2 * distance * Math.tan((cam.fov * Math.PI) / 360)) / dom.clientHeight;

			// The garment follows the cursor: dragging up carries it up and
			// brings the hem into view, dragging down brings the collar.
			const wanted = controls.target.y + event.movementY * worldPerPixel;
			const clamped = THREE.MathUtils.clamp(wanted, -panLimitY, panLimitY);
			const applied = clamped - controls.target.y;
			if (applied === 0) return;

			controls.target.y += applied;
			cam.position.y += applied;
		};

		const onPointerUp = () => {
			dragging = false;
		};

		dom.addEventListener('pointerdown', onPointerDown);
		// On window, not the canvas, so a drag that leaves the canvas still
		// ends cleanly instead of leaving the view stuck in drag mode.
		window.addEventListener('pointermove', onPointerMove);
		window.addEventListener('pointerup', onPointerUp);

		return () => {
			dom.removeEventListener('pointerdown', onPointerDown);
			window.removeEventListener('pointermove', onPointerMove);
			window.removeEventListener('pointerup', onPointerUp);
		};
	});

	// Focus: glide to a height on the garment and zoom in. Animated rather
	// than snapped so the view stays legible - a cut straight to a zoomed-in
	// button loses all sense of where on the shirt we ended up.
	let focusing = $state(false);
	let focusY = 0;
	let focusDistance = 0;

	$effect(() => {
		if (!focus || !controls) return;
		// Same clamp the manual pan uses, so focusing can't put the view
		// somewhere dragging could never reach - and then leave it stuck.
		focusY = THREE.MathUtils.clamp(focus.y, -panLimitY, panLimitY);
		focusDistance = THREE.MathUtils.clamp(focus.distance, nearDistance, farDistance);
		focusing = true;
	});

	useTask(() => {
		if (focusing && controls) {
			const cam = camera.current as THREE.PerspectiveCamera;
			// Move the camera and target together, exactly as the manual pan
			// does, so the locked polar angle survives the glide.
			const stepY = (focusY - controls.target.y) * FOCUS_EASE;
			controls.target.y += stepY;
			cam.position.y += stepY;

			const offset = cam.position.clone().sub(controls.target);
			const distance = offset.length();
			const stepped = THREE.MathUtils.lerp(distance, focusDistance, FOCUS_EASE);
			cam.position.copy(controls.target).add(offset.setLength(stepped));

			if (
				Math.abs(focusY - controls.target.y) < 0.001 &&
				Math.abs(stepped - focusDistance) < 0.001
			) {
				focusing = false;
			}
		}

		controls?.update();

		if (controls) {
			// Reassigned only on a real change: this runs every frame, and a
			// blind assignment would re-render everything bound to it 60
			// times a second. The pan check matters as much as the distance
			// one - a view panned up to the collar still needs putting back
			// even if the user never zoomed.
			const isZoomedIn =
				controls.getDistance() < farDistance - 0.001 || Math.abs(controls.target.y) > 0.001;
			if (isZoomedIn !== zoomedIn) zoomedIn = isZoomedIn;
		}

		if (spinTarget) {
			spinTarget.rotation.y = THREE.MathUtils.lerp(spinTarget.rotation.y, targetRotationY, 0.12);
		}
	});

	$effect(() => {
		return () => controls?.dispose();
	});
</script>
