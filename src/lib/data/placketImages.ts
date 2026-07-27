const images = import.meta.glob('$lib/assets/images/plackets/*.{jpg,png}', {
	eager: true,
	query: '?url',
	import: 'default'
}) as Record<string, string>;

export function placketImageUrl(file: string): string {
	const entry = Object.entries(images).find(([path]) => path.endsWith('/' + file));
	return entry?.[1] ?? '';
}
