import fabrics from '$lib/data/fabrics.json';
import collars from '$lib/data/collars.json';
import fits from '$lib/data/fits.json';
import sleeves from '$lib/data/sleeves.json';
import plackets from '$lib/data/plackets.json';
import buttons from '$lib/data/buttons.json';
import buttonThreads from '$lib/data/buttonThreads.json';
import buttonColors from '$lib/data/buttonColors.json';
import threadColors from '$lib/data/threadColors.json';
import { meshRules } from '$lib/data/meshRules';
import { resolveMeshRules } from '$lib/rules/resolveMeshRules';
import type { MeshVariantCategory } from '$lib/types/meshVariants';

// ---------------------------------------------------------------------------
// configSelections: the single reactive source of truth for every
// user-facing choice. `fabric` maps to a material texture; `collar`/`fit`/
// `sleeve`/`placket` each map to a mesh-visibility group (which one mesh in
// that category is shown - see src/lib/types/meshVariants.ts).
//
// Every selection is an option ID (e.g. 'collar.001'), never a mesh name -
// one option can own several meshes, so the ID is the only stable handle.
// See $lib/types/meshVariants.ts.
//
// Exported .glb files start with every variant mesh visible, so each
// category's default comes from its own options data's first entry
// (whatever order that data defines) rather than assuming a mesh should be
// shown. A data file can put a "None" (empty `mesh` array) option first if
// the model should start without that part - plackets.json does; fit/sleeve
// have no such "none" concept (a garment always needs one of each), so
// their first real option is the default instead.
// ---------------------------------------------------------------------------
export const configSelections = $state({
	fabric: fabrics[0].id,
	collar: collars[0]?.id ?? '',
	fit: fits[0]?.id ?? '',
	sleeve: sleeves[0]?.id ?? '',
	placket: plackets[0]?.id ?? '',
	// button/buttonThread are mesh-variant categories with only one option
	// today, so they have no drawer - but they still need a default here or
	// their meshes would be hidden outright (see meshVariants.ts).
	button: buttons[0]?.id ?? '',
	buttonThread: buttonThreads[0]?.id ?? '',
	// One field per button-color group (see $lib/three/buttonMeshes.ts) - the
	// button, the buttonhole thread and the button thread each have their own
	// drawer, palette and default, and are colored independently. Field names
	// match the group ids.
	buttonColor: buttonColors[0].id,
	buttonholeThreadColor: threadColors[0].id,
	buttonThreadColor: threadColors[0].id
});

// ---------------------------------------------------------------------------
// Rule-adjusted ("effective") state, layered on top of the raw picks above.
//
// `configSelections` always holds exactly what the user last clicked in each
// drawer - it's never overwritten by a rule. That matters: if a rule forces
// `sleeve` to a specific value while some other category is selected, and
// the user later changes that other category away again, their *original*
// sleeve pick should reappear on its own rather than staying stuck on the
// forced value. Deriving the rule-adjusted view instead of mutating the raw
// store gets that behavior for free.
//
// Only collar/fit/sleeve/placket participate in rules (fabric is a material
// choice, not a mesh-visibility one, so it's intentionally excluded here).
//
// Consumers:
//   - src/lib/components/ProductViewer.svelte reads `effectiveSelections`
//     (not `configSelections`) to decide which mesh is visible per category,
//     shows anything in `getExtraVisibleMeshes()` that has no category of
//     its own (see $lib/data/dependentMeshes.ts), and hides anything in
//     `getExtraHiddenMeshes()` outright.
//   - Each category's Drawer component (via VariantDrawer.svelte) reads
//     `disabledOptions` to grey out mesh values a rule has ruled out given
//     the *other* categories' current picks, and reads `effectiveSelections`
//     (not `configSelections`) so a forced value highlights as "selected"
//     even though the user didn't literally click it.
//
// Svelte doesn't allow exporting a bare `$derived` binding from a module
// (https://svelte.dev/e/derived_invalid_export) - only `$state` survives
// being re-exported directly, the way `configSelections` above is. Derived
// values have to be exposed as getters/functions instead, which is exactly
// what `effectiveSelections`/`disabledOptions` (get-accessor objects) and
// `getExtraHiddenMeshes()`/`getExtraVisibleMeshes()` below do.
//
// IMPORTANT caveat learned the hard way: a getter's read only reliably
// registers as a dependency of a $effect/$derived if it happens directly in
// Svelte-compiled code (a component's script/template, another $effect or
// $derived body) - NOT if it happens only inside a plain imported function
// that some Svelte-compiled code merely calls with the getter object as an
// argument. Consumers of these exports should read every property they need
// directly in their own effect/derived body (building a plain snapshot
// object if several are needed) rather than handing the live getter object
// through to a helper function and reading it only there. See
// ProductViewer.svelte's snapshotEffectiveSelections() for the pattern.
// ---------------------------------------------------------------------------
const meshSelections = $derived({
	collar: configSelections.collar,
	fit: configSelections.fit,
	sleeve: configSelections.sleeve,
	placket: configSelections.placket,
	button: configSelections.button,
	buttonThread: configSelections.buttonThread
} satisfies Record<MeshVariantCategory, string>);

const ruleResolution = $derived(resolveMeshRules(meshSelections, meshRules));

export const effectiveSelections: Record<MeshVariantCategory, string> = {
	get collar() {
		return ruleResolution.effectiveSelections.collar;
	},
	get fit() {
		return ruleResolution.effectiveSelections.fit;
	},
	get sleeve() {
		return ruleResolution.effectiveSelections.sleeve;
	},
	get placket() {
		return ruleResolution.effectiveSelections.placket;
	},
	get button() {
		return ruleResolution.effectiveSelections.button;
	},
	get buttonThread() {
		return ruleResolution.effectiveSelections.buttonThread;
	}
};

export const disabledOptions: Record<MeshVariantCategory, Set<string>> = {
	get collar() {
		return ruleResolution.disabledOptions.collar;
	},
	get fit() {
		return ruleResolution.disabledOptions.fit;
	},
	get sleeve() {
		return ruleResolution.disabledOptions.sleeve;
	},
	get placket() {
		return ruleResolution.disabledOptions.placket;
	},
	get button() {
		return ruleResolution.disabledOptions.button;
	},
	get buttonThread() {
		return ruleResolution.disabledOptions.buttonThread;
	}
};

export function getExtraHiddenMeshes(): Set<string> {
	return ruleResolution.extraHiddenMeshes;
}

export function getExtraVisibleMeshes(): Set<string> {
	return ruleResolution.extraVisibleMeshes;
}
