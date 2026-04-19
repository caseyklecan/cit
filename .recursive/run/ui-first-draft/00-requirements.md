# ui-first-draft requirements

Run: `/.recursive/run/ui-first-draft/`
Phase: `00 Requirements`
Status: `LOCKED`
LockedAt: `2026-04-19T02:01:44Z`
LockHash: `124add52d82422623e1d77d7d61f462f3791211c69f2395836f6783e324a67b2`
Workflow version: `recursive-mode-audit-v2`
Inputs:

- (user intent; mockup reference `/.recursive/run/ui-first-draft/ui-first-draft__mockup.png`)
  Outputs:
- `/.recursive/run/ui-first-draft/00-requirements.md`
  Scope note: This document defines the first UI draft of the app — browsing local git repos, their file tree, and file contents — with stable requirement IDs so every downstream phase can prove coverage.

---

## Overview

Build the first pass of the app's UI. The user points the app at a directory on their local machine; the app surfaces every git repo inside it, lets them browse the file tree of a selected repo in a sidebar, and renders the contents of a selected file in the main pane.

The mockup at `ui-first-draft__mockup.png` is a reference, not a spec. The shipped UI should be more colorful and more polished than the mockup.

---

## Requirements

### R1 — Configure development-repos root

The user can tell the app where their development repos live (e.g. `~/Development`), and that value is persisted across reloads.

Acceptance criteria:

- On first run, if no path is configured, the app shows a visible prompt/input to set the repos root — not a silent blank screen.
- User can set, change, and clear the configured path from within the running app.
- Configured path survives a full page reload.
- If the configured path does not exist, is not readable, or contains zero repos, the app shows a clear error state (not a crash, not a blank sidebar).
- The path should be persisted as an env var read at server start.
- The path should be set from within the running app using an inline prompt.
- The root should be a single path. For now the app does not support multiple roots.

### R2 — List repos in the sidebar

The sidebar shows every git repo found under the configured root.

Acceptance criteria:

- Each repo is listed by name (directory name by default).
- The list updates when the configured root changes.
- A repo is identified by the presence of a `.git` directory.
- Selecting a repo from the list makes it the "active" repo and loads its file tree (R3).
- Scan depth: Top-level children only, one level deep. Skip nested repos/submodules, just show those as part of the top-level repo they are part of.
- Sort by repo name.
- Bare repos (no working tree) are skipped.

### R3 — Show the active repo's file tree

When a repo is active, the sidebar shows its files and directories as a tree underneath the repo name.

Acceptance criteria:

- Directories are expandable/collapsible.
- Clicking a file selects it and triggers R4 (content display).
- The tree visually distinguishes files from directories (icons or indentation).
- Load the whole tree when the repo is selected.
- Hidden files should be shown (e.g. `.git`, `.env`, `.DS_Store`).
- Files/directories in `.gitignore` should be shown dimmed.
- No depth limit.

### R4 — Show file contents in the main pane

When a file is selected, its contents render in the main content area.

Acceptance criteria:

- Text files render with line numbers and syntax highlighting appropriate to the language.
- The file's repo-relative path is shown as a breadcrumb/header above the content.
- Switching files replaces the content within a perceivable response time (<500ms for files under the 1MB threshold).
- Markdown files should render as raw source by default but have a toggle to switch to HTML preview.
- Images should render inline, with a placeholder if loading takes a perceptible amount of time.
- We should not render large files by default. We should show a placeholder for large files (e.g. 1MB+) to indicate that they are not rendered.
- Binary files should be shown as a placeholder (e.g. "Binary file (123KB)").
- Use `shiki` for syntax highlighting.

### R5 — Polished, colorful visual design

The UI should look distinctly more colorful and polished than the mockup, while keeping the three-pane concept (repo list / file tree / file contents).

Acceptance criteria:

- Uses the existing Tailwind v4 + shadcn-style component setup (`components.json` present) rather than introducing a new styling system.
- Icons come from `lucide-react` (already installed).
- Passes a manual "does this look polished?" review in Phase 5.
- We should support light mode and dark mode and allow toggling between the two. The default should respect the user's system preferences.
- We should use a WCAG-compliant color palette. The main colors should be pink, purple, and green.
- The aesthetic should be organic, sophisticated, but still tech savvy. Think Oura ring branding, but with a bit more minimalism.

