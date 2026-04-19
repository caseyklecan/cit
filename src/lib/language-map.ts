const MAP: Record<string, string> = {
	ts: "ts",
	tsx: "tsx",
	js: "js",
	jsx: "jsx",
	mjs: "js",
	cjs: "js",
	json: "json",
	html: "html",
	css: "css",
	scss: "scss",
	md: "markdown",
	mdx: "mdx",
	yml: "yaml",
	yaml: "yaml",
	toml: "toml",
	py: "python",
	rb: "ruby",
	go: "go",
	rs: "rust",
	java: "java",
	kt: "kotlin",
	swift: "swift",
	c: "c",
	h: "c",
	cpp: "cpp",
	hpp: "cpp",
	cc: "cpp",
	cs: "csharp",
	php: "php",
	sh: "bash",
	bash: "bash",
	zsh: "bash",
	fish: "fish",
	sql: "sql",
	xml: "xml",
	svg: "xml",
	dockerfile: "docker",
};

const IMAGE_MIMES: Record<string, string> = {
	png: "image/png",
	jpg: "image/jpeg",
	jpeg: "image/jpeg",
	webp: "image/webp",
	gif: "image/gif",
	svg: "image/svg+xml",
	avif: "image/avif",
	ico: "image/x-icon",
	bmp: "image/bmp",
};

function ext(path: string): string {
	const dot = path.lastIndexOf(".");
	if (dot === -1 || dot === path.length - 1) return "";
	return path.slice(dot + 1).toLowerCase();
}

export function languageFor(path: string): string {
	const basename = path.split("/").pop() ?? path;
	if (basename.toLowerCase() === "dockerfile") return "docker";
	return MAP[ext(path)] ?? "txt";
}

export function imageMimeFor(path: string): string | null {
	return IMAGE_MIMES[ext(path)] ?? null;
}

export function isMarkdown(path: string): boolean {
	const e = ext(path);
	return e === "md" || e === "mdx";
}
