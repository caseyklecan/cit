import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { listRepos } from "./repo-discovery";

let scratchDir: string;

async function makeRepo(
	root: string,
	name: string,
	gitAs: "dir" | "file" = "dir",
) {
	const repoPath = join(root, name);
	await mkdir(repoPath, { recursive: true });
	if (gitAs === "dir") {
		await mkdir(join(repoPath, ".git"));
	} else {
		await writeFile(join(repoPath, ".git"), "gitdir: /somewhere\n");
	}
	return repoPath;
}

async function makeDir(root: string, name: string) {
	const p = join(root, name);
	await mkdir(p, { recursive: true });
	return p;
}

describe("repo-discovery listRepos", () => {
	beforeEach(async () => {
		scratchDir = await mkdtemp(join(tmpdir(), "cit-repos-"));
	});

	afterEach(async () => {
		await rm(scratchDir, { recursive: true, force: true });
	});

	it("returns empty array for an empty root", async () => {
		const repos = await listRepos(scratchDir);
		expect(repos).toEqual([]);
	});

	it("finds top-level directories that contain a .git directory", async () => {
		await makeRepo(scratchDir, "alpha");
		await makeRepo(scratchDir, "bravo");
		const repos = await listRepos(scratchDir);
		expect(repos.map((r) => r.name)).toEqual(["alpha", "bravo"]);
	});

	it("finds repos whose .git is a file (submodules/worktrees)", async () => {
		await makeRepo(scratchDir, "linked-worktree", "file");
		const repos = await listRepos(scratchDir);
		expect(repos.map((r) => r.name)).toEqual(["linked-worktree"]);
	});

	it("skips directories that have no .git entry", async () => {
		await makeRepo(scratchDir, "repo-a");
		await makeDir(scratchDir, "not-a-repo");
		const repos = await listRepos(scratchDir);
		expect(repos.map((r) => r.name)).toEqual(["repo-a"]);
	});

	it("sorts repos alphabetically regardless of filesystem order", async () => {
		await makeRepo(scratchDir, "zeta");
		await makeRepo(scratchDir, "alpha");
		await makeRepo(scratchDir, "middle");
		const repos = await listRepos(scratchDir);
		expect(repos.map((r) => r.name)).toEqual(["alpha", "middle", "zeta"]);
	});

	it("does not recurse below the top level", async () => {
		await makeRepo(scratchDir, "parent");
		await makeRepo(join(scratchDir, "parent"), "nested");
		const repos = await listRepos(scratchDir);
		expect(repos.map((r) => r.name)).toEqual(["parent"]);
	});

	it("throws or propagates an error when the root does not exist", async () => {
		const missing = join(scratchDir, "does-not-exist");
		await expect(listRepos(missing)).rejects.toBeDefined();
	});

	it("skips files that are not directories at the top level", async () => {
		await makeRepo(scratchDir, "a-repo");
		await writeFile(join(scratchDir, "README.md"), "hi");
		const repos = await listRepos(scratchDir);
		expect(repos.map((r) => r.name)).toEqual(["a-repo"]);
	});
});
