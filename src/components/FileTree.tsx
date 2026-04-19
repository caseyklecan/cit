import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import { ChevronRight, File, Folder } from "lucide-react";
import { useState } from "react";
import type { TreeNode } from "#/lib/file-tree";
import { buildFileTreeFn } from "#/lib/server-fns";
import { cn } from "#/lib/utils";

function TreeNodeView({
	node,
	depth,
	repo,
	activePath,
}: {
	node: TreeNode;
	depth: number;
	repo: string;
	activePath: string;
}) {
	const [open, setOpen] = useState(depth === 0);

	if (node.kind === "directory") {
		return (
			<li>
				<button
					type="button"
					onClick={() => setOpen((o) => !o)}
					className="flex w-full items-center gap-1 rounded-md px-2 py-0.5 text-left text-sm text-[color:var(--sidebar-foreground)] transition hover:bg-[color:var(--sidebar-accent)]"
					style={{ paddingLeft: `${depth * 12 + 8}px` }}
				>
					<ChevronRight
						className={cn(
							"h-3.5 w-3.5 transition-transform",
							open && "rotate-90",
						)}
					/>
					<Folder className="h-3.5 w-3.5 text-[color:var(--muted-foreground)]" />
					<span className="truncate">{node.name}</span>
				</button>
				{open && node.children.length > 0 && (
					<ul className="flex flex-col">
						{node.children.map((child) => (
							<TreeNodeView
								key={child.path}
								node={child}
								depth={depth + 1}
								repo={repo}
								activePath={activePath}
							/>
						))}
					</ul>
				)}
			</li>
		);
	}

	const isActive = node.path === activePath;
	return (
		<li>
			<Link
				to="/browse/$repo/$"
				params={{ repo, _splat: node.path }}
				className={cn(
					"flex items-center gap-1.5 rounded-md px-2 py-0.5 text-sm transition",
					isActive
						? "bg-[color:var(--sidebar-primary)]/20 font-medium text-[color:var(--foreground)]"
						: "text-[color:var(--sidebar-foreground)] hover:bg-[color:var(--sidebar-accent)]",
				)}
				style={{ paddingLeft: `${depth * 12 + 8}px` }}
			>
				<File className="ml-4 h-3.5 w-3.5 text-[color:var(--muted-foreground)]" />
				<span className="truncate">{node.name}</span>
			</Link>
		</li>
	);
}

export function FileTree({ repo }: { repo: string }) {
	const params = useParams({ strict: false });
	const activePath = ((params as { _splat?: string })._splat ?? "").replace(
		/^\/+/,
		"",
	);

	const { data, isLoading } = useQuery({
		queryKey: ["file-tree", repo],
		queryFn: () => buildFileTreeFn({ data: repo }),
	});

	if (isLoading) {
		return (
			<div className="px-3 py-2 text-xs text-[color:var(--muted-foreground)]">
				Loading tree…
			</div>
		);
	}

	if (!data || data.kind === "unset") return null;
	if (data.kind === "error") {
		return (
			<div className="px-3 py-2 text-xs text-[color:var(--destructive)]">
				{data.message}
			</div>
		);
	}

	if (data.nodes.length === 0) {
		return (
			<div className="px-3 py-2 text-xs italic text-[color:var(--muted-foreground)]">
				Empty repo.
			</div>
		);
	}

	return (
		<ul className="flex flex-col py-1">
			{data.nodes.map((node) => (
				<TreeNodeView
					key={node.path}
					node={node}
					depth={0}
					repo={repo}
					activePath={activePath}
				/>
			))}
		</ul>
	);
}
