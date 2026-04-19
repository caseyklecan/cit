import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import { Folder, FolderOpen } from "lucide-react";
import { listReposFn } from "#/lib/server-fns";
import { cn } from "#/lib/utils";

export function RepoList() {
	const { data, isLoading } = useQuery({
		queryKey: ["repos-list"],
		queryFn: () => listReposFn(),
	});
	const params = useParams({ strict: false });
	const activeRepo = (params as { repo?: string }).repo;

	if (isLoading) {
		return (
			<div className="px-3 py-2 text-xs text-[color:var(--muted-foreground)]">
				Loading repos…
			</div>
		);
	}

	if (!data || data.kind === "unset") {
		return (
			<div className="px-3 py-2 text-xs italic text-[color:var(--muted-foreground)]">
				Set a repos root above to see your projects.
			</div>
		);
	}

	if (data.kind === "error") {
		return (
			<div className="px-3 py-2 text-xs text-[color:var(--destructive)]">
				{data.message}
			</div>
		);
	}

	if (data.repos.length === 0) {
		return (
			<div className="px-3 py-2 text-xs italic text-[color:var(--muted-foreground)]">
				No git repositories found under{" "}
				<span className="font-mono">{data.root}</span>.
			</div>
		);
	}

	return (
		<ul className="flex flex-col gap-0.5 py-2">
			{data.repos.map((repo) => {
				const isActive = repo.name === activeRepo;
				return (
					<li key={repo.name}>
						<Link
							to="/browse/$repo/$"
							params={{ repo: repo.name, _splat: "" }}
							className={cn(
								"mx-2 flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition",
								isActive
									? "bg-[color:var(--sidebar-primary)]/15 text-[color:var(--foreground)] font-medium"
									: "text-[color:var(--sidebar-foreground)] hover:bg-[color:var(--sidebar-accent)]",
							)}
						>
							{isActive ? (
								<FolderOpen className="h-4 w-4 text-[color:var(--sidebar-primary)]" />
							) : (
								<Folder className="h-4 w-4 text-[color:var(--muted-foreground)]" />
							)}
							<span className="truncate">{repo.name}</span>
						</Link>
					</li>
				);
			})}
		</ul>
	);
}
