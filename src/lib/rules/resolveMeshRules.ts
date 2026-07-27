// ---------------------------------------------------------------------------
// The mesh rules engine.
//
// Pure logic, no Three.js/Svelte imports - it just takes the user's raw
// category picks plus the rule list and works out what should *effectively*
// happen. That keeps it trivial to reason about (and unit-test, if this
// project grows a test suite later) independently of rendering.
//
// Used from src/lib/stores/configSelections.svelte.ts, which feeds it the
// live selections and exposes its output as derived state for both the 3D
// viewer (src/lib/three/meshVisibility.ts) and the option drawers (which
// grey out disabled options).
// ---------------------------------------------------------------------------

import type { MeshVariantCategory } from '$lib/types/meshVariants';
import type { MeshRule } from '$lib/types/meshRules';

export interface MeshRuleResolution {
	/**
	 * The user's raw selections with any matching rule's `forceSelection`
	 * layered on top. Use this - not the raw selections - for anything that
	 * decides what's actually shown (mesh visibility, a drawer's "selected"
	 * highlight).
	 */
	effectiveSelections: Record<MeshVariantCategory, string>;

	/**
	 * Per-category set of mesh values that should render as disabled in
	 * their drawer right now. Purely a UI hint - it doesn't affect what's
	 * visible on the model by itself.
	 */
	disabledOptions: Record<MeshVariantCategory, Set<string>>;

	/** Mesh names to hide outright, on top of normal per-category visibility. */
	extraHiddenMeshes: Set<string>;

	/**
	 * Mesh names to show that have no category of their own (see
	 * $lib/data/dependentMeshes.ts) - these default to hidden, and this is
	 * the only thing that can make one visible.
	 */
	extraVisibleMeshes: Set<string>;
}

/**
 * Evaluate every enabled rule against `rawSelections` and collect their
 * combined effect.
 *
 * Important: conditions are always checked against `rawSelections` - the
 * user's actual last picks - never against another rule's forced output.
 * Rules therefore don't cascade or chain, which trades a little expressive
 * power (a rule can't react to what a different rule forced) for a system
 * that's simple to predict no matter how many rules pile up: order in the
 * array never matters, and two rules can never loop off each other. If a
 * future rule genuinely needs to react to another rule's effect, that's
 * usually a sign the two should be merged into one rule with a combined
 * `when`.
 *
 * If two enabled rules force the same category to different values, the
 * later rule in the array wins (plain object assignment order) - avoid
 * writing rules that conflict like that, since the result depends on array
 * order rather than anything meaningful.
 */
export function resolveMeshRules(
	rawSelections: Record<MeshVariantCategory, string>,
	rules: MeshRule[]
): MeshRuleResolution {
	const effectiveSelections: Record<MeshVariantCategory, string> = { ...rawSelections };
	const disabledOptions: Record<MeshVariantCategory, Set<string>> = {
		collar: new Set(),
		fit: new Set(),
		sleeve: new Set(),
		placket: new Set(),
		button: new Set(),
		buttonThread: new Set()
	};
	const extraHiddenMeshes = new Set<string>();
	const extraVisibleMeshes = new Set<string>();

	for (const rule of rules) {
		if (!rule.enabled) continue;

		const allConditionsMatch = rule.when.every(
			(condition) => rawSelections[condition.category] === condition.equals
		);
		if (!allConditionsMatch) continue;

		if (rule.then.forceSelection) {
			for (const category of Object.keys(rule.then.forceSelection) as MeshVariantCategory[]) {
				effectiveSelections[category] = rule.then.forceSelection[category]!;
			}
		}

		if (rule.then.disableOptions) {
			for (const category of Object.keys(rule.then.disableOptions) as MeshVariantCategory[]) {
				for (const meshName of rule.then.disableOptions[category]!) {
					disabledOptions[category].add(meshName);
				}
			}
		}

		if (rule.then.showMeshes) {
			for (const meshName of rule.then.showMeshes) extraVisibleMeshes.add(meshName);
		}

		if (rule.then.hideMeshes) {
			for (const meshName of rule.then.hideMeshes) extraHiddenMeshes.add(meshName);
		}
	}

	return { effectiveSelections, disabledOptions, extraHiddenMeshes, extraVisibleMeshes };
}
