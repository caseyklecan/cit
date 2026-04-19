export function ImageView({
	dataUrl,
	mime,
}: {
	dataUrl: string;
	mime: string;
}) {
	return (
		<div className="flex items-center justify-center rounded-lg border border-[color:var(--border)] bg-[color:var(--card)] p-6">
			<img
				src={dataUrl}
				alt=""
				className="max-h-[70vh] max-w-full rounded-md object-contain"
				loading="lazy"
			/>
			<span className="sr-only">{mime}</span>
		</div>
	);
}
