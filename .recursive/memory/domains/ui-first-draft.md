---
Type: domain
Status: CURRENT
Scope: UI-first-draft local-repo-browser surface
Owns-Paths: src/lib/repos-root.ts, src/lib/repo-discovery.ts, src/lib/file-tree.ts, src/lib/file-contents.ts, src/lib/language-map.ts, src/lib/server-fns.ts, src/components/Sidebar.tsx, src/components/RepoList.tsx, src/components/FileTree.tsx, src/components/FileViewer.tsx, src/components/CodeView.tsx, src/components/MarkdownView.tsx, src/components/ImageView.tsx, src/components/ReposRootPrompt.tsx, src/components/ReposRootBadge.tsx, src/components/Header.tsx, src/routes/__root.tsx, src/routes/browse.$repo.$.tsx, src/routes/index.tsx, src/styles.css, biome.json, tsconfig.json, components.json
Watch-Paths: src/components/ui/, package.json
Source-Runs: ui-first-draft
Validated-At-Commit: b4f336612bd118dedd2df27f4c79de7a036aaa61
Last-Validated: 2026-04-19
Tags: ui, repo-browser, tanstack-start, shadcn, shiki, gitignore, palette
---

# Domain: UI-first-draft local-repo-browser

## Purpose

Captures the domain knowledge for the first UI draft of `cit` ("code-in-tree") — a local-only TanStack Start app that browses git repos from a developer's filesystem.

## Key modules and their invariants

- `src/lib/repos-root.ts` — process-lifetime server-side singleton. `DEV_REPOS_ROOT` env var is the bootstrap source; in-memory override (`setReposRootOverride`) wins over env while the process is alive; clear falls back to env. `getReposRootSource()` returns `"env" | "override" | "unset"`. NOT persisted across restarts — by design.
- `src/lib/repo-discovery.ts` — top-level scan only. A "repo" is a directory containing a `.git` entry (file or directory). Results sorted alphabetically. Root must exist or the function throws.
- `src/lib/file-tree.ts` — uses the `ignore` npm package to respect root and nested `.gitignore` semantics. Dotfiles are preserved (not hidden by default); `.gitignore`-matched paths are skipped entirely. No depth limit. Sort: directories first, then files, each alphabetical. `.git` itself is always skipped.
- `src/lib/file-contents.ts` — tagged union `FileReadResult`: `text`, `markdown`, `image`, `binary`, `too-large`. `LARGE_FILE_THRESHOLD_BYTES = 1_048_576` (1 MiB exact). Binary detection looks for null bytes in the first 1 KB. Image detection uses the browser-native MIME allowlist in `language-map.ts`.
- `src/lib/language-map.ts` — extension → shiki language id; browser-native image MIME allowlist (png, jpeg, webp, gif, svg, avif, ico, bmp); `isMarkdown` detector for `.md`/`.mdx`.
- `src/lib/server-fns.ts` — uses TanStack Start's current `createServerFn({method}).inputValidator(...).handler(...)` API (NOT the older `.validator(...)`).

## Palette and theming

Two-layer palette:

- Custom tokens (`--moss`, `--sage`, `--plum`, `--orchid`, `--blush`, `--rose`, `--cream`) declared in `:root` and `.dark`.
- Shadcn `oklch()` tokens (`--primary`, `--accent`, `--ring`, `--sidebar-primary`, `--sidebar-accent`, etc.) re-mapped to feed from the custom palette.

Theme toggle is tri-state (`auto`, `light`, `dark`), persisted to `localStorage['theme']`. System default is `auto`.

## Route structure

`__root.tsx` uses a `grid grid-cols-[300px_1fr]` shell with `<Sidebar />` and `<main><Outlet /></main>`. File selection is URL-driven via `/browse/$repo/$` (splat path). The `/` route is a welcome / empty-state panel; `/about` remains as a placeholder.

## Known follow-up items (not blocking)

- Shiki grammars inflate the client bundle past 500 kB; a later run should dynamic-import or subset.
- `src/lib/file-tree.ts` composed-`Ignore`-wrapper pattern is functional but awkward; candidate for a refactor that carries ancestor patterns down rather than wrapping matchers.
- `src/components/Footer.tsx` is orphaned (not rendered in the default layout) — candidate for deletion.
- `components.json` still declares `baseColor: "zinc"`; future shadcn installs default to zinc until this is updated to match the custom palette.
- MQA-20 (WCAG contrast spot check) and MQA-21 (subjective polish review) remain "needs user pass" per the Phase 5 Manual QA record.

## Freshness

This doc was validated at commit `b4f336612bd118dedd2df27f4c79de7a036aaa61` working-tree (the baseline + the ui-first-draft Phase 3 implementation). Any future run that modifies any `Owns-Paths` listed above must review this doc in Phase 8 and downgrade to SUSPECT until revalidated.
