import { useQuery, useQueryClient } from "@tanstack/react-query";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import {
	clearReposRootOverrideFn,
	getReposStateFn,
	setReposRootOverrideFn,
} from "#/lib/server-fns";
import { ReposRootBadge } from "./ReposRootBadge";

export function ReposRootPrompt() {
	const queryClient = useQueryClient();
	const { data } = useQuery({
		queryKey: ["repos-state"],
		queryFn: () => getReposStateFn(),
	});
	const [draft, setDraft] = useState("");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);

	async function submit() {
		setError(null);
		setBusy(true);
		try {
			await setReposRootOverrideFn({ data: draft });
			setDraft("");
			await queryClient.invalidateQueries();
		} catch (e) {
			setError(e instanceof Error ? e.message : String(e));
		} finally {
			setBusy(false);
		}
	}

	async function reset() {
		setError(null);
		setBusy(true);
		try {
			await clearReposRootOverrideFn();
			await queryClient.invalidateQueries();
		} finally {
			setBusy(false);
		}
	}

	const root = data?.root ?? null;
	const source = data?.source ?? "unset";

	return (
		<div className="flex flex-col gap-2 border-b border-[color:var(--sidebar-border)] p-3">
			<div className="flex items-center justify-between gap-2">
				<span className="text-xs font-semibold uppercase tracking-wider text-[color:var(--muted-foreground)]">
					Repos root
				</span>
				<ReposRootBadge source={source} />
			</div>

			{root ? (
				<p className="truncate rounded-md bg-[color:var(--muted)] px-2 py-1 font-mono text-xs text-[color:var(--foreground)]">
					{root}
				</p>
			) : (
				<p className="text-xs italic text-[color:var(--muted-foreground)]">
					No path set. Enter one to begin.
				</p>
			)}

			<form
				className="flex gap-1"
				onSubmit={(e) => {
					e.preventDefault();
					void submit();
				}}
			>
				<Input
					placeholder="/Users/you/Development"
					value={draft}
					onChange={(e) => setDraft(e.target.value)}
					className="h-8 text-xs"
					disabled={busy}
				/>
				<Button
					type="submit"
					size="sm"
					disabled={busy || !draft.trim()}
					className="h-8"
				>
					Set
				</Button>
			</form>

			{source === "override" && (
				<Button
					type="button"
					variant="ghost"
					size="sm"
					onClick={() => void reset()}
					disabled={busy}
					className="h-7 justify-start px-2 text-xs"
				>
					<RotateCcw className="mr-1 h-3 w-3" /> Reset to env default
				</Button>
			)}

			{error && (
				<p className="text-xs text-[color:var(--destructive)]">{error}</p>
			)}
		</div>
	);
}
