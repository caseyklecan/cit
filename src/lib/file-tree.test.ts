import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { buildFileTree, type TreeNode } from "./file-tree";

let repo: string;

async function setup() {
	repo = await mkdtemp(join(tmpdir(), "cit-tree-"));
}

async function teardown() {
	await rm(repo, { recursive: true, force: true });
}

async function writeTree(
	entries: Array<[string, string | null]>,
): Promise<void> {
	for (const [relPath, content] of entries) {
		const full = join(repo, relPath);
		if (content === null) {
			await mkdir(full, { recursive: true });
		} else {
			await mkdir(join(full, ".."), { recursive: true });
			await writeFile(full, content);
		}
	}
}

function flatten(nodes: TreeNode[]): string[] {
	const out: string[] = [];
	const walk = (ns: TreeNode[], prefix: string) => {
		for (const n of ns) {
			const p = prefix ? `${prefix}/${n.name}` : n.name;
			out.push(p);
			if (n.kind === "directory") walk(n.children, p);
		}
	};
	walk(nodes, "");
	return out.sort();
}

describe("buildFileTree", () => {
	beforeEach(setup);
	afterEach(teardown);

	it("returns an empty tree for an empty repo", async () => {
		const nodes = await buildFileTree(repo);
		expect(nodes).toEqual([]);
	});

	it("includes regular files and directories", async () => {
		await writeTree([
			["src/index.ts", "hi"],
			["README.md", "readme"],
		]);
		const flat = flatten(await buildFileTree(repo));
		expect(flat).toContain("README.md");
		expect(flat).toContain("src");
		expect(flat).toContain("src/index.ts");
	});

	it("preserves dotfiles (they are not hidden by default)", async () => {
		await writeTree([
			[".env", "SECRET=1"],
			[".gitignore", "node_modules\n"],
			["src/index.ts", "hi"],
		]);
		const flat = flatten(await buildFileTree(repo));
		expect(flat).toContain(".env");
		expect(flat).toContain(".gitignore");
	});

	it("skips paths listed in the root .gitignore", async () => {
		await writeTree([
			[".gitignore", "node_modules\ndist\n"],
			["src/app.ts", "x"],
			["node_modules/pkg/index.js", "x"],
			["dist/bundle.js", "x"],
		]);
		const flat = flatten(await buildFileTree(repo));
		expect(flat).toContain("src/app.ts");
		expect(flat).not.toContain("node_modules");
		expect(flat).not.toContain("dist");
	});

	it("respects nested .gitignore — an ignore in a subdirectory applies to that subtree", async () => {
		await writeTree([
			[".gitignore", ""],
			["lib/.gitignore", "generated/\n"],
			["lib/src.ts", "x"],
			["lib/generated/out.ts", "x"],
			["app/generated/out.ts", "x"],
		]);
		const flat = flatten(await buildFileTree(repo));
		expect(flat).toContain("lib/src.ts");
		expect(flat).not.toContain("lib/generated");
		expect(flat).toContain("app/generated/out.ts");
	});

	it("returns all files when there is no .gitignore", async () => {
		await writeTree([
			["a.ts", "x"],
			["b.ts", "x"],
			["dir/c.ts", "x"],
		]);
		const flat = flatten(await buildFileTree(repo));
		expect(flat).toContain("a.ts");
		expect(flat).toContain("b.ts");
		expect(flat).toContain("dir/c.ts");
	});

	it("does not impose a depth limit", async () => {
		await writeTree([["a/b/c/d/e/f.ts", "x"]]);
		const flat = flatten(await buildFileTree(repo));
		expect(flat).toContain("a/b/c/d/e/f.ts");
	});

	it("sorts entries at each level: directories first, then files, both alphabetical", async () => {
		await writeTree([
			["z-file.ts", "x"],
			["a-file.ts", "x"],
			["m-dir/inner.ts", "x"],
			["b-dir/inner.ts", "x"],
		]);
		const tree = await buildFileTree(repo);
		const names = tree.map((n) => n.name);
		expect(names).toEqual(["b-dir", "m-dir", "a-file.ts", "z-file.ts"]);
	});
});
