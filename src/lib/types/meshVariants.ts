export type MeshVariantCategory = 'collar' | 'fit' | 'sleeve' | 'placket';

/** Each category lists the exact mesh names (as authored in the .glb) that are its selectable options. */
export type MeshVariants = Record<MeshVariantCategory, string[]>;
