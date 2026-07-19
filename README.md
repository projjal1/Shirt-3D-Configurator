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

## How the model is driven

The garment is a single `.glb` ([src/lib/assets/models/model.glb](src/lib/assets/models/model.glb)) exported from Blender with every mesh variant present (e.g. both collar styles, both sleeve lengths) and Draco geometry compression enabled. The app decides what's visible and what texture it wears — nothing is baked in.

**Fabric** is a texture swap. [ProductViewer.svelte](src/lib/components/ProductViewer.svelte) loads a texture per fabric selection and tiles it across every garment mesh via the model's UVs (normalized in Blender so tiling density matches across the torso, sleeves, collar, and fit pieces).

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

### Adding a new fabric or mesh variant

1. Drop the swatch thumbnail in `src/lib/assets/images/<category>/` (images are pre-normalized to a common square resolution so tiling stays consistent — match that when adding new ones).
2. Add an entry to the relevant `*.json` options file, pointing `mesh` at the exact node name from the `.glb` (case-sensitive; check with a glTF inspector or the Blender outliner if unsure — Blender's exporter strips periods from names, so `classic.001` in Blender becomes `classic001` in the exported file).
3. If it's a brand-new category, add it to [meshVariants.json](src/lib/data/meshVariants.json), give it a Drawer component (copy an existing one, e.g. `CollarDrawer.svelte`), and wire it into [Sidebar.svelte](src/lib/components/Sidebar.svelte) and [+page.svelte](src/routes/+page.svelte).

### Draco decoder files

The model requires `KHR_draco_mesh_compression` to load. The decoder files three.js ships (`draco_decoder.js`, `draco_decoder.wasm`, `draco_wasm_wrapper.js`) are copied into [static/draco/](static/draco) so they're served at a stable URL — `ProductViewer.svelte` points `DRACOLoader.setDecoderPath()` there. If you re-export the model without Draco compression, this wiring is harmless but unnecessary.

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
