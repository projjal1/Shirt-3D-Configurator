import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	optimizeDeps: {
		// @threlte/core's Canvas.svelte ships scoped <style> that sizes the
		// canvas to fill its container; esbuild's dependency pre-bundling
		// strips it, so keep this package out of the optimizer and let the
		// Svelte plugin compile it normally. (@threlte/extras is left in the
		// default pre-bundle — excluding it too drags in its unused
		// PerfMonitor -> three-perf -> tweakpane chain, which esbuild's CJS
		// interop can't resolve when served un-bundled.)
		exclude: ['@threlte/core']
	},
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// Fully static build for Azure Static Web Apps' Standard hosting
			// (no server runtime needed) - the whole app is a single
			// prerendered route, so no SPA fallback is required. Output lands
			// in build/, which SWA's app config should point output_location at.
			adapter: adapter({
				pages: 'build',
				assets: 'build',
				fallback: undefined,
				strict: true
			})
		})
	]
});
