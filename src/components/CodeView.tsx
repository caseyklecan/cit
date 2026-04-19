import { useEffect, useState } from "react";
import { codeToHtml } from "shiki";

async function render(code: string, lang: string): Promise<string | null> {
	try {
		return await codeToHtml(code, {
			lang,
			themes: {
				light: "github-light",
				dark: "github-dark",
			},
		});
	} catch {
		return null;
	}
}

export function CodeView({
	content,
	language,
}: {
	content: string;
	language: string;
}) {
	const [html, setHtml] = useState<string | null>(null);

	useEffect(() => {
		let cancelled = false;
		(async () => {
			let rendered = await render(content, language);
			if (rendered === null) rendered = await render(content, "txt");
			if (!cancelled) setHtml(rendered);
		})();
		return () => {
			cancelled = true;
		};
	}, [content, language]);

	const lines = content.split("\n");

	return (
		<div className="flex overflow-auto rounded-lg border border-[color:var(--border)] bg-[color:var(--card)]">
			<div
				aria-hidden
				className="sticky left-0 select-none border-r border-[color:var(--border)] bg-[color:var(--muted)] px-3 py-3 text-right font-mono text-xs leading-5 text-[color:var(--muted-foreground)]"
			>
				{lines.map((_, i) => (
					// biome-ignore lint/suspicious/noArrayIndexKey: line numbers are intrinsically positional
					<div key={`ln-${i}`}>{i + 1}</div>
				))}
			</div>
			<div className="min-w-0 flex-1 overflow-auto">
				{html ? (
					<div
						className="shiki-host [&_pre]:!m-0 [&_pre]:!p-3 [&_pre]:text-xs [&_pre]:leading-5 [&_code]:text-xs"
						// biome-ignore lint/security/noDangerouslySetInnerHtml: shiki-rendered HTML from server-side file contents
						dangerouslySetInnerHTML={{ __html: html }}
					/>
				) : (
					<pre className="m-0 p-3 text-xs leading-5">
						<code>{content}</code>
					</pre>
				)}
			</div>
		</div>
	);
}
