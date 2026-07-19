const images = import.meta.glob('$lib/assets/images/sleeves/*.jpg', {
	eager: true,
	query: '?url',
	import: 'default'
}) as Record<string, string>;

export function sleeveImageUrl(file: string): string {
	const entry = Object.entries(images).find(([path]) => path.endsWith('/' + file));
	return entry?.[1] ?? '';
}
