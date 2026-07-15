import adapter from '@sveltejs/adapter-auto';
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

			// adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
			// If your environment is not supported, or you settled on a specific environment, switch out the adapter.
			// See https://svelte.dev/docs/kit/adapters for more information about adapters.
			adapter: adapter()
		})
	]
});
