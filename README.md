# Apparel Configurator

A 3D shirt configurator built with SvelteKit and Three.js (via [Threlte](https://threlte.xyz)). Users pick a fabric, collar, fit, and sleeve style from swatch drawers, and the choices apply live to a single glTF model — swapping in fabric textures and toggling between pre-modeled mesh variants.

## Tech stack

- **SvelteKit 2 / Svelte 5** (runes) for the UI and app shell
- **Three.js** + **Threlte** (`@threlte/core`) for the 3D viewport
- **`GLTFLoader`** + **`DRACOLoader`** to load the garment model (Draco-compressed to keep the `.glb` small)
- **`svelte-adapter-azure-swa`** to build for Azure Static Web Apps

## Getting started

```sh
npm install
npm run dev          # start the dev server
npm run dev -- --open  # ...and open it in a browser
```

Other scripts:

```sh
npm run check   # svelte-check (type checking)
npm run build   # production build
```

## Architecture

The garment is a single `.glb` ([src/lib/assets/models/model.glb](src/lib/assets/models/model.glb)) exported from Blender with every mesh variant present (e.g. both collar styles, both sleeve lengths) and Draco geometry compression enabled. The app decides what's visible and what texture it wears — nothing is baked in.

[ProductViewer.svelte](src/lib/components/ProductViewer.svelte) is deliberately thin - it just wires together small, single-purpose modules rather than doing everything inline. Each has a comment block at the top explaining its role in more depth:

| Module | Responsibility |
| --- | --- |
| [`$lib/three/modelLoader.ts`](src/lib/three/modelLoader.ts) | Load the `.glb` (Draco-compressed) and index its meshes by name |
| [`$lib/three/modelNormalize.ts`](src/lib/three/modelNormalize.ts) | Scale/center the loaded model, compute camera framing distance |
| [`$lib/three/fabricMaterial.ts`](src/lib/three/fabricMaterial.ts) | Fabric texture loading/caching, applying one to every garment mesh |
| [`$lib/three/meshVisibility.ts`](src/lib/three/meshVisibility.ts) | Decide which mesh per category (and each dependent mesh) is shown |
| [`$lib/rules/resolveMeshRules.ts`](src/lib/rules/resolveMeshRules.ts) | Evaluate mesh compatibility rules (see below) |
| [`$lib/stores/configSelections.svelte.ts`](src/lib/stores/configSelections.svelte.ts) | The reactive selection state everything else reads from |

If you're adding a new kind of "thing the model does in response to a selection," it almost certainly belongs as a new module next to these rather than as more inline logic in `ProductViewer.svelte`.

**Fabric** is a texture swap, applied to every garment mesh via the model's UVs (normalized in Blender so tiling density matches across the torso, sleeves, collar, and fit pieces).

**Collar / Fit / Sleeve** are mesh visibility toggles, not separate models. [meshVariants.json](src/lib/data/meshVariants.json) maps each category to the exact mesh names in the `.glb`:

```json
{
	"collar": ["collar1", "collar2"],
	"fit": ["fit1", "fit2"],
	"sleeve": ["sleeve1", "sleeve2"]
}
```

Only the mesh matching the current selection is shown; the rest are hidden. This is fully generic — adding a new category means adding an entry here plus a matching options file, no code changes.

Each category's selectable options (thumbnail, label, description, and which mesh name it maps to) live in their own data file: [fabrics.json](src/lib/data/fabrics.json), [collars.json](src/lib/data/collars.json), [fits.json](src/lib/data/fits.json), [sleeves.json](src/lib/data/sleeves.json). A `mesh: ""` entry (see `collars.json`'s "No Collar") hides every mesh in that category — useful for genuinely optional pieces. Fit and Sleeve have no such "none" option since a garment always needs one of each; they default to their JSON's first entry instead.

Every drawer (Fabric/Collar/Fit/Sleeve) is a thin wrapper around one shared [VariantDrawer.svelte](src/lib/components/VariantDrawer.svelte) - see `CollarDrawer.svelte` for the simplest example (~20 lines: data source, an accessor telling it how to read an option's value, a couple of callbacks).

### Adding a new fabric or mesh variant

1. Drop the swatch thumbnail in `src/lib/assets/images/<category>/` (images are pre-normalized to a common square resolution so tiling stays consistent — match that when adding new ones).
2. Add an entry to the relevant `*.json` options file, pointing `mesh` at the exact node name from the `.glb` (case-sensitive; check with a glTF inspector or the Blender outliner if unsure — Blender's exporter strips periods from names, so `classic.001` in Blender becomes `classic001` in the exported file).
3. If it's a brand-new category, add it to [meshVariants.json](src/lib/data/meshVariants.json), give it a Drawer component (copy `CollarDrawer.svelte` - it's the thin `VariantDrawer` wrapper described above, not a full drawer implementation), and wire it into [Sidebar.svelte](src/lib/components/Sidebar.svelte) and [+page.svelte](src/routes/+page.svelte).

### Mesh compatibility rules

There's a small rules engine for expressing "when the user picks X in one category, do Y to the mesh state" - e.g. force another category to a specific value, grey out an incompatible drawer option, or show/hide a mesh outright. It ships with **zero active rules** (no compatibility requirement exists yet), so it changes nothing about current behavior until you add one.

To add a rule, edit [`$lib/data/meshRules.ts`](src/lib/data/meshRules.ts) - it has two worked, copy/paste-able examples in its header comment. The full shape is documented in [`$lib/types/meshRules.ts`](src/lib/types/meshRules.ts); the evaluation semantics (rules read the user's raw picks, not each other's forced output, so they don't cascade or chain) are documented in [`$lib/rules/resolveMeshRules.ts`](src/lib/rules/resolveMeshRules.ts).

A rule's effect is layered on top of the user's actual picks, never overwriting them (`configSelections` in the store stays raw; `effectiveSelections` is the rule-adjusted view everything else reads). That means a forced override automatically reverts to the user's original pick once the rule stops matching - it isn't destructive.

**Meshes with no drawer of their own** (nothing for the user to click, e.g. an overlay/accessory mesh that only makes sense for a particular fit) are declared in [`$lib/data/dependentMeshes.ts`](src/lib/data/dependentMeshes.ts) - also empty by default. A mesh listed there defaults to hidden and is shown only while a rule's `then.showMeshes` includes it; `meshVariants.json`/category logic never touches it. Adding one is two steps: list the mesh's exact `.glb` node name in `dependentMeshes.ts`, then write a rule targeting it with `showMeshes`.

> **Svelte 5 gotcha, learned from a real regression**: `effectiveSelections` and the `getExtra*Meshes()` functions are backed by `$derived` state, exposed as getters (Svelte doesn't allow exporting a bare `$derived` binding from a module). Reading their properties only registers as a dependency of an `$effect` if the read happens directly in Svelte-compiled code - reading them inside a plain imported function that the effect merely calls (like `applyMeshVisibility`) does *not* reliably track, and the effect will silently stop re-running. Always resolve a plain snapshot inside the effect first (see `ProductViewer.svelte`'s `snapshotEffectiveSelections()`) and pass that along instead of the live getter object.

### Draco decoder files

The model requires `KHR_draco_mesh_compression` to load. The decoder files three.js ships (`draco_decoder.js`, `draco_decoder.wasm`, `draco_wasm_wrapper.js`) are copied into [static/draco/](static/draco) so they're served at a stable URL — `$lib/three/modelLoader.ts` points `DRACOLoader.setDecoderPath()` there. If you re-export the model without Draco compression, this wiring is harmless but unnecessary.

## Deployment (Azure Static Web Apps)

The app builds via [`svelte-adapter-azure-swa`](https://github.com/geoffrich/svelte-adapter-azure-swa), which splits output into a static site and a (mostly unused, since every route here is prerendered) Azure Function for SSR:

```
build/
├── static/   # HTML, JS, CSS, images, model — this is output_location
└── server/   # Azure Function app (sk_render) — this is api_location
```

When configuring the Azure resource or its GitHub Actions workflow:

| Setting           | Value          |
| ------------------ | -------------- |
| `app_location`     | `./`           |
| `api_location`      | `build/server` |
| `output_location`   | `build/static` |

[staticwebapp.config.json](staticwebapp.config.json) declares the `.glb`/`.gltf` MIME types (not in every host's default map) and a navigation fallback for the SPA shell.

### Local emulation

`swa-cli.config.json` is set up for the [Azure Static Web Apps CLI](https://github.com/Azure/static-web-apps-cli):

```sh
npm run build
swa start
```

`swa start` shells out to Azure Functions Core Tools, which only supports Node LTS versions the Azure Functions runtime has certified (currently up to Node 20/22 — **not** the latest `current` release line). If `swa start` complains about your Node version, run it under a supported version via a version manager (e.g. `nvm use 20`) rather than your default global Node.

Actual deployment (Azure resource creation, CI/CD workflow, deploy tokens) is a manual/local step — this repo doesn't include a GitHub Actions workflow or any deployment secrets.
