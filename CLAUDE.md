# CLAUDE.md

A 3D shirt configurator: SvelteKit 2 / Svelte 5 (runes) + Three.js via Threlte. The user picks fabric, collar, placket, button/thread colours, sleeve and fit; the choices apply live to a single Draco-compressed `.glb` that already contains every mesh variant.

`README.md` is current and is the reference for the tech stack, the per-category data model, the mesh-rules engine, Draco decoder wiring and Azure SWA deployment — including the step-by-step checklist for adding a fabric, a variant option or a whole new category. Read it before changing how selections drive the model. This file covers what neither the code nor the README tells you: the traps, and how to work in this repo.

Both files were written against the code as of commit `d7da500`. A change that invalidates something stated here should update it in the same commit — the previous README drifted for several features and cost real time.

## Commands

```bash
npm run check
```

That's `svelte-check` — the only automated check in the repo. **There are no tests.** Run it after every change; it catches the category/type mismatches that otherwise surface as a silently invisible mesh.

Never start the dev server with `npm run dev` from a tool call — use the `preview_start` tool with the `apparel-configurator` entry in `.claude/launch.json` (port 5173).

## Architecture

Data files → reactive store → rules → three.js modules → components.

- `src/lib/data/*.json` — the selectable options per category. One file per category, and each is the **single source of truth** for its own mesh names.
- `src/lib/data/variantCategories.ts` — assembles the categories from those files. Replaced a former `meshVariants.json` that duplicated mesh names; don't reintroduce a second list.
- `src/lib/stores/configSelections.svelte.ts` — raw user picks, plus the rule-adjusted `effectiveSelections` layered on top. Raw picks are never overwritten, so a rule-forced value reverts on its own when the rule stops matching.
- `src/lib/three/*.ts` — one module per "thing the model does in response to a selection". New behaviour of that kind belongs in a new module here, not inline in `ProductViewer.svelte`.
- `src/lib/components/` — every drawer is a thin wrapper around `VariantDrawer.svelte`.
- `blender-model/*.blend` — the source the `.glb` is exported from, tracked in the repo. Some problems are better fixed there than worked around in code; say so when that's the case.

Each of these files has a header comment explaining its own reasoning. Read it before changing the file; several encode a bug that has already been fixed once.

## Things that will bite you

**Selections are option IDs, never mesh names.** One option can own several meshes (the standard button owns both the placket and collar buttons), so the ID is the only stable handle. `equals` / `forceSelection` / `disableOptions` in `meshRules.ts` take IDs; only `showMeshes` / `hideMeshes` take mesh names.

**A category in `variantCategories.ts` MUST have a default in `configSelections`.** Without one its selection is `undefined`, no option matches, and every mesh in that category silently disappears.

**Mesh names must match the `.glb` node names exactly**, case included. Blender's exporter strips periods, so `classic.001` becomes `classic001`. To get ground truth, parse the glTF JSON chunk out of the `.glb` rather than guessing.

**Getter reads only track as reactive dependencies inside Svelte-compiled code.** `effectiveSelections` and `getExtra*Meshes()` are `$derived` behind getters (Svelte can't export a bare `$derived`). Reading them only inside a plain imported function does *not* register a dependency and the effect silently stops re-running. Build a local snapshot in the effect body first — see `snapshotEffectiveSelections()` in `ProductViewer.svelte`.

**Never read a `$state` variable in the same effect that writes it.** Svelte disables the effect after the first run, and the symptom is remote from the cause: the feature works exactly once and then never again, with only a terse `updated at` console error.

**The `.glb`'s button materials have no `pbrMetallicRoughness` block**, so the glTF default `metallicFactor: 1.0` applies and they render flat grey whatever colour you set. `buttonColorMaterial.ts` forces `metalness = 0` to compensate. Don't "simplify" that away.

**`fabricMaterial.ts` skips every mesh in `BUTTON_MESH_NAMES`**, or the garment weave tiles across the buttons and stitching. That list lives in its own module (`buttonMeshes.ts`) because both material modules need it and neither may import the other — a previous arrangement caused a module-init `ReferenceError`.

## Camera

`CameraControls.svelte` splits interaction by hand because OrbitControls can't put rotate and pan on the same mouse button:

- horizontal drag orbits; the polar angle is **locked** to the initial framing
- vertical drag **pans** (camera and orbit target move together), clamped to the model's half-height
- opening a drawer for a specific part glides the view to it; `focusTargets.ts` is the whole list of which drawers frame what
- the focus re-runs on selection changes, not just on drawer changes — a part that isn't on the garment yet (the no-placket default) has nothing to measure, so the view is left alone until one is picked

Zoom pulls toward the orbit target, which is why panning the target is what makes zooming into the collar work at all. Any new camera motion must move camera and target together, or the locked polar angle breaks.

## Verifying 3D behaviour

The in-app browser pane runs with `document.hidden === true`, so **`requestAnimationFrame` never fires and the entire three.js frame loop is stopped**. Anything computed in `useTask` — camera glides, damping, the `zoomedIn` flag — cannot be observed there, and an unchanging value proves nothing.

What does work: Svelte effects, DOM state, and click handlers all run normally. To check 3D state, add a temporary `window.__debug*` assignment inside an `$effect` (not `useTask`), drive the UI with synthetic clicks via `javascript_tool`, and read it back. Remove the hook before committing. Reload the page rather than trusting HMR after several edits.

This is a proof of concept — prefer shipping behaviour over exhaustive visual verification, and say plainly what you could not verify.

## Conventions

Comments explain **why**, at length, in a header block per module — matching the existing density is expected here, not optional. Prefer deriving a value in one place over restating it; several past bugs were two lists drifting apart.

Commit each change with a message that explains the reasoning, not just the diff. `git commit -m` with a PowerShell here-string breaks on quotes and apostrophes in the body — write the message to a scratchpad file and use `git commit -F` instead.

Prefer `git add <path>` over `git add -A`: the working tree often carries unrelated edits (a `.blend` file, an in-progress tweak) that shouldn't ride along in your commit.
