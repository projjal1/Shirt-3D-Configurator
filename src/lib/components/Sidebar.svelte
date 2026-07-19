<script lang="ts">
	interface Props {
		active: string;
		onSelect: (id: string) => void;
	}

	let { active, onSelect }: Props = $props();

	const items = [
		{ id: 'fabric', label: 'Fabric' },
		{ id: 'collar', label: 'Collar' },
		{ id: 'sleeve', label: 'Sleeve' },
		{ id: 'fit', label: 'Fit' },
		{ id: 'details', label: 'Details' }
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
					{:else if item.id === 'sleeve'}
						<svg width="16" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M8 2L6 9v11a2 2 0 002 2h4a2 2 0 002-2V9l-2-7" />
							<path d="M9 15h6" />
						</svg>
					{:else if item.id === 'fit'}
						<svg width="20" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M3 12h18M3 6h18M3 18h18" />
						</svg>
					{:else}
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<circle cx="12" cy="12" r="3" />
							<path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1-1.6 1.7 1.7 0 00-1.9.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1 1.7 1.7 0 00-.3-1.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.9.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.9-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.9V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" />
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
