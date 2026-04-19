import { createServerFn } from "@tanstack/react-start";
import { readFile } from "./file-contents";
import { buildFileTree } from "./file-tree";
import { listRepos } from "./repo-discovery";
import {
	clearReposRootOverride,
	getReposRoot,
	getReposRootSource,
	type ReposRootSource,
	setReposRootOverride,
} from "./repos-root";

export type ReposState = {
	root: string | null;
	source: ReposRootSource;
};

export const getReposStateFn = createServerFn({ method: "GET" }).handler(
	(): ReposState => ({
		root: getReposRoot(),
		source: getReposRootSource(),
	}),
);

export const setReposRootOverrideFn = createServerFn({ method: "POST" })
	.inputValidator((data: unknown) => {
		if (typeof data !== "string") {
			throw new Error("Override path must be a string");
		}
		return data;
	})
	.handler(({ data }): ReposState => {
		setReposRootOverride(data);
		return { root: getReposRoot(), source: getReposRootSource() };
	});

export const clearReposRootOverrideFn = createServerFn({
	method: "POST",
}).handler((): ReposState => {
	clearReposRootOverride();
	return { root: getReposRoot(), source: getReposRootSource() };
});

export const listReposFn = createServerFn({ method: "GET" }).handler(
	async () => {
		const root = getReposRoot();
		if (!root) {
			return { kind: "unset" as const };
		}
		try {
			const repos = await listRepos(root);
			return { kind: "ok" as const, root, repos };
		} catch (error) {
			return {
				kind: "error" as const,
				root,
				message: error instanceof Error ? error.message : String(error),
			};
		}
	},
);

export const buildFileTreeFn = createServerFn({ method: "GET" })
	.inputValidator((data: unknown) => {
		if (typeof data !== "string" || !data) {
			throw new Error("Repo name is required");
		}
		return data;
	})
	.handler(async ({ data: repoName }) => {
		const root = getReposRoot();
		if (!root) return { kind: "unset" as const };
		try {
			const nodes = await buildFileTree(`${root}/${repoName}`);
			return { kind: "ok" as const, nodes };
		} catch (error) {
			return {
				kind: "error" as const,
				message: error instanceof Error ? error.message : String(error),
			};
		}
	});

export const readFileFn = createServerFn({ method: "GET" })
	.inputValidator((data: unknown) => {
		if (
			!data ||
			typeof data !== "object" ||
			!("repo" in data) ||
			!("path" in data) ||
			typeof (data as { repo: unknown }).repo !== "string" ||
			typeof (data as { path: unknown }).path !== "string"
		) {
			throw new Error("readFileFn expects { repo: string; path: string }");
		}
		return data as { repo: string; path: string };
	})
	.handler(async ({ data }) => {
		const root = getReposRoot();
		if (!root) return { kind: "unset" as const };
		try {
			const result = await readFile(`${root}/${data.repo}`, data.path);
			return { kind: "ok" as const, result };
		} catch (error) {
			return {
				kind: "error" as const,
				message: error instanceof Error ? error.message : String(error),
			};
		}
	});
