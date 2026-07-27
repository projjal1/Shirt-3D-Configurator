<script lang="ts">
	import TopNav from '$lib/components/TopNav.svelte';
	import Sidebar from '$lib/components/Sidebar.svelte';
	import FabricDrawer from '$lib/components/FabricDrawer.svelte';
	import CollarDrawer from '$lib/components/CollarDrawer.svelte';
	import PlacketDrawer from '$lib/components/PlacketDrawer.svelte';
	import ButtonColorDrawer from '$lib/components/ButtonColorDrawer.svelte';
	import FitDrawer from '$lib/components/FitDrawer.svelte';
	import SleeveDrawer from '$lib/components/SleeveDrawer.svelte';
	import Stage from '$lib/components/Stage.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import { BUTTON_COLOR_GROUP_IDS, type ButtonColorGroup } from '$lib/three/buttonMeshes';

	let activePanel = $state('fabric');

	// The sidebar/panel ids for the button-color groups are the group ids
	// themselves (see buttonMeshes.ts), so opening one of those panels is
	// enough to tell the viewer what to zoom to.
	const focusGroup = $derived(
		BUTTON_COLOR_GROUP_IDS.includes(activePanel as ButtonColorGroup)
			? (activePanel as ButtonColorGroup)
			: null
	);
</script>

<div class="app-shell">
	<TopNav />

	<div class="viewport-margin">
		<main class="viewport">
			<Sidebar active={activePanel} onSelect={(id) => (activePanel = id)} />

			{#if activePanel === 'fabric'}
				<FabricDrawer />
			{:else if activePanel === 'collar'}
				<CollarDrawer />
			{:else if activePanel === 'placket'}
				<PlacketDrawer />
			{:else if activePanel === 'buttonColor'}
				<ButtonColorDrawer group="buttonColor" />
			{:else if activePanel === 'buttonholeThreadColor'}
				<ButtonColorDrawer group="buttonholeThreadColor" />
			{:else if activePanel === 'buttonThreadColor'}
				<ButtonColorDrawer group="buttonThreadColor" />
			{:else if activePanel === 'sleeve'}
				<SleeveDrawer />
			{:else if activePanel === 'fit'}
				<FitDrawer />
			{/if}

			<div class="stage-area">
				<Stage {focusGroup} />
			</div>
		</main>
	</div>

	<Footer />
</div>

<style>
	.app-shell {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}

	.viewport-margin {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		padding-top: 64px;
		width: 100%;
	}

	.viewport {
		flex: 1;
		min-height: 640px;
		display: flex;
		align-items: stretch;
		background: #f2f4f7;
		overflow: hidden;
		isolation: isolate;
	}

	.stage-area {
		flex: 1;
		position: relative;
		display: flex;
	}
</style>
