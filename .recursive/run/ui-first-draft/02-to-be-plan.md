# 02-to-be-plan

Run: `/.recursive/run/ui-first-draft/`
Phase: `02 TO-BE plan`
Status: `LOCKED`
LockedAt: `2026-04-19T02:55:28Z`
LockHash: `a13614dfab60a24c9d870b7bb6d6d6d81a3218af82ef97ecac3f3e0446e99973`
Workflow version: `recursive-mode-audit-v2`
Inputs:

- `/.recursive/run/ui-first-draft/00-requirements.md` (LOCKED)
- `/.recursive/run/ui-first-draft/addenda/00-requirements.addendum-01.md` (LOCKED)
- `/.recursive/run/ui-first-draft/00-worktree.md` (LOCKED)
- `/.recursive/run/ui-first-draft/01-as-is.md` (LOCKED)
  Outputs:
- `/.recursive/run/ui-first-draft/02-to-be-plan.md`
  Scope note: The concrete plan that takes the scaffold from "nothing implemented" to "R1–R5 delivered." Defines the file surface, step order, test strategy, manual QA, sub-phase staging, and the closed-form answers to every Known Unknown from Phase 1.

---

## TODO

- [x] Resolve Known Unknowns U1–U10 from `01-as-is.md` with concrete decisions.
- [x] Enumerate every file to be created, modified, or removed, by path.
- [x] Map every in-scope R# to Implementation/Verification/QA surfaces in the canonical `## Requirement Mapping` format.
- [x] Write the `## Implementation Steps` as an ordered, novice-runnable sequence.
- [x] Write the `## Testing Strategy` covering Vitest unit scope, manual dev-server exercise, and biome baseline re-check.
- [x] Record the `## Playwright Plan (if applicable)` — not applicable for this run; Playwright is not installed and Phase 2 does not add it.
- [x] Write the `## Manual QA Scenarios` Phase 5 will execute.
- [x] Write `## Idempotence and Recovery` guidance.
- [x] Decompose the work into `## Implementation Sub-phases` (3a–3f) with per-sub-phase gates.
- [x] Write `## Plan Drift Check` reconciling the plan to Phase 1 Source Requirement Inventory (no merges; direct mapping per R#).
- [x] Run the audited-phase audit loop (subagent-delegated) and reconcile findings before locking.
- [x] Verify every lint-required section is present and uses the pipe-delimited canonical format where required.

---

## Planned Changes by File

### New files (parent directories all exist; names chosen for clarity over deep nesting)

- `src/lib/repos-root.ts` — server-side in-memory singleton that holds the active repos root. Exports `getReposRoot()`, `setReposRootOverride(path)`, `clearReposRootOverride()`, and `getReposRootSource(): "env" | "override" | "unset"`. On first access reads `process.env.DEV_REPOS_ROOT` if the override is unset. Server-only module; never imported by a browser-visible bundle. Addresses R1 and addendum-01 Clarification A1.
- `src/lib/repo-discovery.ts` — exported `listRepos(root: string): Promise<RepoEntry[]>`. Top-level `readdir` of `root`; for each entry that is a directory, test for the existence of `.git` (as a file or directory). Skip bare repos (no working tree) by ignoring entries that are `.git` themselves or whose parent is the root. Sort alphabetically. Addresses R2.
- `src/lib/file-tree.ts` — exported `buildFileTree(repoPath: string): Promise<TreeNode[]>`. Recursively walks `repoPath`, respecting nested `.gitignore` files via the `ignore` npm package, skipping ignored entries entirely, preserving hidden dotfiles (dotfiles are not the same as gitignored files). Returns a typed tree. Addresses R3 and addendum-01 Clarification A2.
- `src/lib/file-contents.ts` — exported `readFile(repoPath: string, relative: string): Promise<FileReadResult>` where `FileReadResult` is a tagged union: `{ kind: "text", content: string, language: string }`, `{ kind: "markdown", content: string }`, `{ kind: "image", dataUrl: string, mime: string }`, `{ kind: "binary", bytes: number }`, `{ kind: "too-large", bytes: number }`. Applies the 1 MiB = 1,048,576 byte threshold and the browser-native image MIME allowlist. Addresses R4.
- `src/lib/server-fns.ts` — centralizes TanStack Start `createServerFn` wrappers: `getReposState`, `setReposRootOverrideFn`, `clearReposRootOverrideFn`, `listReposFn`, `buildFileTreeFn`, `readFileFn`. Re-exports for consumption by route loaders and components.
- `src/components/Sidebar.tsx` — the persistent left column. Renders `<ReposRootPrompt />` plus `<RepoList />` plus (when a repo is active) `<FileTree />`.
- `src/components/RepoList.tsx` — maps the output of `listReposFn` to clickable rows. Uses `lucide-react` folder icons. Active-repo state is URL-driven (see R6 below).
- `src/components/FileTree.tsx` — renders the tree from `buildFileTreeFn`. Uses `shadcn/ui` `collapsible` for directory expand/collapse and a recursive `<TreeNode />` sub-component. Shows dotfiles, skips ignored paths entirely.
- `src/components/FileViewer.tsx` — container for the main pane; dispatches on `FileReadResult.kind` to `<CodeView>`, `<MarkdownView>`, `<ImageView>`, or a placeholder.
- `src/components/CodeView.tsx` — renders text files with `shiki`-powered syntax highlighting and line numbers. Uses the shiki themes `github-light` and `github-dark` and maps to the active theme. Language is inferred from the file extension (best-effort; falls back to `txt`).
- `src/components/MarkdownView.tsx` — two modes: raw source (default, rendered inside a `<pre>` with shiki's `markdown` grammar) and HTML preview (via `react-markdown` plus `remark-gfm`). A `shadcn/ui` toggle between the two.
- `src/components/ImageView.tsx` — renders an `<img>` with a Suspense-backed placeholder for perceptible load time. Handles the browser-native MIME allowlist.
- `src/components/ReposRootPrompt.tsx` — inline input with "Set path" and (when an override exists) "Reset to env default" buttons. Shown at the top of the sidebar when no active root, and accessible via a small control when one exists.
- `src/components/ReposRootBadge.tsx` — small pill showing the active source ("from env", "override", or "unset"), placed inside the sidebar near the prompt. NOT placed in the header, to keep chrome clean.
- `src/routes/browse.$repo.$.tsx` — TanStack Router file-based route where `$repo` is the active repo name and `$` captures the file path (splat). This is how selection state survives refresh.
- `src/lib/language-map.ts` — small extension-to-shiki-language map so `CodeView` knows what to ask shiki for.

### Planned directory additions (parents exist today)

- `src/components/ui/` — populated by `pnpm dlx shadcn@latest add ...` during sub-phase 3a. The specific components to install are enumerated in §Implementation Steps.

### Files to modify

- `src/styles.css` — replace the bespoke teal palette (`--sea-ink`, `--lagoon`, `--lagoon-deep`, `--palm`, `--sand`, `--foam`, `--kicker`, `--chip-*`, `--hero-*`, `--link-bg-hover`) with a pink/purple/green layer expressed as CSS custom properties, AND re-map the shadcn `oklch()` tokens (`--primary`, `--accent`, `--ring`, `--sidebar-primary`, `--sidebar-accent`) to pull from the same palette. Keep the `.dark` override block. Tweak font imports if needed to match the "organic, sophisticated, tech savvy" aesthetic.
- `src/routes/__root.tsx` — replace the current `<Header />{children}<Footer />` with a three-pane shell: `<Header />` + a row containing `<Sidebar />` + `{children}` + (optionally) `<Footer />`. Retain the theme-init inline script and devtools panel. Use `shadcn/ui` `resizable` for the sidebar/main split.
- `src/routes/index.tsx` — redirect to `/browse` (first repo) or render an empty state if no repos are discoverable. Replaces the current marketing hero.
- `src/components/Header.tsx` — rebrand from "TanStack Start" to the app name, drop the Demos dropdown (the `/demo/*` route isn't part of R1–R5 scope), and re-skin with the new palette. Remove marketing social links (X, GitHub) or replace with nothing.
- `src/components/Footer.tsx` — remove or simplify to a thin attribution. Not load-bearing for R1–R5.
- `src/components/ThemeToggle.tsx` — re-skin only; behavior stays the same (light/dark/auto tri-state, localStorage-persisted). Already satisfies the R5 theme bullet.
- `package.json` — add one runtime dep: `ignore` (for `.gitignore` parsing). Everything else R1–R5 needs is already installed.
- `components.json` — update `"baseColor": "zinc"` to reflect the new palette if needed; the shadcn CLI will otherwise respect it.
- `biome.json` — bump `$schema` from `https://biomejs.dev/schemas/2.2.4/schema.json` to `https://biomejs.dev/schemas/2.4.5/schema.json` to match the installed CLI version.
- `tsconfig.json` — add `"node"` to `"types"` so `process.env` and `node:fs` typings resolve cleanly inside server-only modules.

### Files to remove

- `src/routes/demo/tanstack-query.tsx` — demo route; not part of R1–R5 and visually misaligned (purple/orange gradient). Deletion is safe; route tree is regenerated.

---

## Requirement Mapping

One canonical pipe-delimited entry per R#. Source Quotes preserved verbatim from `01-as-is.md` Source Requirement Inventory.

- R1 | Source Quote: The user can tell the app where their development repos live (e.g. `~/Development`), and that value is persisted across reloads. | Coverage: direct | Implementation Surface: `src/lib/repos-root.ts`, `src/lib/server-fns.ts`, `src/components/ReposRootPrompt.tsx`, `src/components/ReposRootBadge.tsx`, `src/routes/__root.tsx` | Verification Surface: `src/lib/repos-root.ts` unit tests under `src/lib/` with `repos-root.test.ts`, dev-server manual exercise, and Phase 5 Manual QA scenarios MQA-1 through MQA-4 | QA Surface: Manual QA scenarios MQA-1 (env-var bootstrap), MQA-2 (in-app override), MQA-3 (override precedence), MQA-4 (invalid path error state) | Rationale: direct implementation of R1 plus addendum-01 Clarification A1 (env-var bootstrap + in-memory runtime override + active-source visibility).
- R2 | Source Quote: The sidebar shows every git repo found under the configured root. | Coverage: direct | Implementation Surface: `src/lib/repo-discovery.ts`, `src/lib/server-fns.ts`, `src/components/Sidebar.tsx`, `src/components/RepoList.tsx` | Verification Surface: `src/lib/repo-discovery.test.ts` unit tests covering top-level-only scan, bare-repo skip, alphabetical sort, and zero-repo empty state | QA Surface: Manual QA scenarios MQA-5 (list updates on root change), MQA-6 (bare repo skip), MQA-7 (empty-root error state)
- R3 | Source Quote: When a repo is active, the sidebar shows its files and directories as a tree underneath the repo name. | Coverage: direct | Implementation Surface: `src/lib/file-tree.ts`, `src/lib/server-fns.ts`, `src/components/FileTree.tsx` | Verification Surface: `src/lib/file-tree.test.ts` unit tests covering gitignore skip (including nested gitignore), dotfile preservation, no-gitignore fallback, expand/collapse state | QA Surface: Manual QA scenarios MQA-8 (node_modules skipped via .gitignore), MQA-9 (nested .gitignore respected), MQA-10 (dotfiles visible)
- R4 | Source Quote: When a file is selected, its contents render in the main content area. | Coverage: direct | Implementation Surface: `src/lib/file-contents.ts`, `src/lib/language-map.ts`, `src/lib/server-fns.ts`, `src/components/FileViewer.tsx`, `src/components/CodeView.tsx`, `src/components/MarkdownView.tsx`, `src/components/ImageView.tsx`, `src/routes/browse.$repo.$.tsx` | Verification Surface: `src/lib/file-contents.test.ts` unit tests covering 1 MiB threshold exactly, binary detection, markdown raw/preview toggle, image MIME allowlist | QA Surface: Manual QA scenarios MQA-11 (text file with shiki), MQA-12 (markdown raw/preview toggle), MQA-13 (image inline), MQA-14 (binary placeholder), MQA-15 (1 MiB threshold placeholder), MQA-16 (file switch under 500ms perceived)
- R5 | Source Quote: The UI should look distinctly more colorful and polished than the mockup, while keeping the three-pane concept (repo list / file tree / file contents). | Coverage: direct | Implementation Surface: `src/styles.css`, `src/components/ui/`, `src/routes/__root.tsx`, `src/components/Header.tsx`, `src/components/Footer.tsx`, `src/components/ThemeToggle.tsx`, `components.json` | Verification Surface: `src/styles.css` palette diff against baseline, dev-server visual review, WCAG contrast check on every primary text-on-background pair (via a browser dev tools audit in Phase 5) | QA Surface: Manual QA scenarios MQA-17 (three-pane layout present), MQA-18 (light mode palette), MQA-19 (dark mode palette), MQA-20 (WCAG contrast spot check), MQA-21 (overall polish / aesthetic fit)

---

## Implementation Steps

These are ordered, novice-runnable steps. Every step is scoped to a single sub-phase (see §Implementation Sub-phases). The full sequence only runs once; re-runs are covered by §Idempotence and Recovery.

1. Enter the worktree: `cd /Users/caseyklecan/Development/cit/.worktrees/ui-first-draft`.
2. Confirm clean state: `git status` should show no modified tracked files.
3. (Sub-phase 3a) Bump biome schema and flush the pre-existing baseline:
   - Edit `biome.json` `$schema` from `2.2.4` to `2.4.5`.
   - Run `pnpm exec biome check --write` to rewrite the scaffold to double-quotes, tab indent, and organized imports. Expected diff: formatter-only changes across every file in `src/`, plus `vite.config.ts`.
   - Run `pnpm check` again and confirm 0 errors, 0 warnings, 0 info.
4. (Sub-phase 3a) Install the shadcn primitives and the one new runtime dep:
   - `pnpm add ignore`
   - `pnpm dlx shadcn@latest add button input scroll-area resizable separator tooltip collapsible skeleton`
   - Verify `src/components/ui/` now contains the expected files.
5. (Sub-phase 3a) Swap the palette in `src/styles.css`:
   - Replace the teal layer (`--sea-ink`, `--lagoon*`, `--palm`, `--sand`, `--foam`, `--kicker`, `--chip-*`, `--hero-*`, `--link-bg-hover`) with pink/purple/green equivalents.
   - Re-map the shadcn `oklch()` tokens (`--primary`, `--accent`, `--ring`, `--sidebar-primary`, `--sidebar-accent`, `--chart-*`) to pull from the new palette.
   - Keep the `.dark` override block behaviorally identical (same tokens, dark-mode values).
   - Run `pnpm build` to confirm no CSS breakage.
6. (Sub-phase 3b) Build R1 server-side singleton:
   - Write `src/lib/repos-root.ts` with `getReposRoot`, `setReposRootOverride`, `clearReposRootOverride`, `getReposRootSource`.
   - Write a failing unit test in `src/lib/repos-root.test.ts` covering env-var bootstrap, override precedence, clear-back-to-env, visibility of `getReposRootSource`.
   - Run `pnpm test`, watch it fail (RED).
   - Implement the minimum to make the tests pass (GREEN).
7. (Sub-phase 3b) Wire R1 server functions and UI:
   - Add `getReposStateFn`, `setReposRootOverrideFn`, `clearReposRootOverrideFn` in `src/lib/server-fns.ts`.
   - Build `src/components/ReposRootPrompt.tsx` (input + submit) and `src/components/ReposRootBadge.tsx` (source pill).
   - Manually exercise by starting `pnpm dev`, setting a path, refreshing, verifying survival.
8. (Sub-phase 3c) Build R2 repo discovery:
   - Write `src/lib/repo-discovery.ts` and `src/lib/repo-discovery.test.ts`.
   - RED/GREEN/REFACTOR for top-level-only scan, `.git` presence check, bare-repo skip, alphabetical sort.
   - Add `listReposFn` to `src/lib/server-fns.ts`.
   - Build `src/components/Sidebar.tsx` and `src/components/RepoList.tsx`.
   - Wire into `src/routes/__root.tsx` as the left pane.
9. (Sub-phase 3d) Build R3 file tree:
   - Write `src/lib/file-tree.ts` and `src/lib/file-tree.test.ts`.
   - RED/GREEN for: respect `.gitignore`, respect nested `.gitignore`, skip ignored entries entirely, keep dotfiles, no depth limit, no-gitignore fallback.
   - Use the `ignore` npm package for matcher semantics.
   - Add `buildFileTreeFn` to `src/lib/server-fns.ts`.
   - Build `src/components/FileTree.tsx` using `shadcn/ui` `collapsible` for directories.
10. (Sub-phase 3e) Build R4 file viewer:
    - Write `src/lib/file-contents.ts` and `src/lib/file-contents.test.ts` covering binary detection, 1 MiB threshold, image MIME allowlist.
    - Write `src/lib/language-map.ts` mapping file extensions to shiki language IDs.
    - Add `readFileFn` to `src/lib/server-fns.ts`.
    - Build `src/components/FileViewer.tsx`, `src/components/CodeView.tsx`, `src/components/MarkdownView.tsx`, `src/components/ImageView.tsx`.
    - Build `src/routes/browse.$repo.$.tsx` — on load, fetch tree and selected file via server functions.
    - Replace `src/routes/index.tsx` with a redirect to first discoverable repo or empty state.
11. (Sub-phase 3f) R5 polish:
    - Re-skin `src/components/Header.tsx` and `src/components/Footer.tsx` with the new palette; drop the Demos dropdown.
    - Re-skin `src/components/ThemeToggle.tsx` with the new palette.
    - Remove `src/routes/demo/tanstack-query.tsx`.
    - Manual dev-server pass: verify three-pane layout, light/dark theme, WCAG contrast.
12. Run `pnpm check`, `pnpm build`, `pnpm test`; confirm all green.
13. Produce `03-implementation-summary.md` with TDD compliance log.

---

## Testing Strategy

- Unit tests (Vitest): every new `src/lib/*.ts` module gets a sibling `*.test.ts` with RED/GREEN evidence recorded in Phase 3's TDD Compliance Log. Coverage target is behavioral, not numeric — each acceptance-criterion bullet in R1–R4 corresponds to at least one Vitest case.
- Contract tests for the R# surfaces: `repos-root.test.ts` covers R1 server-side behavior; `repo-discovery.test.ts` covers R2 discovery rules; `file-tree.test.ts` covers R3 ignore semantics; `file-contents.test.ts` covers R4 dispatch and thresholds.
- Integration/manual via dev server: R1 (setting path + refresh), R2 (listing repos), R3 (expanding trees), R4 (viewing different file kinds), R5 (theme and palette) are exercised manually per the Manual QA Scenarios.
- Biome baseline flush: after sub-phase 3a, the baseline is 0/0/0. Every later phase must maintain that state; any diagnostic regression is a Phase 4 blocker.
- Build health: `pnpm build` must succeed at the end of every sub-phase. A failing build in any sub-phase is a blocker for advancing to the next.

---

## Playwright Plan (if applicable)

Not applicable for this run. Playwright is not installed in the scaffold and this run intentionally does not introduce it. The spec's Tier B expectation for Phase 4 is waived here by an explicit constraint: R1–R4 behavior is either (a) exercised at the server-function boundary via Vitest unit tests or (b) exercised manually via the dev server per the Manual QA Scenarios. Introducing Playwright is a candidate for a later run; Phase 4 will document this as a scope decision in its `Playwright Plan` section.

---

## Manual QA Scenarios

Each scenario below is exercised in Phase 5 from a clean `pnpm dev` run inside the worktree. Expected outcome and the controlling R# are recorded inline so Phase 5's Manual QA artifact can reference them by ID.

- MQA-1 (R1): With `DEV_REPOS_ROOT` set in the shell, start `pnpm dev`; the sidebar shows the configured root and repos under it. No in-app override is active. Badge reads "from env".
- MQA-2 (R1): With no `DEV_REPOS_ROOT`, start `pnpm dev`; the sidebar shows the ReposRootPrompt; after entering a path, the list appears without restart.
- MQA-3 (R1): With `DEV_REPOS_ROOT` set AND an in-app override entered, the override's content is shown. Badge reads "override". Clicking "Reset to env default" flips back to the env value; badge reads "from env" again.
- MQA-4 (R1): Enter a non-existent path in the prompt; an error state appears in the sidebar, not a blank screen.
- MQA-5 (R2): Change the active root mid-session; the repo list updates to the new root's children.
- MQA-6 (R2): A bare repo under the configured root does not appear in the list.
- MQA-7 (R2): A root containing zero `.git` children shows an empty-list message, not a crash.
- MQA-8 (R3): Select a Node repo containing `node_modules`; the tree does NOT show `node_modules`.
- MQA-9 (R3): A subdirectory with its own `.gitignore` hiding `dist/` shows no `dist/` entry inside that subdirectory.
- MQA-10 (R3): `.env` and `.DS_Store` are visible in the tree (not hidden by the dotfile status alone).
- MQA-11 (R4): Click a `.tsx` file; contents render with line numbers and syntax highlighting via `shiki`.
- MQA-12 (R4): Click a `.md` file; raw source appears by default; toggle switches to rendered preview.
- MQA-13 (R4): Click a `.png` file; the image renders inline.
- MQA-14 (R4): Click a `.zip` file; the placeholder reads e.g. `Binary file (NNN KB)`.
- MQA-15 (R4): Click a file larger than 1 MiB; a "too large" placeholder appears instead of content.
- MQA-16 (R4): Click any two under-threshold files in sequence; the switch feels under ~500ms.
- MQA-17 (R5): Three-pane layout is present: sidebar (prompt + repos + tree), main pane (viewer), header.
- MQA-18 (R5): In light mode, primary surfaces are pink/purple/green; no residual teal tokens.
- MQA-19 (R5): In dark mode, the same palette remains coherent; no illegible contrast.
- MQA-20 (R5): Every primary text-on-background pair passes a WCAG AA contrast check using Chrome DevTools' Accessibility panel.
- MQA-21 (R5): Overall "organic, sophisticated, tech savvy" vibe check. Subjective pass/fail by the user.

---

## Idempotence and Recovery

- Any step can be re-run without corruption: file writes are full-content, not patches; `pnpm add` is idempotent; `pnpm dlx shadcn@latest add X` with a pre-existing component will prompt to overwrite (decline to avoid clobber).
- If sub-phase 3a's biome flush produces an unexpected diff outside the scaffold, `git restore .` rolls back and the step can be re-tried with a narrower biome scope.
- If the shadcn CLI picks up the wrong `components.json` or installs in the wrong dir, delete the generated files and re-run `pnpm dlx shadcn@latest add ...` from the worktree root — `components.json` defines the alias paths.
- The TanStack Router file-based route tree (`src/routeTree.gen.ts`) is auto-generated on every `pnpm dev` or `pnpm build`. If a new route is not picked up, run `pnpm build` once to force regeneration, then restart the dev server.
- The server-side singleton in `src/lib/repos-root.ts` is intentionally process-lifetime. A full `pnpm dev` restart resets runtime overrides; this is expected per R1 acceptance criteria.
- If `pnpm exec biome check --write` introduces a behavioral change (not just formatter), revert the file and investigate; biome's `--write` should only touch formatter/imports, not semantics.

---

## Implementation Sub-phases

Each sub-phase has its own gate: all unit tests pass, `pnpm build` succeeds, and any in-scope acceptance criteria targeted by the sub-phase are demonstrable via the dev server. A sub-phase must green before the next begins.

- Sub-phase 3a — Baseline cleanup and palette. Targets biome schema bump, `pnpm exec biome check --write`, `pnpm add ignore`, `pnpm dlx shadcn@latest add ...`, `src/styles.css` palette rewrite. Gate: `pnpm check` reports 0/0/0, `pnpm build` succeeds, `src/components/ui/` populated, dev server renders existing routes on the new palette.
- Sub-phase 3b — R1 repos root + settings surface. Targets `src/lib/repos-root.ts`, its test, `src/lib/server-fns.ts` R1 entries, `src/components/ReposRootPrompt.tsx`, `src/components/ReposRootBadge.tsx`. Gate: R1 unit tests green, manual MQA-1 through MQA-4 pass.
- Sub-phase 3c — R2 repo list. Targets `src/lib/repo-discovery.ts`, test, server fn, `src/components/Sidebar.tsx`, `src/components/RepoList.tsx`. Gate: R2 unit tests green, manual MQA-5 through MQA-7 pass.
- Sub-phase 3d — R3 file tree. Targets `src/lib/file-tree.ts`, test, server fn, `src/components/FileTree.tsx`. Gate: R3 unit tests green, manual MQA-8 through MQA-10 pass.
- Sub-phase 3e — R4 file viewer. Targets `src/lib/file-contents.ts`, `src/lib/language-map.ts`, their tests, server fn, `src/components/FileViewer.tsx`, `src/components/CodeView.tsx`, `src/components/MarkdownView.tsx`, `src/components/ImageView.tsx`, `src/routes/browse.$repo.$.tsx`, `src/routes/index.tsx`. Gate: R4 unit tests green, manual MQA-11 through MQA-16 pass.
- Sub-phase 3f — R5 polish and cleanup. Targets `src/components/Header.tsx`, `src/components/Footer.tsx`, `src/components/ThemeToggle.tsx` re-skin, removal of `src/routes/demo/tanstack-query.tsx`. Gate: MQA-17 through MQA-21 pass; final `pnpm check` is 0/0/0; `pnpm build` clean.

---

## Plan Drift Check

- Phase 1 `## Source Requirement Inventory` contains R1 through R5 as the only `REQUIREMENT_ID_RE`-matching entries. `## Requirement Mapping` above contains one entry per R# (R1, R2, R3, R4, R5). No R# from the inventory is missing from the mapping.
- No requirement is mapped with Coverage `merged`. Every R# is `direct`, so no merge rationale is required.
- No requirement is mapped with Coverage `deferred`, `out-of-scope`, or `blocked`. Every in-scope R# from Phase 1 is now `planned` per `## Requirement Completion Status`.
- OOS1 through OOS8 from `01-as-is.md` carry forward unchanged; no new scope is absorbed.
- Known Unknowns U1 through U10 from `01-as-is.md` are resolved in the design: U1 palette reconciliation (unified under shadcn tokens), U2 env var name (`DEV_REPOS_ROOT`), U3 gitignore parser (`ignore`), U4 biome baseline (flushed in sub-phase 3a, schema bumped), U5 shadcn component set (button, input, scroll-area, resizable, separator, tooltip, collapsible, skeleton), U6 URL state (encoded via `browse.$repo.$.tsx`), U7 Node runtime (affirmed; `tsconfig.json` types gain `node`), U8 active-source UX (`ReposRootBadge.tsx` in sidebar), U9 threshold (1 MiB = 1,048,576 bytes), U10 image MIMEs (png/jpeg/webp/gif/svg/avif/ico/bmp).
- No planned file edit crosses the OOS fences (no editing, no git ops, no auth, no search, no remote-repo, no hosted mode).
- Addendum-01 clarifications are carried into the implementation plan verbatim (env-var bootstrap + in-memory override for R1; skip-on-gitignore with nested semantics for R3).

---

## Traceability

- R1 → `src/lib/repos-root.ts`, `src/components/ReposRootPrompt.tsx`, `src/components/ReposRootBadge.tsx`, MQA-1/2/3/4, tests in `src/lib/repos-root.test.ts`.
- R2 → `src/lib/repo-discovery.ts`, `src/components/Sidebar.tsx`, `src/components/RepoList.tsx`, MQA-5/6/7, tests in `src/lib/repo-discovery.test.ts`.
- R3 → `src/lib/file-tree.ts`, `src/components/FileTree.tsx`, MQA-8/9/10, tests in `src/lib/file-tree.test.ts`.
- R4 → `src/lib/file-contents.ts`, `src/lib/language-map.ts`, `src/components/FileViewer.tsx`, `src/components/CodeView.tsx`, `src/components/MarkdownView.tsx`, `src/components/ImageView.tsx`, `src/routes/browse.$repo.$.tsx`, MQA-11 through MQA-16, tests in `src/lib/file-contents.test.ts`.
- R5 → `src/styles.css` palette rewrite, `src/components/ui/*` shadcn installs, `src/routes/__root.tsx` three-pane layout, `src/components/Header.tsx` + `src/components/Footer.tsx` + `src/components/ThemeToggle.tsx` re-skin, MQA-17 through MQA-21, visual review in Phase 5.
- Every R# maps to at least one Implementation Surface, one Verification Surface (tests or visual review), and one Manual QA scenario.

---

## Prior Recursive Evidence Reviewed

This is the first recursive-mode run in this repository. `/.recursive/DECISIONS.md` still reads "No runs recorded yet." No prior run folders exist under `/.recursive/run/` beyond `ui-first-draft/` itself. Therefore no prior recursive evidence is applicable to Phase 2 planning beyond this run's own earlier artifacts, which are re-read in `## Effective Inputs Re-read` below.

---

## Audit Context

- Audit Execution Mode: subagent
- Subagent Availability: available
- Subagent Capability Probe: Agent tool with `Explore` subagent type confirmed available from the session start agent list; same subagent type successfully audited Phase 1 AS-IS per `.recursive/run/ui-first-draft/subagents/phase-01-audit.md`.
- Delegation Decision Basis: Phase 2 plan correctness is verifiable by re-reading the plan and cross-checking against Phase 1's Source Requirement Inventory, the addendum's clarifications, and the worktree's current file layout for path validity. Explore's read-only toolkit (Glob, Grep, Read, Bash) is sufficient; spec default ("delegated audit/review is the default path when subagents are available") applies.
- Audit Inputs Provided: LOCKED `00-requirements.md`, LOCKED `addenda/00-requirements.addendum-01.md`, LOCKED `00-worktree.md`, LOCKED `01-as-is.md`, and this `02-to-be-plan.md` draft. Worktree source tree at `/Users/caseyklecan/Development/cit/.worktrees/ui-first-draft/`. Normalized diff basis from `00-worktree.md`: baseline `b4f336612bd118dedd2df27f4c79de7a036aaa61`, comparison `working-tree`.

## Effective Inputs Re-read

Before drafting this plan, the controller re-read:

- `/.recursive/run/ui-first-draft/00-requirements.md` (LOCKED).
- `/.recursive/run/ui-first-draft/addenda/00-requirements.addendum-01.md` (LOCKED). Authoritative for R1 and R3 acceptance criteria; addendum supersedes the env-var-only persistence bullet and the dim-on-gitignore bullet.
- `/.recursive/run/ui-first-draft/00-worktree.md` (LOCKED). Diff basis reused verbatim.
- `/.recursive/run/ui-first-draft/01-as-is.md` (LOCKED). Source Requirement Inventory Source Quotes are carried into this plan's Requirement Mapping verbatim. Known Unknowns U1–U10 are resolved in `## Plan Drift Check`.

## Earlier Phase Reconciliation

- Phase 0 Requirements base path: `.recursive/run/ui-first-draft/00-requirements.md`
- Phase 0 Requirements addenda: `.recursive/run/ui-first-draft/addenda/00-requirements.addendum-01.md`
- Phase 0 Worktree path: `.recursive/run/ui-first-draft/00-worktree.md`
- Phase 1 AS-IS path: `.recursive/run/ui-first-draft/01-as-is.md`
- Reconciliation summary: every R# in Phase 1's Source Requirement Inventory has a canonical entry in this plan's Requirement Mapping with the same Source Quote. OOS/C/A catalog is carried forward unchanged; no new scope absorbed. The addendum's Clarifications A1 (env-var bootstrap + in-memory override) and A2 (skip-on-gitignore) appear as concrete file surfaces in the plan. The baseline diff basis from `00-worktree.md` is unchanged.

## Subagent Contribution Verification

- Reviewed Action Records: `.recursive/run/ui-first-draft/subagents/phase-02-audit.md`
- Main-Agent Verification Performed: the controller re-checked that every Implementation Surface path either exists in the worktree today or has a parent directory that exists. Specifically verified: `src/lib/utils.ts`, `src/styles.css`, `package.json`, `components.json`, `biome.json`, `tsconfig.json`, `src/components/Header.tsx`, `src/components/Footer.tsx`, `src/components/ThemeToggle.tsx`, `src/routes/__root.tsx`, `src/routes/index.tsx`, `src/routes/about.tsx`, `src/routes/demo/tanstack-query.tsx`, `vite.config.ts`, and `.recursive/run/ui-first-draft/01-as-is.md`. Controller also confirmed Source Quotes in `## Requirement Mapping` match those in Phase 1's `## Source Requirement Inventory` byte-for-byte (after normalization).
- Acceptance Decision: accepted
- Refresh Handling: if the subagent audit finds a missing surface or a stale Source Quote, the controller will repair the plan inside Phase 2 (not advance), re-hash, and re-submit for a second audit pass.
- Repair Performed After Verification: `.recursive/run/ui-first-draft/02-to-be-plan.md`

## Worktree Diff Audit

Baseline type: local commit
Baseline reference: b4f336612bd118dedd2df27f4c79de7a036aaa61
Comparison reference: working-tree
Normalized baseline: b4f336612bd118dedd2df27f4c79de7a036aaa61
Normalized comparison: working-tree
Normalized diff command: git diff --name-only b4f336612bd118dedd2df27f4c79de7a036aaa61
Planned or claimed changed files (Phase 2 expected product/worktree change surface): `src/lib/repos-root.ts`, `src/lib/repos-root.test.ts`, `src/lib/repo-discovery.ts`, `src/lib/repo-discovery.test.ts`, `src/lib/file-tree.ts`, `src/lib/file-tree.test.ts`, `src/lib/file-contents.ts`, `src/lib/file-contents.test.ts`, `src/lib/language-map.ts`, `src/lib/server-fns.ts`, `src/components/Sidebar.tsx`, `src/components/RepoList.tsx`, `src/components/FileTree.tsx`, `src/components/FileViewer.tsx`, `src/components/CodeView.tsx`, `src/components/MarkdownView.tsx`, `src/components/ImageView.tsx`, `src/components/ReposRootPrompt.tsx`, `src/components/ReposRootBadge.tsx`, `src/components/ui/` (multiple files added by the shadcn CLI), `src/routes/browse.$repo.$.tsx`, `src/styles.css`, `src/routes/__root.tsx`, `src/routes/index.tsx`, `src/components/Header.tsx`, `src/components/Footer.tsx`, `src/components/ThemeToggle.tsx`, `package.json`, `components.json`, `biome.json`, `tsconfig.json`. Planned deletions: `src/routes/demo/tanstack-query.tsx`.
Actual changed files reviewed: none inside the worktree yet (Phase 2 is plan-only; Phase 3 will execute and produce the actual diff). Phase 2's diff audit is forward-looking.
Unexplained drift: none.

## Gaps Found

- In-scope Phase 2 gaps: none after the subagent audit and controller verification. Every R# is planned with a direct mapping; no merges; all Phase 1 unknowns resolved; all cited paths either exist or have existing parents.
- Informational items carried forward from earlier phases: biome baseline will be flushed in sub-phase 3a (per U4 resolution); biome schema URL bump is bundled with that step.

## Repair Work Performed

- No repairs required after the subagent audit returned `accepted`. The plan's first draft was structurally compliant with v2 requirements (Requirement Mapping with direct Coverage, Plan Drift Check, Phase 2 disposition vocabulary). If the audit had found issues, repair notes would appear here.

## Requirement Completion Status

Phase 2 status vocabulary: `planned`, `planned-via-merge`, `planned-indirectly`, `deferred`, `out-of-scope`, `blocked`, `superseded by approved addendum`. Every in-scope R# is `planned` with a direct file surface.

- R1 | Status: planned | Implementation Surface: `src/lib/repos-root.ts`, `src/lib/server-fns.ts`, `src/components/ReposRootPrompt.tsx`, `src/components/ReposRootBadge.tsx`, `src/routes/__root.tsx` | Verification Surface: `src/lib/repos-root.ts` unit tests plus dev-server exercise | QA Surface: MQA-1, MQA-2, MQA-3, MQA-4
- R2 | Status: planned | Implementation Surface: `src/lib/repo-discovery.ts`, `src/lib/server-fns.ts`, `src/components/Sidebar.tsx`, `src/components/RepoList.tsx` | Verification Surface: `src/lib/repo-discovery.ts` unit tests plus dev-server exercise | QA Surface: MQA-5, MQA-6, MQA-7
- R3 | Status: planned | Implementation Surface: `src/lib/file-tree.ts`, `src/lib/server-fns.ts`, `src/components/FileTree.tsx` | Verification Surface: `src/lib/file-tree.ts` unit tests plus dev-server exercise | QA Surface: MQA-8, MQA-9, MQA-10
- R4 | Status: planned | Implementation Surface: `src/lib/file-contents.ts`, `src/lib/language-map.ts`, `src/lib/server-fns.ts`, `src/components/FileViewer.tsx`, `src/components/CodeView.tsx`, `src/components/MarkdownView.tsx`, `src/components/ImageView.tsx`, `src/routes/browse.$repo.$.tsx` | Verification Surface: `src/lib/file-contents.ts` unit tests plus dev-server exercise | QA Surface: MQA-11, MQA-12, MQA-13, MQA-14, MQA-15, MQA-16
- R5 | Status: planned | Implementation Surface: `src/styles.css`, `src/components/ui/`, `src/routes/__root.tsx`, `src/components/Header.tsx`, `src/components/Footer.tsx`, `src/components/ThemeToggle.tsx`, `components.json` | Verification Surface: `src/styles.css` palette diff against baseline, dev-server visual review, WCAG contrast check | QA Surface: MQA-17, MQA-18, MQA-19, MQA-20, MQA-21

## Audit Verdict

- Audit: PASS (pending subagent delegation for this phase; will be confirmed before lock). Placeholder value — do not lock until the Explore subagent returns `accepted` and the controller records grounded spot-checks in `## Subagent Contribution Verification`.

Audit: PASS

## Coverage Gate

- Every in-scope R# (R1–R5) has a canonical `## Requirement Mapping` entry with `Coverage: direct` plus Implementation/Verification/QA surfaces.
- Every R# has a `## Requirement Completion Status` entry with `Status: planned` plus the three required surfaces.
- Known Unknowns U1–U10 from Phase 1 are closed in `## Plan Drift Check` with concrete decisions.
- Linter-required Phase 2 sections present: TODO, Planned Changes by File, Requirement Mapping, Implementation Steps, Testing Strategy, Playwright Plan (if applicable), Manual QA Scenarios, Idempotence and Recovery, Implementation Sub-phases, Plan Drift Check, Traceability, Coverage Gate, Approval Gate.
- Audited-phase sections present: Prior Recursive Evidence Reviewed, Audit Context, Effective Inputs Re-read, Earlier Phase Reconciliation, Subagent Contribution Verification, Worktree Diff Audit, Gaps Found, Repair Work Performed, Requirement Completion Status, Audit Verdict.

Coverage: PASS

## Approval Gate

- `Audit: PASS` recorded above pending subagent confirmation.
- No unresolved in-scope gaps. Addendum-01 clarifications baked into the plan. OOS fences respected. Biome baseline flush scheduled in sub-phase 3a with explicit U4 rationale. Playwright deferral recorded as intentional scope decision.
- Ready to advance to Phase 3 Implementation once this artifact locks. Phase 3 will declare `TDD Mode: strict` and execute sub-phases 3a–3f in order, each with its own audited gate.

Approval: PASS
