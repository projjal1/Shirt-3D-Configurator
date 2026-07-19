import fabrics from '$lib/data/fabrics.json';
import collars from '$lib/data/collars.json';
import fits from '$lib/data/fits.json';
import sleeves from '$lib/data/sleeves.json';

// Single reactive source of truth for every user-facing choice: fabric maps
// to a material texture, the rest map to mesh visibility groups. Exported
// .glb files start with every variant mesh visible, so each category's
// default comes from its own options data's first entry (matching whatever
// order that data defines) rather than assuming a mesh should be shown -
// categories with no options data yet just default to '' (nothing shown).
export const configSelections = $state({
	fabric: fabrics[0].id,
	collar: collars[0]?.mesh ?? '',
	fit: fits[0]?.mesh ?? '',
	sleeve: sleeves[0]?.mesh ?? '',
	details: ''
});
