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
 * option ID" - the `id` from that category's data file (e.g. 'collar.001'),
 * NOT a mesh name. A "None" option (one with an empty `mesh` array, like
 * plackets.json's "No Placket") is matched by its ID the same as any other.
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
	 * Force one or more OTHER categories to a specific option ID, overriding
	 * whatever the user last clicked in that category's drawer. This does not
	 * change the user's stored pick (see resolveMeshRules.ts) - it only
	 * changes what's *effectively* shown, so if the triggering condition
	 * later stops matching, the user's original pick reappears automatically.
	 */
	forceSelection?: Partial<Record<MeshVariantCategory, string>>;

	/**
	 * Mark these option IDs as unavailable in their category's drawer (shown
	 * greyed out and unclickable) while this rule is active. Purely a UI
	 * signal - it does not by itself hide any mesh. Combine with
	 * `forceSelection` when disabling the currently-active option in a
	 * category (otherwise the drawer would show a disabled option as still
	 * selected).
	 */
	disableOptions?: Partial<Record<MeshVariantCategory, string[]>>;

	/**
	 * Hide these exact mesh names outright, regardless of which category (if
	 * any) they belong to. Applied last, after everything else (including
	 * `showMeshes` below), so this always wins if a mesh name somehow ends up
	 * in both.
	 */
	hideMeshes?: string[];

	/**
	 * Show these exact mesh names - for meshes that have NO category/drawer
	 * of their own (see `dependentMeshes` in $lib/data/dependentMeshes.ts).
	 * A mesh listed there has no "natural" state to fall back to, so it
	 * defaults to hidden and is visible ONLY while a matching rule's
	 * `showMeshes` includes it - there's no need for a separate "hide it
	 * again" rule for the opposite case, that's just what happens when no
	 * rule matches.
	 *
	 * This is unrelated to `forceSelection`: a mesh that's already one of a
	 * category's selectable options (has a drawer) should always be
	 * controlled with `forceSelection`, which correctly keeps that
	 * category's exclusivity (hides its sibling options) - `showMeshes`
	 * bypasses category logic entirely and is only meant for meshes outside
	 * any category.
	 */
	showMeshes?: string[];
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
