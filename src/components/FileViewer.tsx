import { useQuery } from "@tanstack/react-query";
import { FileX, Image as ImageIcon } from "lucide-react";
import { readFileFn } from "#/lib/server-fns";
import { CodeView } from "./CodeView";
import { ImageView } from "./ImageView";
import { MarkdownView } from "./MarkdownView";

function formatBytes(n: number): string {
	if (n < 1024) return `${n} B`;
	if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
	return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export function FileViewer({ repo, path }: { repo: string; path: string }) {
	const { data, isLoading, error } = useQuery({
		queryKey: ["file", repo, path],
		queryFn: () => readFileFn({ data: { repo, path } }),
	});

	if (!path) {
		return (
			<div className="flex h-full items-center justify-center text-sm text-[color:var(--muted-foreground)]">
				Select a file from the tree on the left.
			</div>
		);
	}

	if (isLoading) {
		return (
			<div className="p-4 text-sm text-[color:var(--muted-foreground)]">
				Loading…
			</div>
		);
	}

	if (error || !data) {
		return (
			<div className="p-4 text-sm text-[color:var(--destructive)]">
				Failed to load file.
			</div>
		);
	}

	if (data.kind === "error") {
		return (
			<div className="p-4 text-sm text-[color:var(--destructive)]">
				{data.message}
			</div>
		);
	}
	if (data.kind === "unset") {
		return (
			<div className="p-4 text-sm text-[color:var(--muted-foreground)]">
				No repos root configured.
			</div>
		);
	}

	const result = data.result;
	return (
		<div className="flex flex-col gap-3 p-4">
			<div className="flex items-center gap-2 text-xs">
				<span className="font-mono text-[color:var(--muted-foreground)]">
					{repo}
				</span>
				<span className="text-[color:var(--muted-foreground)]">/</span>
				<span className="font-mono font-semibold text-[color:var(--foreground)]">
					{path}
				</span>
			</div>

			{result.kind === "text" && (
				<CodeView content={result.content} language={result.language} />
			)}
			{result.kind === "markdown" && <MarkdownView content={result.content} />}
			{result.kind === "image" && (
				<ImageView dataUrl={result.dataUrl} mime={result.mime} />
			)}
			{result.kind === "binary" && (
				<div className="flex items-center gap-2 rounded-lg border border-[color:var(--border)] bg-[color:var(--card)] p-6 text-sm text-[color:var(--muted-foreground)]">
					<FileX className="h-5 w-5" />
					Binary file ({formatBytes(result.bytes)})
				</div>
			)}
			{result.kind === "too-large" && (
				<div className="flex items-center gap-2 rounded-lg border border-[color:var(--border)] bg-[color:var(--card)] p-6 text-sm text-[color:var(--muted-foreground)]">
					<ImageIcon className="h-5 w-5" />
					File is too large to render ({formatBytes(result.bytes)}).
				</div>
			)}
		</div>
	);
}
