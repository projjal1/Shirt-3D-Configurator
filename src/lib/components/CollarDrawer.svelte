<script lang="ts">
	// `selectedValue` reads `effectiveSelections` (not the raw store) so a
	// mesh rule that forces the collar highlights correctly here even when
	// the user didn't literally click it; `disabledValues` greys out options
	// a rule has ruled out given the other categories' current picks. Both
	// are always safe reads with zero rules defined (see meshRules.ts) -
	// effectiveSelections.collar just equals configSelections.collar, and
	// disabledOptions.collar is an empty Set.
	import VariantDrawer from './VariantDrawer.svelte';
	import collars from '$lib/data/collars.json';
	import { collarImageUrl } from '$lib/data/collarImages';
	import {
		configSelections,
		effectiveSelections,
		disabledOptions
	} from '$lib/stores/configSelections.svelte';
</script>

<VariantDrawer
	title="Collar"
	sectionLabel="COLLAR STYLES"
	options={collars}
	imageUrl={collarImageUrl}
	getValue={(collar) => collar.mesh as string}
	selectedValue={effectiveSelections.collar}
	disabledValues={disabledOptions.collar}
	onSelect={(mesh) => (configSelections.collar = mesh)}
/>
