<script lang="ts">
	import shirtImage from '$lib/assets/images/shirt-phoenix-white.jpg';

	let hotspotActive = $state(false);
</script>

<section class="stage">
	<div class="title-block">
		<span class="eyebrow">TAILORED SERIES</span>
		<h1 class="product-title">Phoenix White <span class="dim">Config.24</span></h1>
	</div>

	<div class="image-wrap">
		<div class="product-shot">
			<img src={shirtImage} alt="Phoenix White tailored shirt" />

			<button
				class="hotspot"
				style="left: 50%; top: 18%;"
				onmouseenter={() => (hotspotActive = true)}
				onmouseleave={() => (hotspotActive = false)}
				aria-label="Spread Collar detail"
			>
				<span class="hotspot-dot"></span>
				{#if hotspotActive}
					<span class="tooltip">Spread Collar: Active</span>
				{/if}
			</button>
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
		<button class="ctrl-btn" aria-label="Rotate">
			<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<path d="M23 4v6h-6" />
				<path d="M1 20v-6h6" />
				<path d="M3.5 9a9 9 0 0114.85-3.36L23 10M1 14l4.65 4.36A9 9 0 0020.5 15" />
			</svg>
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

	.title-block {
		position: absolute;
		top: 48px;
		left: 48px;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.eyebrow {
		font-family: var(--font-mono);
		font-size: 16px;
		letter-spacing: 3.2px;
		text-transform: uppercase;
		color: var(--color-body);
		opacity: 0.7;
	}

	.product-title {
		margin: 0;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 40px;
		letter-spacing: -1px;
		color: var(--color-ink);
	}

	.dim {
		font-weight: 400;
		color: rgba(0, 93, 172, 0.4);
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
		width: 512px;
		max-width: 100%;
		filter: drop-shadow(0 35px 35px rgba(0, 0, 0, 0.15));
	}

	.product-shot img {
		width: 100%;
		height: auto;
		border-radius: 4px;
	}

	.hotspot {
		position: absolute;
		background: none;
		border: none;
		padding: 0;
		width: 16px;
		height: 16px;
		transform: translate(-50%, -50%);
	}

	.hotspot-dot {
		display: block;
		width: 16px;
		height: 16px;
		border-radius: 9999px;
		background: var(--color-brand);
		border: 2px solid white;
		box-shadow:
			0 10px 15px -3px rgba(0, 0, 0, 0.1),
			0 4px 6px -4px rgba(0, 0, 0, 0.1);
	}

	.tooltip {
		position: absolute;
		bottom: calc(100% + 12px);
		left: 50%;
		transform: translateX(-50%);
		background: #0d1c2d;
		backdrop-filter: blur(6px);
		color: white;
		font-size: 11px;
		white-space: nowrap;
		padding: 8px 16px;
		border-radius: 8px;
		box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
	}

	.tooltip::after {
		content: '';
		position: absolute;
		bottom: -4px;
		left: 50%;
		transform: translateX(-50%) rotate(45deg);
		width: 8px;
		height: 8px;
		background: #0d1c2d;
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
</style>
