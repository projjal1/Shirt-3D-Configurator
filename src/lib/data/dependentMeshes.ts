// ---------------------------------------------------------------------------
// Dependent meshes: meshes with no variant drawer of their own.
//
// Every mesh named by a variant category (see $lib/data/variantCategories.ts)
// belongs to an option the user picks from, so it always has a clear
// "natural" state - visible exactly when its option is selected. Some meshes in
// the .glb won't fit that pattern at all: no swatch, nothing to click,
// nothing the user directly controls. Their visibility is entirely a
// side-effect of OTHER categories' selections - e.g. a button-placket mesh
// that should only show for a particular fit, or a monogram mesh tied to a
// details choice that doesn't otherwise map to a single visible/hidden mesh.
//
// A mesh listed here:
//   - has no owning category, so category logic in
//     $lib/three/meshVisibility.ts never touches it
//   - defaults to HIDDEN (there's no "selected by default" concept for a
//     mesh with no drawer)
//   - becomes visible ONLY while a mesh rule's `then.showMeshes` includes it
//     (see $lib/data/meshRules.ts and $lib/types/meshRules.ts) - there's no
//     separate "hide it again" rule needed for the opposite case, that's
//     just what happens once the matching rule stops applying
//
// Ships EMPTY, same as meshRules.ts - no such mesh exists in the model yet,
// so this changes nothing about current behavior. Add a mesh's name here
// once it exists in the .glb and needs rule-driven (not drawer-driven)
// visibility, then write a rule with `showMeshes: ['that-mesh-name']`
// targeting it.
// ---------------------------------------------------------------------------

export const dependentMeshes: string[] = ["straight_cuff"];
