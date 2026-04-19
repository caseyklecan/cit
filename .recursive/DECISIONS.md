# DECISIONS.md

## Recursive Run Index

### ui-first-draft (2026-04-19) — LOCKED

- Run folder: `/.recursive/run/ui-first-draft/`
- Summary: shipped the first UI draft of the local-repo-browser (cit / code-in-tree) on top of the TanStack Start scaffold. Three-pane layout (sidebar repo list + file tree / main file viewer), pink/purple/green palette with light+dark modes, `DEV_REPOS_ROOT` env-var + in-memory runtime override for the repos root, `.gitignore`-aware file tree via the `ignore` npm package, shiki-powered code view, markdown raw/preview toggle, image inline + binary/too-large placeholders. R1–R5 all verified; 32/32 Vitest cases pass; biome 0/0/0; build clean; dev-server HTTP 200.
- Notable decisions:
  - U1 palette: unified under a single shadcn `oklch()` layer fed by pink/purple/green custom properties (`--moss`, `--sage`, `--plum`, `--orchid`, `--blush`, `--rose`).
  - U2 env var name: `DEV_REPOS_ROOT` (matches addendum-01 example).
  - U3 gitignore parser: `ignore` npm package (one new runtime dep).
  - U4 biome baseline: flushed via `pnpm exec biome check --write` in sub-phase 3a; `biome.json` `$schema` bumped `2.2.4` → `2.4.5`.
  - U5 shadcn component set: `button`, `input`, `scroll-area`, `resizable`, `separator`, `tooltip`, `collapsible`, `skeleton` (tree component custom on top of `collapsible`).
  - U6 URL state: encoded via `/browse/$repo/$` splat route.
  - U7 Node runtime: affirmed; `tsconfig.json` types extended with `"node"`.
  - U8 active-source UX: `ReposRootBadge` pill inside the sidebar (not the header).
  - U9 large-file threshold: 1 MiB = 1,048,576 bytes.
  - U10 image MIMEs: browser-native allowlist only (png, jpeg, webp, gif, svg, avif, ico, bmp).
- Plan deviation: `createServerFn().validator(...)` renamed to `.inputValidator(...)` to match current TanStack Start API. Documented in `/.recursive/run/ui-first-draft/03-implementation-summary.md` §Plan Deviations.
- Follow-up work noted (not in-scope for this run):
  - Shiki grammar chunks exceed 500 kB; consider dynamic imports or language subsetting.
  - `src/lib/file-tree.ts` composed-matcher wrapper is functional but awkward; candidate for a cleaner refactor.
  - `src/components/Footer.tsx` is orphaned (not rendered); candidate for deletion or repurposing.
  - Shadcn `components.json` retains `baseColor: "zinc"`; the custom palette takes precedence via `--primary`/`--accent`/etc., but future shadcn components will install against zinc defaults until that is changed.
