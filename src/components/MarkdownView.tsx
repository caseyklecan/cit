import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "#/components/ui/button";
import { CodeView } from "./CodeView";

export function MarkdownView({ content }: { content: string }) {
	const [mode, setMode] = useState<"raw" | "preview">("raw");

	return (
		<div className="flex flex-col gap-3">
			<div className="flex items-center gap-1">
				<Button
					variant={mode === "raw" ? "default" : "outline"}
					size="sm"
					onClick={() => setMode("raw")}
				>
					Raw
				</Button>
				<Button
					variant={mode === "preview" ? "default" : "outline"}
					size="sm"
					onClick={() => setMode("preview")}
				>
					Preview
				</Button>
			</div>

			{mode === "raw" ? (
				<CodeView content={content} language="markdown" />
			) : (
				<article className="prose prose-sm max-w-none rounded-lg border border-[color:var(--border)] bg-[color:var(--card)] p-4 dark:prose-invert">
					<ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
				</article>
			)}
		</div>
	);
}
