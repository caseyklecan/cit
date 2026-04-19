import { Link } from "@tanstack/react-router";
import { GitBranch } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
	return (
		<header className="flex-shrink-0 border-b border-[color:var(--border)] bg-[color:var(--header-bg)] px-4 backdrop-blur-lg">
			<nav className="flex items-center gap-3 py-3">
				<Link
					to="/"
					className="inline-flex items-center gap-2 rounded-full border border-[color:var(--chip-line)] bg-[color:var(--chip-bg)] px-3 py-1.5 text-sm font-semibold text-[color:var(--foreground)] no-underline shadow-sm sm:px-4 sm:py-2"
				>
					<GitBranch className="h-4 w-4 text-[color:var(--orchid)]" />
					<span className="display-title">cit</span>
					<span className="text-xs font-normal text-[color:var(--muted-foreground)]">
						code-in-tree
					</span>
				</Link>
				<div className="ml-auto">
					<ThemeToggle />
				</div>
			</nav>
		</header>
	);
}
