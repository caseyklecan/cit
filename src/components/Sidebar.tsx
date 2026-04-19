import { useParams } from "@tanstack/react-router";
import { FileTree } from "./FileTree";
import { RepoList } from "./RepoList";
import { ReposRootPrompt } from "./ReposRootPrompt";

export function Sidebar() {
	const params = useParams({ strict: false });
	const activeRepo = (params as { repo?: string }).repo;

	return (
		<aside className="flex h-full min-h-0 w-full flex-col overflow-hidden border-r border-[color:var(--sidebar-border)] bg-[color:var(--sidebar)] text-[color:var(--sidebar-foreground)]">
			<ReposRootPrompt />
			<div className="min-h-0 flex-1 overflow-y-auto">
				<RepoList />
				{activeRepo && (
					<>
						<div className="mx-3 my-2 border-t border-[color:var(--sidebar-border)]" />
						<FileTree repo={activeRepo} />
					</>
				)}
			</div>
		</aside>
	);
}
