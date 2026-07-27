<script lang="ts">
	import ProductViewer from './ProductViewer.svelte';
	import type { ButtonColorGroup } from '$lib/three/buttonMeshes';

	interface Props {
		/** Passed straight through to ProductViewer - see its focusGroup prop. */
		focusGroup?: ButtonColorGroup | null;
	}

	let { focusGroup = null }: Props = $props();

	let showBack = $state(false);
</script>

<section class="stage">
	<div class="image-wrap">
		<div class="product-shot">
			<ProductViewer {showBack} {focusGroup} />
		</div>
	</div>

	<div class="controls">
		<button class="ctrl-btn" aria-label="Zoom">
			<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<circle cx="11" cy="11" r="7" />
				<line x1="21" y1="21" x2="16.65" y2="16.65" />
				<line x1="11" y1="8" x2="11" y2="14" />
				<line x1="8" y1="11" x2="14" y2="11" />
			</svg>
		</button>
		<button class="ctrl-btn rotate-btn" onclick={() => (showBack = !showBack)}>
			<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<path d="M23 4v6h-6" />
				<path d="M1 20v-6h6" />
				<path d="M3.5 9a9 9 0 0114.85-3.36L23 10M1 14l4.65 4.36A9 9 0 0020.5 15" />
			</svg>
			<span class="rotate-label">Rotate to back</span>
		</button>
		<button class="ctrl-btn" aria-label="Share">
			<svg width="18" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<circle cx="18" cy="5" r="3" />
				<circle cx="6" cy="12" r="3" />
				<circle cx="18" cy="19" r="3" />
				<line x1="8.6" y1="10.5" x2="15.4" y2="6.5" />
				<line x1="8.6" y1="13.5" x2="15.4" y2="17.5" />
			</svg>
		</button>
	</div>
</section>

<style>
	.stage {
		flex: 1;
		align-self: stretch;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		position: relative;
		padding: 32px;
		overflow: hidden;
		background:
			radial-gradient(circle at center, rgba(0, 93, 172, 0.1) 0%, rgba(0, 93, 172, 0) 3%) 0 0 / 40px
				40px;
		z-index: 1;
	}

	.image-wrap {
		flex: 1;
		width: 100%;
		max-width: 896px;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.product-shot {
		position: relative;
		display: flex;
		flex: 1;
		align-self: stretch;
	}

	/* The canvas is created by Threlte inside ProductViewer, so it can't be
	   targeted from here without :global. Grab cursor advertises that the
	   garment is draggable - see CameraControls.svelte. */
	.product-shot :global(canvas) {
		cursor: grab;
	}

	.product-shot :global(canvas:active) {
		cursor: grabbing;
	}

	.controls {
		position: absolute;
		bottom: 48px;
		right: 48px;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.ctrl-btn {
		width: 48px;
		height: 48px;
		border-radius: 9999px;
		border: none;
		background: rgba(255, 255, 255, 0.7);
		backdrop-filter: blur(6px);
		box-shadow:
			0 10px 15px -3px rgba(0, 0, 0, 0.1),
			0 4px 6px -4px rgba(0, 0, 0, 0.1);
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--color-ink);
	}

	.rotate-btn {
		width: auto;
		padding: 0 20px 0 16px;
		gap: 8px;
		border-radius: 9999px;
	}

	.rotate-label {
		font-family: var(--font-sans);
		font-size: 13px;
		font-weight: 500;
		white-space: nowrap;
		color: var(--color-ink);
	}
</style>
