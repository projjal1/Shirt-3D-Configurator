<script lang="ts">
	// ---------------------------------------------------------------------
	// VariantDrawer: the shared shell behind every category drawer
	// (FabricDrawer, CollarDrawer, FitDrawer, SleeveDrawer).
	//
	// All four used to be near-identical copy-pasted files (~180 lines each,
	// same markup/CSS, differing only in which data/image-resolver/store
	// field they used). This is that shared implementation; each category's
	// own drawer component is now a thin ~15-line wrapper that just supplies
	// its data source and a couple of callbacks - see CollarDrawer.svelte for
	// the simplest example, or FabricDrawer.svelte for one that also uses
	// the optional `tags` support.
	//
	// Generic over the option shape (fabric options have `tags`, mesh-variant
	// options have `mesh`) via `getValue` - a caller-supplied function that
	// extracts whatever field identifies an option (fabric compares by `id`;
	// collar/fit/sleeve compare by `mesh`, since that's what actually drives
	// the 3D model).
	// ---------------------------------------------------------------------

	export interface VariantOption {
		id: string;
		name: string;
		/** Image-swatch options only - see `imageUrl` below. */
		file?: string;
		/** Solid-color-swatch options only (e.g. buttonColors.json) - a CSS color string. */
		color?: string;
		description: string;
		/** Fabric-only: short spec badges shown in the info card (e.g. "140G/SQM"). */
		tags?: string[];
		[key: string]: unknown;
	}

	interface Props {
		/** Drawer header, e.g. "Collar". */
		title: string;
		/** Small label above the swatch grid, e.g. "COLLAR STYLES". */
		sectionLabel: string;
		options: VariantOption[];
		/**
		 * Resolves an option's `file` to a loadable image URL (each category has
		 * its own asset folder/glob). Mutually exclusive with `swatchColor` -
		 * provide exactly one, depending on whether options are pictured swatches
		 * or solid colors.
		 */
		imageUrl?: (file: string) => string;
		/** Renders a solid-color circle instead of an image swatch - a CSS color string (e.g. option.color). */
		swatchColor?: (option: VariantOption) => string;
		/** Extracts the comparable value from an option - `f => f.id` for fabric, `o => o.mesh` for mesh variants. */
		getValue: (option: VariantOption) => string;
		/** The currently-active value (compare against `getValue(option)`). Pass the store's `effectiveSelections` field, not the raw one, so a rule-forced value highlights correctly. */
		selectedValue: string;
		onSelect: (value: string) => void;
		/**
		 * Values a mesh rule has currently ruled out (see $lib/data/meshRules.ts)
		 * - rendered disabled/unclickable. Omit for drawers that don't
		 * participate in rules (fabric).
		 */
		disabledValues?: Set<string>;
	}

	let {
		title,
		sectionLabel,
		options,
		imageUrl,
		swatchColor,
		getValue,
		selectedValue,
		onSelect,
		disabledValues
	}: Props = $props();

	const active = $derived(options.find((o) => getValue(o) === selectedValue) ?? options[0]);
</script>

<section class="drawer">
	<div class="drawer-header">
		<h2>{title}</h2>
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
				<h3>{sectionLabel}</h3>
			</div>

			<div class="swatch-grid">
				{#each options as option (option.id)}
					{@const value = getValue(option)}
					{@const isDisabled = disabledValues?.has(value) ?? false}
					<button
						class="swatch-btn"
						class:selected={selectedValue === value}
						class:disabled={isDisabled}
						disabled={isDisabled}
						title={isDisabled ? 'Unavailable with your current selections' : undefined}
						onclick={() => onSelect(value)}
					>
						<span
							class="swatch"
							style={swatchColor
								? `background-color: ${swatchColor(option)};`
								: `background-image: url(${imageUrl?.(option.file ?? '')});`}
						></span>
						<span class="swatch-label">{option.name}</span>
					</button>
				{/each}
			</div>
		</div>

		{#if active}
			<div class="info-card">
				<h3 class="info-title">{active.name}</h3>
				<p class="info-desc">{active.description}</p>
				{#if active.tags && active.tags.length > 0}
					<div class="tags">
						{#each active.tags as tag (tag)}
							<span class="tag">{tag}</span>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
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
		background-size: cover;
		background-position: center;
	}

	.swatch-btn.selected .swatch {
		border: 2px solid var(--color-brand);
		box-shadow:
			0 0 0 4px rgba(0, 93, 172, 0.1),
			0 1px 2px 0 rgba(0, 0, 0, 0.05);
	}

	/* Rule-disabled option (see $lib/data/meshRules.ts): visually muted and
	   non-interactive, but still shown (not removed) so the user understands
	   why a swatch they might expect is missing/unclickable rather than it
	   silently disappearing. */
	.swatch-btn.disabled {
		cursor: not-allowed;
	}

	.swatch-btn.disabled .swatch {
		opacity: 0.35;
		filter: grayscale(0.6);
	}

	.swatch-btn.disabled .swatch-label {
		opacity: 0.5;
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
