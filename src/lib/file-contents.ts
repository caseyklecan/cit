import { readFile as fsReadFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { imageMimeFor, isMarkdown, languageFor } from "./language-map";

export const LARGE_FILE_THRESHOLD_BYTES = 1_048_576;

export type FileReadResult =
	| { kind: "text"; content: string; language: string }
	| { kind: "markdown"; content: string }
	| { kind: "image"; dataUrl: string; mime: string }
	| { kind: "binary"; bytes: number }
	| { kind: "too-large"; bytes: number };

function looksBinary(buffer: Buffer, limit = 1024): boolean {
	const end = Math.min(limit, buffer.length);
	for (let i = 0; i < end; i++) {
		if (buffer[i] === 0) return true;
	}
	return false;
}

export async function readFile(
	repoPath: string,
	relative: string,
): Promise<FileReadResult> {
	const absolute = join(repoPath, relative);
	const stats = await stat(absolute);
	const size = stats.size;

	const mime = imageMimeFor(relative);
	if (mime) {
		if (size >= LARGE_FILE_THRESHOLD_BYTES) {
			return { kind: "too-large", bytes: size };
		}
		const buf = await fsReadFile(absolute);
		const dataUrl = `data:${mime};base64,${buf.toString("base64")}`;
		return { kind: "image", dataUrl, mime };
	}

	if (size >= LARGE_FILE_THRESHOLD_BYTES) {
		return { kind: "too-large", bytes: size };
	}

	const buffer = await fsReadFile(absolute);
	if (looksBinary(buffer)) {
		return { kind: "binary", bytes: size };
	}

	const content = buffer.toString("utf-8");
	if (isMarkdown(relative)) {
		return { kind: "markdown", content };
	}
	return { kind: "text", content, language: languageFor(relative) };
}
