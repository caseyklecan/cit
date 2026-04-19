import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
	clearReposRootOverride,
	getReposRoot,
	getReposRootSource,
	setReposRootOverride,
} from "./repos-root";

const ENV_KEY = "DEV_REPOS_ROOT";

describe("repos-root", () => {
	let originalEnv: string | undefined;

	beforeEach(() => {
		originalEnv = process.env[ENV_KEY];
		clearReposRootOverride();
	});

	afterEach(() => {
		if (originalEnv === undefined) {
			delete process.env[ENV_KEY];
		} else {
			process.env[ENV_KEY] = originalEnv;
		}
		clearReposRootOverride();
	});

	it("returns null and reports source 'unset' when nothing is configured", () => {
		delete process.env[ENV_KEY];
		expect(getReposRoot()).toBeNull();
		expect(getReposRootSource()).toBe("unset");
	});

	it("returns the env var value and reports source 'env' when only the env var is set", () => {
		process.env[ENV_KEY] = "/home/user/dev";
		expect(getReposRoot()).toBe("/home/user/dev");
		expect(getReposRootSource()).toBe("env");
	});

	it("returns the runtime override and reports source 'override' when set", () => {
		delete process.env[ENV_KEY];
		setReposRootOverride("/tmp/work");
		expect(getReposRoot()).toBe("/tmp/work");
		expect(getReposRootSource()).toBe("override");
	});

	it("override wins over env var", () => {
		process.env[ENV_KEY] = "/home/user/dev";
		setReposRootOverride("/tmp/work");
		expect(getReposRoot()).toBe("/tmp/work");
		expect(getReposRootSource()).toBe("override");
	});

	it("clearReposRootOverride falls back to env var", () => {
		process.env[ENV_KEY] = "/home/user/dev";
		setReposRootOverride("/tmp/work");
		clearReposRootOverride();
		expect(getReposRoot()).toBe("/home/user/dev");
		expect(getReposRootSource()).toBe("env");
	});

	it("clearReposRootOverride with no env var returns unset", () => {
		delete process.env[ENV_KEY];
		setReposRootOverride("/tmp/work");
		clearReposRootOverride();
		expect(getReposRoot()).toBeNull();
		expect(getReposRootSource()).toBe("unset");
	});

	it("setting the override to an empty string clears it", () => {
		setReposRootOverride("/tmp/work");
		setReposRootOverride("");
		expect(getReposRootSource()).not.toBe("override");
	});

	it("trims whitespace from override path", () => {
		setReposRootOverride("  /tmp/work  ");
		expect(getReposRoot()).toBe("/tmp/work");
	});
});
