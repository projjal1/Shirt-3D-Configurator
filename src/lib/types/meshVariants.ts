// A mesh-visibility category: exactly one of its options is active at a
// time, and only that option's meshes are shown.
//
// Not every category needs a drawer. `button` and `buttonThread` currently
// have a single option each (see buttons.json / buttonThreads.json), so
// there's no Sidebar entry or drawer for them - but they're full categories
// all the same, which means mesh rules can already target them and adding a
// second option later is just a JSON entry plus a drawer wrapper. Every
// category MUST have a default in configSelections.svelte.ts: a category
// whose selection is undefined matches no option and hides all its meshes.
export type MeshVariantCategory =
	| 'collar'
	| 'fit'
	| 'sleeve'
	| 'placket'
	| 'button'
	| 'buttonThread';

/**
 * One selectable option within a category, as far as the 3D model is
 * concerned. The option data files (collars.json, buttons.json, ...) carry
 * presentation fields too (name/file/description); this is the minimum the
 * visibility engine needs.
 *
 * `id` - NOT any mesh name - is the selection value used everywhere: it's
 * what configSelections stores, what a drawer compares for its selected
 * highlight, and what a mesh rule's `equals`/`forceSelection` matches. That
 * indirection is what lets one option own several meshes.
 *
 * `mesh` lists the exact node names (as authored in the .glb) this option
 * shows. Usually one, but an option can own several parts that always
 * appear together - e.g. the standard button covers both the placket button
 * and the collar button. An empty array is a valid "None" option (see
 * plackets.json's "No Placket"): selecting it shows nothing in the category.
 */
export interface MeshVariantOption {
	id: string;
	mesh: string[];
}

/** Every category's option list, in the order they appear in their drawer. */
export type MeshVariants = Record<MeshVariantCategory, MeshVariantOption[]>;
