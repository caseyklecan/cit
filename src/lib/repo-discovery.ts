import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";

export type RepoEntry = {
	name: string;
	absolutePath: string;
};

async function hasGitEntry(repoPath: string): Promise<boolean> {
	try {
		await stat(join(repoPath, ".git"));
		return true;
	} catch {
		return false;
	}
}

export async function listRepos(root: string): Promise<RepoEntry[]> {
	const entries = await readdir(root, { withFileTypes: true });
	const candidates: RepoEntry[] = [];
	for (const entry of entries) {
		if (!entry.isDirectory()) continue;
		const abs = join(root, entry.name);
		if (await hasGitEntry(abs)) {
			candidates.push({ name: entry.name, absolutePath: abs });
		}
	}
	candidates.sort((a, b) => a.name.localeCompare(b.name));
	return candidates;
}
