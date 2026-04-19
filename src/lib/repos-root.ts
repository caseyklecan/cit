export type ReposRootSource = "env" | "override" | "unset";

const ENV_KEY = "DEV_REPOS_ROOT";

let runtimeOverride: string | null = null;

function readEnv(): string | null {
	const raw = process.env[ENV_KEY];
	if (!raw) return null;
	const trimmed = raw.trim();
	return trimmed ? trimmed : null;
}

export function getReposRoot(): string | null {
	if (runtimeOverride !== null) return runtimeOverride;
	return readEnv();
}

export function getReposRootSource(): ReposRootSource {
	if (runtimeOverride !== null) return "override";
	if (readEnv() !== null) return "env";
	return "unset";
}

export function setReposRootOverride(path: string): void {
	const trimmed = path.trim();
	if (!trimmed) {
		runtimeOverride = null;
		return;
	}
	runtimeOverride = trimmed;
}

export function clearReposRootOverride(): void {
	runtimeOverride = null;
}
