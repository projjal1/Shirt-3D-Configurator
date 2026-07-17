import fabrics from '$lib/data/fabrics.json';
import meshVariantsData from '$lib/data/meshVariants.json';
import type { MeshVariantCategory, MeshVariants } from '$lib/types/meshVariants';

const meshVariants = meshVariantsData as MeshVariants;

function defaultSelection(category: MeshVariantCategory): string {
	return meshVariants[category][0]?.id ?? '';
}

// Single reactive source of truth for every user-facing choice: fabric maps
// to a material texture, the rest map to mesh visibility groups defined in
// meshVariants.json. Categories with no options yet just resolve to ''.
export const configSelections = $state({
	fabric: fabrics[0].id,
	collar: defaultSelection('collar'),
	fit: defaultSelection('fit'),
	sleeve: defaultSelection('sleeve'),
	details: defaultSelection('details')
});
