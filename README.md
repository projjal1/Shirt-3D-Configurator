# Apparel Configurator

A 3D shirt configurator built with SvelteKit and Three.js (via [Threlte](https://threlte.xyz)). Users pick a fabric, collar, placket, sleeve and fit style from swatch drawers, and colour the buttons, buttonhole thread and button thread independently. The choices apply live to a single glTF model — swapping in fabric textures, recolouring the button and stitching materials, and toggling between pre-modeled mesh variants. The camera orbits, pans and zooms, and frames whichever part the open drawer is about.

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
| [`$lib/three/buttonColorMaterial.ts`](src/lib/three/buttonColorMaterial.ts) | Apply each colour group's solid colour to its button/thread meshes |
| [`$lib/three/buttonMeshes.ts`](src/lib/three/buttonMeshes.ts) | The button/thread colour groups — which meshes, palette and finish |
| [`$lib/three/meshVisibility.ts`](src/lib/three/meshVisibility.ts) | Decide which mesh per category (and each dependent mesh) is shown |
| [`$lib/three/focusTargets.ts`](src/lib/three/focusTargets.ts) | Which drawer frames which part of the garment |
| [`$lib/data/variantCategories.ts`](src/lib/data/variantCategories.ts) | Assemble the mesh-variant categories from the option data files |
| [`$lib/rules/resolveMeshRules.ts`](src/lib/rules/resolveMeshRules.ts) | Evaluate mesh compatibility rules (see below) |
| [`$lib/stores/configSelections.svelte.ts`](src/lib/stores/configSelections.svelte.ts) | The reactive selection state everything else reads from |

Camera interaction lives in [CameraControls.svelte](src/lib/components/CameraControls.svelte) rather than a `$lib/three` module, since it needs Threlte's `useTask` render loop.

If you're adding a new kind of "thing the model does in response to a selection," it almost certainly belongs as a new module next to these rather than as more inline logic in `ProductViewer.svelte`.

**Fabric** is a texture swap, applied to every garment mesh via the model's UVs (normalized in Blender so tiling density matches across the torso, sleeves, collar, and fit pieces). It deliberately skips every mesh in `BUTTON_MESH_NAMES`, or the weave tiles across the buttons and stitching too.

**Button / buttonhole thread / button thread colours** are solid-colour material swaps on a fixed set of meshes, independent of both fabric and mesh visibility. The three groups are declared in [`buttonMeshes.ts`](src/lib/three/buttonMeshes.ts), which is also where each group's palette and surface finish live; one [ButtonColorDrawer.svelte](src/lib/components/ButtonColorDrawer.svelte) serves all three, since a group's id doubles as its store field and sidebar panel id. Buttons and thread deliberately use non-overlapping palettes so a button and its stitching read as two things.

> **Model gotcha**: the button materials in the `.glb` (`SHIRT.008`, `SHIRT.003`, `butoon_thread`) carry no `pbrMetallicRoughness` block, so the glTF default `metallicFactor: 1.0` applies and they render flat grey whatever colour is set. `buttonColorMaterial.ts` forces `metalness = 0` (plus a per-group roughness) to compensate — that isn't decorative, and removing it brings the grey buttons back. Fixing it in the Blender export would let it go.

**Collar / Placket / Sleeve / Fit / Button / ButtonThread** are mesh visibility toggles, not separate models. Each option names the meshes it owns:

```json
{
	"id": "collar.001",
	"name": "Classic Collar",
	"file": "classic_collar.jpg",
	"description": "A timeless collar style...",
	"mesh": ["classic"]
}
```

Only the selected option's meshes are shown; every other mesh in that category is hidden. [variantCategories.ts](src/lib/data/variantCategories.ts) assembles the categories from the option files themselves, so each file is the single source of truth for its own mesh names — there is no separate list to keep in sync.

**A selection is always an option `id`, never a mesh name.** One option can own several meshes (the standard button owns both the placket and collar buttons), so the id is the only stable handle. An option with `"mesh": []` shows nothing — see `plackets.json`'s "No Placket", useful for genuinely optional pieces. Fit and Sleeve have no such "none" option since a garment always needs one of each; every category defaults to its data file's first entry.

`button` and `buttonThread` are full mesh-variant categories with a single option each today, so they have no drawer — but they still need their default in the store, or their meshes would be hidden outright.

Every drawer is a thin wrapper around one shared [VariantDrawer.svelte](src/lib/components/VariantDrawer.svelte) - see `CollarDrawer.svelte` for the simplest example (~20 lines: data source, an accessor telling it how to read an option's value, a couple of callbacks).

### Camera

[CameraControls.svelte](src/lib/components/CameraControls.svelte) splits the mouse by hand, because OrbitControls can't put rotate and pan on the same button:

- **Horizontal drag** orbits. The polar angle is locked to the initial framing, so the garment never tumbles over its own collar or hem.
- **Vertical drag** pans — camera and orbit target move together, clamped to the model's half-height. Zoom pulls toward the orbit target, so panning the target is what makes zooming in on the collar work at all.
- **Opening a drawer** frames the part it's about. [focusTargets.ts](src/lib/three/focusTargets.ts) is the whole list of which drawer frames what; sleeve and fit are deliberately absent, since they change the silhouette and a close-up hides exactly that. The distance is measured from the part, capped so a long part like the placket still zooms, and framed from the part's top edge where the style reads.
- **The zoom-out button** appears only when the view is closer than, or panned away from, the opening framing. It returns there and reopens the Fabric drawer.

Any new camera motion must move the camera and the orbit target together, or the locked polar angle breaks.

### Adding a new fabric or mesh variant

1. Drop the swatch thumbnail in `src/lib/assets/images/<category>/`. Fabric swatches are **1024×1024 JPEG**, centre-cropped from the source rather than squashed to square — the texture tiles across the garment, so a distorted swatch shows up as a distorted weave. A non-square or non-JPEG source needs converting first: `fabricImages.ts` globs `*.jpg` only, and a `.png` entry silently resolves to an empty URL rather than erroring.
2. Add an entry to the relevant `*.json` options file with a unique `id`, listing in `mesh` the exact node names from the `.glb` (case-sensitive; check with a glTF inspector or the Blender outliner if unsure — Blender's exporter strips periods from names, so `classic.001` in Blender becomes `classic001` in the exported file).
3. If it's a brand-new category:
   - add it to the `MeshVariantCategory` union in [meshVariants.ts](src/lib/types/meshVariants.ts) — the compiler then tells you everywhere else it's needed;
   - map it to its data file in [variantCategories.ts](src/lib/data/variantCategories.ts);
   - **give it a default in [configSelections.svelte.ts](src/lib/stores/configSelections.svelte.ts)**, and add it to `meshSelections`, `effectiveSelections` and `disabledOptions` there. Miss the default and the category's selection is `undefined`, no option matches, and every mesh in it silently disappears;
   - give it a Drawer component (copy `CollarDrawer.svelte` — it's the thin `VariantDrawer` wrapper described above, not a full drawer implementation), and wire it into [Sidebar.svelte](src/lib/components/Sidebar.svelte) and [+page.svelte](src/routes/+page.svelte);
   - optionally add it to [focusTargets.ts](src/lib/three/focusTargets.ts) if opening its drawer should frame that part.

Run `npm run check` afterwards — it's the only automated check in the repo, and it catches most of the ways a step above can be missed.

### Mesh compatibility rules

There's a small rules engine for expressing "when the user picks X in one category, do Y to the mesh state" - e.g. force another category to a specific value, grey out an incompatible drawer option, or show/hide a mesh outright.

One rule is currently live: Full Sleeve shows the `straight_cuff` overlay mesh, which has no drawer of its own (see dependent meshes below).

To add a rule, edit [`$lib/data/meshRules.ts`](src/lib/data/meshRules.ts) - it has two worked, copy/paste-able examples in its header comment. Note that `equals`, `forceSelection` and `disableOptions` take option **ids**, while `showMeshes`/`hideMeshes` take **mesh names** — those two deliberately bypass category logic. The full shape is documented in [`$lib/types/meshRules.ts`](src/lib/types/meshRules.ts); the evaluation semantics (rules read the user's raw picks, not each other's forced output, so they don't cascade or chain) are documented in [`$lib/rules/resolveMeshRules.ts`](src/lib/rules/resolveMeshRules.ts).

A rule's effect is layered on top of the user's actual picks, never overwriting them (`configSelections` in the store stays raw; `effectiveSelections` is the rule-adjusted view everything else reads). That means a forced override automatically reverts to the user's original pick once the rule stops matching - it isn't destructive.

**Meshes with no drawer of their own** (nothing for the user to click, e.g. an overlay/accessory mesh that only makes sense for a particular sleeve length) are declared in [`$lib/data/dependentMeshes.ts`](src/lib/data/dependentMeshes.ts) - currently just `straight_cuff`. A mesh listed there defaults to hidden and is shown only while a rule's `then.showMeshes` includes it; category logic never touches it. Adding one is two steps: list the mesh's exact `.glb` node name in `dependentMeshes.ts`, then write a rule targeting it with `showMeshes`.

> **Svelte 5 gotcha, learned from a real regression**: `effectiveSelections` and the `getExtra*Meshes()` functions are backed by `$derived` state, exposed as getters (Svelte doesn't allow exporting a bare `$derived` binding from a module). Reading their properties only registers as a dependency of an `$effect` if the read happens directly in Svelte-compiled code - reading them inside a plain imported function that the effect merely calls (like `applyMeshVisibility`) does *not* reliably track, and the effect will silently stop re-running. Always resolve a plain snapshot inside the effect first (see `ProductViewer.svelte`'s `snapshotEffectiveSelections()`) and pass that along instead of the live getter object.
>
> A second one from the same family: **never read a `$state` variable in the same `$effect` that writes it.** Svelte disables the effect after its first run, and the symptom is remote from the cause — the feature works exactly once and then never again, with only a terse `updated at` in the console.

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
