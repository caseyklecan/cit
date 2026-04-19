import type { ReposRootSource } from "#/lib/repos-root";
import { cn } from "#/lib/utils";

const LABEL: Record<ReposRootSource, string> = {
	env: "from env",
	override: "override",
	unset: "not set",
};

const CLASS: Record<ReposRootSource, string> = {
	env: "bg-[color:var(--sage)]/25 text-[color:var(--moss)] border-[color:var(--sage)]/40",
	override:
		"bg-[color:var(--blush)]/25 text-[color:var(--plum)] border-[color:var(--blush)]/50",
	unset:
		"bg-[color:var(--muted)] text-[color:var(--muted-foreground)] border-[color:var(--border)]",
};

export function ReposRootBadge({ source }: { source: ReposRootSource }) {
	return (
		<span
			className={cn(
				"inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider",
				CLASS[source],
			)}
			title={`Repos root source: ${LABEL[source]}`}
		>
			{LABEL[source]}
		</span>
	);
}
