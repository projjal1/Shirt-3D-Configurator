# Apparel Configurator

An interactive 3D custom dress-shirt configurator built with SvelteKit, Three.js, and Threlte. Customize fabrics, collar and placket styles, sleeve lengths, fits, and button and stitching colors with live 3D previews.

![Apparel Configurator — Fabric selection](docs/screenshots/fabric-configurator.png)

## Features

- **Fabric Library** — Choose from 11 patterned shirtings (stripes, checks, ginghams, and tartans) with fabric weight and care details.
- **Garment Styling** — Mix and match collar styles (Classic, Semi Spread), placket options (No Placket, Normal Placket), sleeve lengths (Full sleeves with cuffs, Half sleeves), and bottom-cut fits (Classic, Modern).
- **Buttons & Stitching** — Independently customize button colors (11 finishes), buttonhole thread (10 shades), and button cross-stitch thread (10 shades).
- **Interactive 3D Viewport**:
  - Drag horizontally to orbit around the shirt and vertically to pan up and down.
  - Scroll to zoom in and out.
  - Opening detail panels (`Collar`, `Placket`, `Buttons`, `Hole Thread`, `Btn Thread`) smoothly frames that section up close; switching back to `Fabric`, `Sleeve`, or `Fit` returns to the full garment.
  - Use **Rotate to back** to inspect the rear of the shirt, or **Zoom out** to reset the view.

## Screenshots

### Collar Close-Up

Opening detail drawers such as **Collar** automatically zooms in to highlight proportions and stitching.

![Collar customization view](docs/screenshots/collar-detail.png)

### Buttons, Placket & Stitching

Select a placket style and independently pair button finishes with contrasting buttonhole and button-attachment threads.

![Buttons and stitching close-up](docs/screenshots/buttons-stitching.png)

### Sleeve & Fit Variations

Full-garment panels return to the full silhouette so you can compare sleeve lengths, cuff styling, and hem cuts.

![Sleeve and fit customization view](docs/screenshots/sleeve-fit.png)

## Tech Stack

- **SvelteKit & Svelte 5** — UI shell and customization drawers
- **Three.js & Threlte** — Real-time 3D garment rendering and camera controls
- **Azure Static Web Apps** — Production build and hosting target

## Getting Started

```sh
npm install
npm run dev            # start the dev server
npm run dev -- --open  # start and open in your browser
```

Additional commands:

```sh
npm run check          # run type checking
npm run build          # create a production build
npm run preview        # preview the production build locally
```

## Deployment

The project is configured to build for Azure Static Web Apps. After running `npm run build`, you can test the built output locally with the Azure Static Web Apps CLI:

```sh
swa start
```
