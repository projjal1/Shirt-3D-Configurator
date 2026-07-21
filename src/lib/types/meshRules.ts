// ---------------------------------------------------------------------------
// Mesh rules: the "provision for rule based modifications on meshes".
//
// A rule expresses "when the user has picked X in one category, do Y to the
// mesh state" - e.g. force another category to a specific mesh, disable an
// incompatible option in a drawer, or hide a mesh outright. This lets
// product-level compatibility logic (some collar doesn't suit some sleeve,
// a detail requires a certain fit, etc.) live as small declarative data
// instead of being hand-coded into ProductViewer.svelte.
//
// See src/lib/data/meshRules.ts for the actual (currently empty) rule list
// and a worked example of how to write one, and
// src/lib/rules/resolveMeshRules.ts for how rules get evaluated.
// ---------------------------------------------------------------------------

import type { MeshVariantCategory } from './meshVariants';

/**
 * One condition: "the given category's current raw selection equals this
 * mesh name". Use `''` to match the "nothing selected" / "None" state (e.g.
 * collars.json's "No Collar" option, whose mesh is `''`).
 *
 * A rule's `when` is a list of conditions that must ALL be true (logical
 * AND). There's no OR - if you need "A or B", write two separate rules that
 * both produce the same `then`.
 */
export interface MeshRuleCondition {
	category: MeshVariantCategory;
	equals: string;
}

/**
 * What a matching rule does. Every field is optional - a rule only needs to
 * set the ones it uses.
 */
export interface MeshRuleEffect {
	/**
	 * Force one or more OTHER categories to a specific mesh value, overriding
	 * whatever the user last clicked in that category's drawer. This does not
	 * change the user's stored pick (see resolveMeshRules.ts) - it only
	 * changes what's *effectively* shown, so if the triggering condition
	 * later stops matching, the user's original pick reappears automatically.
	 */
	forceSelection?: Partial<Record<MeshVariantCategory, string>>;

	/**
	 * Mark these mesh values as unavailable in their category's drawer (shown
	 * greyed out and unclickable) while this rule is active. Purely a UI
	 * signal - it does not by itself hide any mesh. Combine with
	 * `forceSelection` when disabling the currently-active option in a
	 * category (otherwise the drawer would show a disabled option as still
	 * selected).
	 */
	disableOptions?: Partial<Record<MeshVariantCategory, string[]>>;

	/**
	 * Hide these exact mesh names outright, regardless of which category (if
	 * any) they belong to. For meshes that aren't tied to a drawer at all
	 * (e.g. a decorative/accessory mesh), this is the only way to react to a
	 * rule - `forceSelection`/`disableOptions` only make sense for meshes
	 * that are already one of a category's selectable options.
	 */
	hideMeshes?: string[];
}

export interface MeshRule {
	/** Unique, stable id - used only for debugging/logging, never matched on. */
	id: string;

	/** Human-readable explanation of *why* this rule exists. Keep it current. */
	description: string;

	/** Flip to false to keep a rule in the file (for reference) without it running. */
	enabled: boolean;

	/** All of these must match the user's raw selections for `then` to apply. */
	when: MeshRuleCondition[];

	/** What happens when every condition in `when` matches. */
	then: MeshRuleEffect;
}
