<script lang="ts">
	interface Swatch {
		id: string;
		label: string;
		style: string;
	}

	const swatches: Swatch[] = [
		{ id: 'oxford', label: 'Oxford', style: 'background: #ffffff;' },
		{ id: 'fine-stripe', label: 'Fine Stripe', style: 'background: repeating-linear-gradient(90deg, #cbd5e1 0 1px, #ffffff 1px 8px);' },
		{ id: 'gingham', label: 'Gingham', style: 'background: #ffffff;' },
		{ id: 'micro-print', label: 'Micro-print', style: 'background: radial-gradient(circle, #94a3b8 1px, #ffffff 1px) 0 0/8px 8px;' },
		{ id: 'denim-indigo', label: 'Denim\nIndigo', style: 'background: #1e293b;' },
		{ id: 'seersucker', label: 'Seersucker', style: 'background: #f1f5f9; box-shadow: inset 0 2px 4px 1px rgba(0,0,0,0.05);' },
		{ id: 'flannel-grey', label: 'Flannel\nGrey', style: 'background: #cbd5e1;' },
		{ id: 'pique', label: 'Pique', style: 'background: repeating-linear-gradient(90deg, #94a3b8 0 1px, #e2e8f0 1px 10px);' }
	];

	let selected = $state('oxford');
</script>

<section class="drawer">
	<div class="drawer-header">
		<h2>Fabric</h2>
		<button class="close-btn" aria-label="Close">
			<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<line x1="18" y1="6" x2="6" y2="18" />
				<line x1="6" y1="6" x2="18" y2="18" />
			</svg>
		</button>
	</div>

	<div class="drawer-body">
		<div class="section">
			<div class="section-title">
				<span class="rule"></span>
				<h3>PREMIUM PATTERNS</h3>
			</div>

			<div class="swatch-grid">
				{#each swatches as swatch (swatch.id)}
					<button
						class="swatch-btn"
						class:selected={selected === swatch.id}
						onclick={() => (selected = swatch.id)}
					>
						<span class="swatch" style={swatch.style}></span>
						<span class="swatch-label">
							{#each swatch.label.split('\n') as line}
								{line}<br />
							{/each}
						</span>
					</button>
				{/each}
			</div>
		</div>

		<div class="info-card">
			<h3 class="info-title">Technical Oxford 1.0</h3>
			<p class="info-desc">
				Our most popular business fabric. High density 120/2 ply cotton with a subtle natural
				sheen and moisture-wicking properties.
			</p>
			<div class="tags">
				<span class="tag">140G/SQM</span>
				<span class="tag">EASY IRON</span>
			</div>
		</div>
	</div>
</section>

<style>
	.drawer {
		width: 400px;
		align-self: stretch;
		display: flex;
		flex-direction: column;
		background: rgba(255, 255, 255, 0.7);
		backdrop-filter: blur(6px);
		border-right: 1px solid rgba(193, 198, 212, 0.3);
		overflow: hidden;
		z-index: 2;
	}

	.drawer-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 32px 32px 33px;
		border-bottom: 1px solid rgba(193, 198, 212, 0.2);
	}

	.drawer-header h2 {
		margin: 0;
		font-family: var(--font-sans);
		font-weight: 700;
		font-size: 24px;
		color: var(--color-brand);
	}

	.close-btn {
		background: none;
		border: none;
		color: var(--color-ink);
		display: flex;
	}

	.drawer-body {
		flex: 1;
		min-height: 0;
		overflow: auto;
		padding: 32px;
		display: flex;
		flex-direction: column;
		gap: 32px;
	}

	.section {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}

	.section-title {
		display: flex;
		border-left: 2px solid var(--color-brand);
		padding-left: 14px;
	}

	.section-title h3 {
		margin: 0;
		font-family: var(--font-mono);
		font-weight: 700;
		font-size: 12px;
		letter-spacing: 1.2px;
		text-transform: uppercase;
		color: var(--color-body);
	}

	.swatch-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 24px 16px;
	}

	.swatch-btn {
		background: none;
		border: none;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
		padding: 0;
	}

	.swatch {
		width: 56px;
		height: 56px;
		border-radius: 9999px;
		border: 1px solid var(--color-border);
		display: block;
	}

	.swatch-btn.selected .swatch {
		border: 2px solid var(--color-brand);
		box-shadow:
			0 0 0 4px rgba(0, 93, 172, 0.1),
			0 1px 2px 0 rgba(0, 0, 0, 0.05);
	}

	.swatch-label {
		font-family: var(--font-mono);
		font-weight: 400;
		font-size: 10px;
		line-height: 15px;
		color: var(--color-ink);
		text-align: center;
	}

	.info-card {
		background: rgba(0, 93, 172, 0.05);
		border: 1px solid rgba(0, 93, 172, 0.2);
		border-radius: 16px;
		padding: 25px;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.info-title {
		margin: 0;
		font-family: var(--font-mono);
		font-weight: 700;
		font-size: 12px;
		letter-spacing: 0.6px;
		color: var(--color-brand);
	}

	.info-desc {
		margin: 0;
		font-family: var(--font-sans);
		font-size: 12px;
		line-height: 19.5px;
		color: var(--color-body);
	}

	.tags {
		display: flex;
		gap: 8px;
		padding-top: 8px;
	}

	.tag {
		background: rgba(255, 255, 255, 0.8);
		border: 1px solid var(--color-border);
		border-radius: 6px;
		padding: 5px 9px;
		font-family: system-ui, sans-serif;
		font-size: 10px;
		letter-spacing: -0.5px;
		text-transform: uppercase;
		color: var(--color-ink);
	}
</style>
