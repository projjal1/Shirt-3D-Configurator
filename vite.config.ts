import adapter from 'svelte-adapter-azure-swa';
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

			// Azure Static Web Apps deployment via svelte-adapter-azure-swa:
			// static assets go to build/static, and an Azure Function for SSR
			// goes to build/server (barely used here since the app's single
			// route is fully prerendered, but this keeps the door open for
			// server routes later without an adapter swap). SWA app config:
			//   app_location: ./          api_location: build/server
			//   output_location: build/static
			adapter: adapter()
		})
	]
});
