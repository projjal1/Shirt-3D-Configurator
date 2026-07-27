<script lang="ts">
	interface Props {
		/** Id of the open drawer, or null when they're all closed. */
		active: string | null;
		onSelect: (id: string) => void;
	}

	let { active, onSelect }: Props = $props();

	const items = [
		{ id: 'fabric', label: 'Fabric' },
		{ id: 'collar', label: 'Collar' },
		{ id: 'placket', label: 'Placket' },
		{ id: 'buttonColor', label: 'Buttons' },
		{ id: 'buttonholeThreadColor', label: 'Hole Thread' },
		{ id: 'buttonThreadColor', label: 'Btn Thread' },
		{ id: 'sleeve', label: 'Sleeve' },
		{ id: 'fit', label: 'Fit' }
	];
</script>

<aside class="sidebar">
	<div class="stack">
		{#each items as item (item.id)}
			<button class="nav-btn" class:active={active === item.id} onclick={() => onSelect(item.id)}>
				<span class="badge">
					{#if item.id === 'fabric'}
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M4 4l4 4-4 4 4 4-4 4M12 4l4 4-4 4 4 4-4 4M20 4l0 16" />
						</svg>
					{:else if item.id === 'collar'}
						<svg width="20" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M4 4l8 6 8-6M4 4v10a2 2 0 002 2h12a2 2 0 002-2V4" />
						</svg>
					{:else if item.id === 'placket'}
						<svg width="14" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M9 2v20M15 2v20" />
							<circle cx="12" cy="9" r="1.3" fill="currentColor" stroke="none" />
							<circle cx="12" cy="16" r="1.3" fill="currentColor" stroke="none" />
						</svg>
					{:else if item.id === 'buttonColor'}
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<circle cx="12" cy="12" r="9" />
							<circle cx="9" cy="9" r="1" fill="currentColor" stroke="none" />
							<circle cx="15" cy="9" r="1" fill="currentColor" stroke="none" />
							<circle cx="9" cy="15" r="1" fill="currentColor" stroke="none" />
							<circle cx="15" cy="15" r="1" fill="currentColor" stroke="none" />
						</svg>
					{:else if item.id === 'buttonholeThreadColor'}
						<!-- A buttonhole slit with stitching either side. -->
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<rect x="10" y="5" width="4" height="14" rx="2" />
							<path d="M7 8v8M17 8v8" stroke-dasharray="2 2" />
						</svg>
					{:else if item.id === 'buttonThreadColor'}
						<!-- The cross-stitch that holds a button on. -->
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<circle cx="12" cy="12" r="9" />
							<path d="M9 9l6 6M15 9l-6 6" />
						</svg>
					{:else if item.id === 'sleeve'}
						<svg width="16" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M8 2L6 9v11a2 2 0 002 2h4a2 2 0 002-2V9l-2-7" />
							<path d="M9 15h6" />
						</svg>
					{:else if item.id === 'fit'}
						<svg width="20" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M3 12h18M3 6h18M3 18h18" />
						</svg>
					{/if}
				</span>
				<span class="label">{item.label}</span>
			</button>
		{/each}
	</div>
</aside>

<style>
	.sidebar {
		width: 80px;
		align-self: stretch;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 32px 1px 32px 0;
		background: rgba(255, 255, 255, 0.9);
		backdrop-filter: blur(2px);
		border-right: 1px solid rgba(193, 198, 212, 0.3);
		z-index: 3;
	}

	.stack {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}

	.nav-btn {
		background: none;
		border: none;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
		padding: 0;
	}

	.badge {
		width: 48px;
		height: 48px;
		border-radius: 12px;
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--color-brand-light);
		color: var(--color-body);
	}

	.nav-btn.active .badge {
		background: var(--color-brand);
		color: white;
		box-shadow:
			0 10px 15px -3px rgba(0, 0, 0, 0.1),
			0 4px 6px -4px rgba(0, 0, 0, 0.1);
	}

	.label {
		font-family: var(--font-mono);
		font-weight: 400;
		font-size: 10px;
		letter-spacing: normal;
		text-transform: uppercase;
		color: var(--color-body);
	}

	.nav-btn.active .label {
		font-weight: 700;
		color: var(--color-brand);
	}
</style>
