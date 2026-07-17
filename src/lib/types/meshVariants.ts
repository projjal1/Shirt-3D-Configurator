export interface MeshVariantOption {
	id: string;
	label: string;
	/** Exact mesh names (as authored in the .glb) shown when this option is selected. */
	meshNames: string[];
}

export type MeshVariantCategory = 'collar' | 'fit' | 'sleeve' | 'details';

export type MeshVariants = Record<MeshVariantCategory, MeshVariantOption[]>;
