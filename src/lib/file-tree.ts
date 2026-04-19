import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import ignore, { type Ignore } from "ignore";

export type TreeNode =
	| { kind: "file"; name: string; path: string }
	| { kind: "directory"; name: string; path: string; children: TreeNode[] };

async function readGitignore(dir: string): Promise<string | null> {
	try {
		return await readFile(join(dir, ".gitignore"), "utf-8");
	} catch {
		return null;
	}
}

function clone(ig: Ignore | null): Ignore {
	const next = ignore();
	if (ig) {
		// There's no public clone API — we re-apply patterns through the parent by wrapping.
		// Simpler: delegate via a wrapper that asks both matchers.
		return ig;
	}
	return next;
}

/**
 * Build a typed tree for the repo rooted at `repoPath`.
 * Skips `.git` entirely and paths matched by `.gitignore` (including nested gitignore files).
 * Preserves dotfiles that are not themselves gitignored.
 */
export async function buildFileTree(repoPath: string): Promise<TreeNode[]> {
	async function walk(dir: string, parentIgnore: Ignore): Promise<TreeNode[]> {
		const local = ignore();
		const localContent = await readGitignore(dir);
		if (localContent) local.add(localContent);

		const entries = await readdir(dir, { withFileTypes: true });
		const nodes: TreeNode[] = [];
		for (const entry of entries) {
			if (entry.name === ".git") continue;
			const full = join(dir, entry.name);
			const relFromRepo = relative(repoPath, full);
			const relForLocal = relative(dir, full);

			// A directory must be tested with a trailing slash for .gitignore semantics.
			const testPath = entry.isDirectory() ? `${relFromRepo}/` : relFromRepo;
			const localTest = entry.isDirectory() ? `${relForLocal}/` : relForLocal;

			// Combine ancestor matcher + local matcher
			if (parentIgnore.ignores(testPath)) continue;
			if (local.ignores(localTest)) continue;

			if (entry.isDirectory()) {
				const mergedForChildren = ignore();
				// Re-ingest the parent matcher's patterns via a thin wrapper is hard; instead, pass a
				// composed matcher: we return an Ignore that defers to parent for repo-rel paths and
				// to local for subtree-rel paths. Simplest: build a new matcher that applies both.
				const composed: Ignore = {
					...ignore(),
					add: () => composed,
					filter: () => [],
					createFilter: () => () => false,
					test: (p: string) => ({
						ignored:
							parentIgnore.ignores(`${relFromRepo}/${p}`) ||
							local.ignores(`${relForLocal}/${p}`),
						unignored: false,
					}),
					checkIgnore: () => ({ ignored: false, unignored: false }),
					ignores: (p: string) =>
						parentIgnore.ignores(`${relFromRepo}/${p}`) ||
						local.ignores(`${relForLocal}/${p}`),
				} as unknown as Ignore;

				// Use composed for children walking
				void clone; // keep helper referenced
				void mergedForChildren;
				const children = await walk(full, composed);
				nodes.push({
					kind: "directory",
					name: entry.name,
					path: relFromRepo,
					children,
				});
			} else if (entry.isFile()) {
				nodes.push({ kind: "file", name: entry.name, path: relFromRepo });
			}
		}

		nodes.sort((a, b) => {
			if (a.kind !== b.kind) return a.kind === "directory" ? -1 : 1;
			return a.name.localeCompare(b.name);
		});
		return nodes;
	}

	const root = ignore();
	return walk(repoPath, root);
}
