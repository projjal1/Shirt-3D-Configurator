<script lang="ts">
	const links = ['Configurator', 'Collections', 'Craftsmanship', 'Support'];
	let active = $state('Configurator');
</script>

<header class="topnav">
	<div class="inner">
		<div class="brand">
			<svg width="11" height="18" viewBox="0 0 11 18" fill="none" xmlns="http://www.w3.org/2000/svg">
				<path d="M5.5 0L11 18H8.3L7 13.5H4L2.7 18H0L5.5 0Z" fill="#005dac" />
			</svg>
			<span class="brand-name">THREAD&amp;TECH</span>
		</div>

		<nav class="nav">
			{#each links as link (link)}
				<button
					type="button"
					class="nav-link"
					class:active={link === active}
					onclick={() => (active = link)}
				>
					{link}
				</button>
			{/each}
		</nav>

		<div class="actions">
			<button class="icon-btn" aria-label="Search">
				<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<circle cx="11" cy="11" r="7" />
					<line x1="21" y1="21" x2="16.65" y2="16.65" />
				</svg>
			</button>
			<button class="icon-btn" aria-label="Account">
				<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<circle cx="12" cy="8" r="4" />
					<path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
				</svg>
			</button>
			<button class="save-btn">Save Design</button>
		</div>
	</div>
</header>

<style>
	.topnav {
		height: 64px;
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		background: rgba(255, 255, 255, 0.7);
		backdrop-filter: blur(6px);
		border-bottom: 1px solid rgba(193, 198, 212, 0.3);
		position: fixed;
		top: 0;
		left: 0;
		z-index: 10;
	}

	.inner {
		width: 100%;
		max-width: 1440px;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 40px;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.brand-name {
		font-family: var(--font-sans);
		font-weight: 700;
		font-size: 24px;
		letter-spacing: -0.6px;
		color: var(--color-brand);
	}

	.nav {
		display: flex;
		align-items: center;
		gap: 24px;
	}

	.nav-link {
		font-family: var(--font-mono);
		font-weight: 500;
		font-size: 12px;
		letter-spacing: 0.6px;
		color: var(--color-body);
		text-decoration: none;
		padding: 0 0 6px;
		border: none;
		border-bottom: 2px solid transparent;
		background: none;
	}

	.nav-link.active {
		color: var(--color-brand);
		border-bottom-color: var(--color-brand);
	}

	.actions {
		display: flex;
		align-items: center;
		gap: 16px;
	}

	.icon-btn {
		background: none;
		border: none;
		padding: 4px;
		color: var(--color-ink);
		display: flex;
	}

	.save-btn {
		background: var(--color-brand);
		color: white;
		border: none;
		border-radius: 8px;
		padding: 8px 24px;
		font-family: var(--font-mono);
		font-weight: 500;
		font-size: 12px;
		letter-spacing: 0.6px;
	}
</style>
