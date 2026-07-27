<footer class="footer">
	<div class="inner">
		<!-- Copyright year should be current-->
		<span class="copy">© {new Date().getFullYear()} <strong>THREAD&amp;TECH</strong> PRECISION MASTER TAILORS</span>
		<div class="links">
			<button type="button">PRIVACY</button>
			<button type="button">TERMS</button>
			<button type="button">CONTACT</button>
		</div>
	</div>
</footer>

<style>
	.footer {
		width: 100%;
		background: white;
		border-top: 1px solid rgba(193, 198, 212, 0.3);
		padding: 17px 0 16px;
	}

	.inner {
		max-width: 1440px;
		margin: 0 auto;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 40px;
	}

	.copy,
	.links button {
		font-family: var(--font-mono);
		font-size: 10px;
		letter-spacing: 2px;
		text-transform: uppercase;
		color: var(--color-body);
		text-decoration: none;
		background: none;
		border: none;
		padding: 0;
	}

	.copy strong {
		color: var(--color-brand);
		font-weight: 500;
	}

	.links {
		display: flex;
		gap: 32px;
	}
</style>
