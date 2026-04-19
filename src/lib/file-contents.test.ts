import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
	type FileReadResult,
	LARGE_FILE_THRESHOLD_BYTES,
	readFile,
} from "./file-contents";

let repo: string;

async function setup() {
	repo = await mkdtemp(join(tmpdir(), "cit-fc-"));
}

async function teardown() {
	await rm(repo, { recursive: true, force: true });
}

async function writeAt(relPath: string, content: Buffer | string) {
	const full = join(repo, relPath);
	await mkdir(join(full, ".."), { recursive: true });
	await writeFile(full, content);
}

describe("readFile", () => {
	beforeEach(setup);
	afterEach(teardown);

	it("reads a text file and tags it with the detected language", async () => {
		await writeAt("src/index.ts", "export const x = 1;\n");
		const result = await readFile(repo, "src/index.ts");
		expect(result.kind).toBe("text");
		if (result.kind === "text") {
			expect(result.content).toContain("export const x");
			expect(result.language).toBe("ts");
		}
	});

	it("tags markdown as its own kind", async () => {
		await writeAt("README.md", "# hi\n");
		const result = await readFile(repo, "README.md");
		expect(result.kind).toBe("markdown");
	});

	it("returns an image kind with a data URL for supported image MIMEs", async () => {
		const pngMagic = Buffer.from([
			0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
		]);
		await writeAt("logo.png", pngMagic);
		const result = await readFile(repo, "logo.png");
		expect(result.kind).toBe("image");
		if (result.kind === "image") {
			expect(result.mime).toBe("image/png");
			expect(result.dataUrl.startsWith("data:image/png;base64,")).toBe(true);
		}
	});

	it("returns a too-large placeholder for files at or above the 1 MiB threshold", async () => {
		const big = Buffer.alloc(LARGE_FILE_THRESHOLD_BYTES + 10, 65);
		await writeAt("big.txt", big);
		const result = await readFile(repo, "big.txt");
		expect(result.kind).toBe("too-large");
		if (result.kind === "too-large") {
			expect(result.bytes).toBe(LARGE_FILE_THRESHOLD_BYTES + 10);
		}
	});

	it("renders small text files below the threshold normally", async () => {
		const below = Buffer.alloc(LARGE_FILE_THRESHOLD_BYTES - 1, 65);
		await writeAt("almost.txt", below);
		const result = await readFile(repo, "almost.txt");
		expect(result.kind).toBe("text");
	});

	it("returns a binary placeholder for non-image binary files", async () => {
		// Build a small buffer with a null byte (binary signal) and a non-image extension
		const data = Buffer.from([0x00, 0x01, 0x02, 0x03, 0x04]);
		await writeAt("archive.zip", data);
		const result = await readFile(repo, "archive.zip");
		expect(result.kind).toBe("binary");
		if (result.kind === "binary") {
			expect(result.bytes).toBe(data.length);
		}
	});

	it("treats files with null bytes as binary even without a known extension", async () => {
		const data = Buffer.from([0x00, 0x01, 0x02, 0x03]);
		await writeAt("mystery.dat", data);
		const result = await readFile(repo, "mystery.dat");
		expect(result.kind).toBe("binary");
	});

	it("maps tsx, jsx, json, md, yaml, etc. to their correct language labels", async () => {
		const cases: Array<[string, FileReadResult["kind"], string?]> = [
			["a.tsx", "text", "tsx"],
			["a.jsx", "text", "jsx"],
			["a.json", "text", "json"],
			["a.yaml", "text", "yaml"],
			["a.py", "text", "python"],
		];
		for (const [path, expectedKind, language] of cases) {
			await writeAt(path, "noop\n");
			const result = await readFile(repo, path);
			expect(result.kind).toBe(expectedKind);
			if (result.kind === "text" && language) {
				expect(result.language).toBe(language);
			}
		}
	});
});
