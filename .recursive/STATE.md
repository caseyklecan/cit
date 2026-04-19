# STATE.md

## Current State

As of 2026-04-19, the `cit` ("code-in-tree") app is a local-only TanStack Start application for browsing git repositories on the developer's machine.

### Application behavior

- Reads a repos root from a `DEV_REPOS_ROOT` environment variable at server start; accepts a runtime override via an in-app inline prompt that wins over the env var for the process lifetime. The runtime override is NOT persisted to disk. A small badge in the sidebar shows whether the active source is "from env", "override", or "not set".
- Enumerates the top-level children of the repos root that contain a `.git` entry (file or directory); sorts them alphabetically; skips directories without `.git`. Selecting a repo opens it.
- Builds the active repo's file tree respecting root and nested `.gitignore` files (via the `ignore` npm package). Dotfiles are shown; `.gitignore`-matched paths are skipped entirely. The tree has no depth limit. Clicking a file selects it.
- Renders the selected file in the main pane. Text files use shiki syntax highlighting with line numbers; markdown defaults to raw view with a toggle to an HTML preview (`react-markdown` + `remark-gfm`); browser-native images render inline; non-image binaries show a `Binary file (NNN KB)` placeholder; files of 1 MiB or larger show a "too large" placeholder.
- The active repo plus the active file path are encoded in the URL at `/browse/$repo/$`, so refresh preserves the selection.
- Theme: `auto` (system default), `light`, or `dark`, persisted in `localStorage['theme']`. Palette uses pink/purple/green custom properties that feed the shadcn `oklch()` token layer.

### Codebase layout (worktree-relative)

- `src/lib/` — server-side logic modules: `repos-root.ts` (singleton), `repo-discovery.ts`, `file-tree.ts` (uses `ignore`), `file-contents.ts` (1 MiB threshold, binary + image detection), `language-map.ts`, `server-fns.ts` (TanStack Start `createServerFn` wrappers via `.inputValidator(...)`), `utils.ts` (shadcn `cn`). Each non-trivial module has a sibling `*.test.ts`.
- `src/components/` — app components: `Sidebar.tsx`, `RepoList.tsx`, `FileTree.tsx`, `FileViewer.tsx`, `CodeView.tsx`, `MarkdownView.tsx`, `ImageView.tsx`, `ReposRootPrompt.tsx`, `ReposRootBadge.tsx`, `Header.tsx`, `Footer.tsx` (orphaned), `ThemeToggle.tsx`.
- `src/components/ui/` — shadcn primitives (new-york style): `button`, `input`, `scroll-area`, `resizable`, `separator`, `tooltip`, `collapsible`, `skeleton`.
- `src/routes/` — `__root.tsx` (three-pane shell), `index.tsx` (welcome/empty-state), `about.tsx`, `browse.$repo.$.tsx` (repo + splat file path).
- `src/styles.css` — Tailwind v4 + custom palette + shadcn token re-maps. `@theme inline` block keeps the tokens consumable from Tailwind utilities.

### Dev surface

- `pnpm dev` — Vite dev server on port 3000.
- `pnpm build` — Vite production build (TanStack Start SSR + client).
- `pnpm test` — Vitest unit suite (32/32 passing as of 2026-04-19).
- `pnpm check` — Biome lint/format (0 errors, 0 warnings, 0 info as of 2026-04-19).
- `pnpm format` — Biome format-only.
- `pnpm lint` — Biome lint-only.

### Known follow-up items (not blocking)

- Shiki language grammars inflate the client bundle; dynamic import is a candidate optimization.
- `src/lib/file-tree.ts` composed `Ignore` wrapper could be refactored for clarity.
- `src/components/Footer.tsx` is orphaned; delete or repurpose in a later run.
- Shadcn `components.json` still declares `baseColor: "zinc"`; future component installs will default to zinc until that is updated to match the custom palette.
- MQA-20 (WCAG contrast check) and MQA-21 (subjective polish review) remain "needs user pass" per the Phase 5 Manual QA record.
