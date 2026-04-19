import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
	return (
		<div className="flex h-full items-center justify-center p-8 text-center text-[color:var(--muted-foreground)]">
			<div className="flex max-w-md flex-col gap-3">
				<p className="text-xs font-semibold uppercase tracking-wider text-[color:var(--orchid)]">
					Welcome
				</p>
				<h1 className="display-title text-3xl font-bold text-[color:var(--foreground)]">
					Pick a repo from the sidebar.
				</h1>
				<p className="text-sm">
					If you don't see any yet, set your development root in the sidebar
					above.
				</p>
			</div>
		</div>
	);
}