---

## Out of Scope

- **OOS1** Editing, creating, renaming, or deleting files. This is read-only.
- **OOS2** Any git operations (commit, branch switch, pull, push, diff).
- **OOS3** Stars / forks / owner badges from the mockup — decorative only; do not implement.
- **OOS4** "Commits" tab from the mockup — content view is files-only for this run.
- **OOS5** Authentication, multi-user, or any form of access control.
- **OOS6** Search (file-name search or full-text content search).
- **OOS7** Remote-repo browsing (GitHub API, etc.) — local filesystem only.
- **OOS8** Deployed / hosted operation — local-only for this run (see Constraint C1).

---

## Constraints

- **C1 Local-only runtime.** This run targets local development only. The filesystem-reading requirement makes serverless deployment incompatible with the current design; any hosted-mode story is deferred to a later run.
- **C2 Tech stack is fixed.** TanStack Start (Vite), React 19, Tailwind v4, shadcn-style components via `components.json`. Do not introduce Next.js, a new router, or a new styling system.
- **C3 Prefer installed dependencies.** Before adding a new package, justify why an installed one (shiki, react-markdown, lucide-react, tanstack-query, etc.) doesn't fit.
- **C4 Filesystem access must go through a TanStack Start server function or route loader.** No attempt to read the filesystem from the browser.
- **C5 Biome is the formatter/linter.** Don't add Prettier or ESLint.
- **C6 Tests use Vitest** (already configured). Unit tests for non-trivial logic (repo discovery, file-tree building) are expected in Phase 4.

## Assumptions

- **A1** The user running the app has OS-level read access to the configured path.
- **A2** "Repo" means "directory containing a `.git` entry (file or directory)." Nested repos and submodules are intentionally not surfaced separately — they remain part of their parent repo's tree (per R2).
- **A3** No repo in the user's dev folder is pathologically huge (e.g. 100k+ files). If that turns out to be false, Phase 1 should flag it.

---

## Traceability enablement

Every downstream artifact must map each in-scope R# above to its evidence. IDs are stable; do not renumber after Phase 0 locks. If scope changes after lock, add an addendum under `/.recursive/run/ui-first-draft/addenda/` rather than editing this file.

---

## TODO

- [x] Enumerate requirements as stable R# IDs (R1–R5) with observable acceptance criteria.
- [x] Enumerate out-of-scope items as OOS# IDs (OOS1–OOS8).
- [x] Record non-negotiable constraints (C1–C6) and assumptions (A1–A3).
- [x] Resolve every open decision that surfaced during drafting (persistence, scan depth, ignored-file behavior, markdown rendering, large-file cutoff, syntax highlighting tool, color mode, palette, aesthetic).
- [x] Write Coverage and Approval gate sections.
- [x] Declare `Workflow version: recursive-mode-audit-v2` in the header.
- [x] Confirm R# IDs enable downstream traceability before locking.

---

## Coverage Gate

- All user-stated goals from the original brief (repo list, file tree, file contents, local filesystem source, configurable path, polished look) are mapped to R1–R5.
- Mockup elements the user called out as reference-only (stars/forks/commits) are captured as OOS3/OOS4.
- Tech-stack realities from `package.json` / `components.json` are captured as C1–C6.
- All open decisions raised during drafting have been answered inline in the R# acceptance criteria (persistence = env var, inline in-app prompt, single path; top-level-only scan with submodules skipped; eager load; hidden files shown; `.gitignore` entries dimmed; markdown raw-by-default with preview toggle; images inline with placeholder; 1MB large-file cutoff; binary placeholder; `shiki`; light+dark with system default; pink/purple/green WCAG palette; organic/sophisticated aesthetic).
- Every TODO item above is checked off.

Coverage: PASS

## Approval Gate

- User reviewed the requirements doc and answered every open decision inline in the R# sections.
- No ambiguous Q# placeholders remain in the document.
- Scope, out-of-scope, constraints, and assumptions are unambiguous enough for Phase 1 AS-IS analysis to begin.
- Ready to advance to Phase 0 worktree and Phase 1 AS-IS.

Approval: PASS
