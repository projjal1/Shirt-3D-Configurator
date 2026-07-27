// A mesh-visibility category: exactly one of its meshes is shown at a time.
//
// Not every category needs a drawer. `button` and `buttonThread` currently
// have a single option each (see buttons.json / buttonThreads.json), so
// there's no Sidebar entry or drawer for them - but they're full categories
// all the same, which means mesh rules can already target them and adding a
// second option later is just a JSON entry plus a drawer wrapper. Anything
// with a category here MUST have a corresponding default in
// configSelections.svelte.ts: a category whose selection is undefined would
// match none of its meshes and silently hide all of them.
export type MeshVariantCategory =
	| 'collar'
	| 'fit'
	| 'sleeve'
	| 'placket'
	| 'button'
	| 'buttonThread';

/** Each category lists the exact mesh names (as authored in the .glb) that are its selectable options. */
export type MeshVariants = Record<MeshVariantCategory, string[]>;
