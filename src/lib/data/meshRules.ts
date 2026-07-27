// ---------------------------------------------------------------------------
// Mesh compatibility rules.
//
// This list is the actual, live set of rules applied to the configurator.
// It's a `.ts` file rather than a `.json` file (unlike fabrics/collars/
// fits/sleeves) so it can hold comments and get real type-checking against
// `MeshVariantCategory` - a typo'd category name here is a compile error
// instead of a silent no-op at runtime.
//
// It ships EMPTY. That's intentional: no rule exists yet that the app needs,
// so adding this system changes nothing about current behavior. Add rules
// here as real compatibility requirements come up.
//
// HOW TO ADD A RULE
// ------------------
// Each rule reads as "when every condition in `when` matches the user's
// current raw picks, apply `then`". See src/lib/types/meshRules.ts for the
// full shape and what each `then` field does, and
// src/lib/rules/resolveMeshRules.ts for exactly how rules get evaluated
// (in particular: rules see the user's RAW picks, not each other's forced
// output - they don't cascade, which keeps a large rule list predictable).
//
// Worked examples (kept here, disabled, as copy/paste starting points):
//
// 1. Forcing/disabling another category's options:
//
// {
// 	id: 'no-collar-forces-full-sleeve',
// 	description:
// 		'A bare/open neckline reads best paired with long sleeves, so force ' +
// 		'Full Sleeve whenever No Collar is selected, and don't let Short ' +
// 		'Sleeve be picked until a collar is chosen again.',
// 	enabled: false,
// 	when: [{ category: 'collar', equals: 'collar.000' }],
// 	then: {
// 		forceSelection: { sleeve: 'sleeve.000' },
// 		disableOptions: { sleeve: ['sleeve.001'] }
// 	}
// }
//
// 2. Showing a mesh that has no category/drawer of its own (see
//    $lib/data/dependentMeshes.ts - the mesh name must be listed there too,
//    or applyMeshVisibility never touches it):
//
// {
// 	id: 'modern-fit-shows-button-placket',
// 	description:
// 		'The button-placket overlay mesh only fits the Modern Fit body shape.',
// 	enabled: false,
// 	when: [{ category: 'fit', equals: 'fit.001' }],
// 	then: {
// 		showMeshes: ['buttonPlacket']
// 	}
// }
//
// NOTE: `equals`, `forceSelection` and `disableOptions` all take option IDs
// (collars.json's `id`, e.g. 'collar.001'), NOT mesh names - one option can
// own several meshes, so the ID is the only stable handle. `showMeshes` and
// `hideMeshes` are the exception: those name meshes directly, since they
// deliberately bypass category logic. The IDs above are illustrative -
// always check the option data files for the current ones.
// ---------------------------------------------------------------------------

import type { MeshRule } from '$lib/types/meshRules';

export const meshRules: MeshRule[] = [
    {
        id: 'full-sleeve-shows-cuff',
        description:
            'The cuff overlay mesh only fits the Full Sleeve body shape.',
        enabled: true,
        when: [{ category: 'sleeve', equals: 'sleeve.000' }],
        then: {
            showMeshes: ['straight_cuff']
        }
    }
];