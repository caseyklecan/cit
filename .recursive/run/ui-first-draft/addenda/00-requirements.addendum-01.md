# 00-requirements addendum-01

Run: `/.recursive/run/ui-first-draft/`
Phase: `00 Requirements`
Status: `LOCKED`
LockedAt: `2026-04-19T02:01:50Z`
LockHash: `82fc19eaf4d145c94a287713f29cb13828a8deaa53a9d09e95fc8ae02f44a83f`
Workflow version: `recursive-mode-audit-v2`
Inputs:

- `/.recursive/run/ui-first-draft/00-requirements.md`
  Outputs:
- `/.recursive/run/ui-first-draft/addenda/00-requirements.addendum-01.md`
  Scope note: Stage-local clarifications to R1 persistence semantics and R3 ignored-file handling. Does not change the R#/OOS#/C#/A# ID space or add new requirements; it refines acceptance criteria inside R1 and R3.

---

## TODO

- [x] Identify the R#s that need clarification (R1 persistence semantics; R3 ignored-file handling).
- [x] Draft replacement acceptance criteria for R1 (env-var bootstrap + in-memory runtime override).
- [x] Draft replacement acceptance criteria for R3 (skip `.gitignore` matches; keep hidden dotfiles visible).
- [x] Record downstream impact for Phase 1 / Phase 2 / Phase 4.
- [x] Confirm the addendum does not introduce new R# or renumber existing IDs.
- [x] Write Coverage and Approval gate sections.

---

## Why this addendum exists

After the base requirements doc locked, two acceptance criteria were identified as under-specified in ways that would cause real thrash in Phase 1 or Phase 2:

1. R1 said the configured path is persisted via "env var read at server start," plus "set from within the running app using an inline prompt." Those two together imply that an in-app path change cannot take effect until the server restarts. The user has clarified the intended behavior.
2. R3 said ignored files (per `.gitignore`) should be shown dimmed. The user has since decided those should be skipped entirely rather than rendered dimmed.

Both changes refine existing acceptance criteria. No R# is added, removed, or renumbered.

---

## Clarification A1 — R1 persistence: env var default + in-memory runtime override

R1 acceptance criteria are refined as follows. These bullets **replace** the two R1 bullets in the base doc that read "The path should be persisted as an env var read at server start." and "The path should be set from within the running app using an inline prompt."

Replacement acceptance criteria:

- **Bootstrap source is an environment variable.** On server start, the app reads an env var (e.g. `DEV_REPOS_ROOT`) as the initial configured path. If the env var is absent, the initial path is unset.
- **Runtime override is held in server memory.** When the user sets or changes the path via the in-app inline prompt, the new value is stored in a server-side in-memory singleton (process-lifetime) and takes effect immediately — no restart required.
- **Precedence.** If both an env-var value and a runtime override are present, the runtime override wins while the server process is alive.
- **Non-persistence across restarts.** The in-memory runtime override is explicitly NOT persisted to disk. When the server restarts, the configured path resets to whatever the env var resolves to (which may be unset). This is acceptable for the local-only runtime targeted by C1.
- **Visibility.** The UI surfaces which source is currently active (env-var default vs runtime override) so the user is not surprised when a restart drops a value.

All other R1 acceptance criteria in the base doc remain in force (first-run prompt when unset, clear error on bad path, configured path "survives a full page reload" — satisfied because the server memory survives browser reloads).

Rationale: preserves the env-var-as-default ergonomics (scripted/local-dev defaults) while removing the "restart to change the path" pain that the base R1 would have forced. Matches the stated Constraint C1 local-only runtime, so in-memory-only persistence is acceptable.

## Clarification A2 — R3 ignored files: skip instead of dimming

R3 acceptance criteria are refined as follows. This bullet **replaces** the R3 bullet in the base doc that read "Files/directories in `.gitignore` should be shown dimmed."

Replacement acceptance criteria:

- **`.gitignore`-matched paths are skipped entirely** — they are not added to the file tree and are not selectable. This applies recursively: if a directory is ignored, its entire subtree is omitted.
- Hidden files (dotfiles such as `.env`, `.git`, `.DS_Store`) are still shown (this is unchanged from the base R3). The skip rule applies to `.gitignore` matches, not to hidden-file status.
- If a repo has no `.gitignore`, no paths are skipped on those grounds.
- Nested `.gitignore` files are respected (a `.gitignore` inside a subdirectory applies to that subtree), matching standard git semantics.

All other R3 acceptance criteria in the base doc remain in force.

Rationale: dimming ignored files in a typical Node/Python repo would render the tree nearly unusable under an undimmed `node_modules` / `.venv`. Skipping produces a tree that matches what the user cares about — source, not dependencies — and is closer to how tools like VS Code behave by default.

---

## Downstream impact

- **Phase 1 AS-IS** must describe the dual-source path state (env var + in-memory override) and the skip-based `.gitignore` behavior as the current-intended design; the real code state is "not implemented," so AS-IS mostly documents absence here.
- **Phase 2 TO-BE plan** must include:
  - a server-side singleton (or equivalent scoped-to-server state) for the runtime override
  - a server function that sets/reads/clears the override
  - a UI control (inline prompt) that invokes that server function and surfaces active-source visibility
  - a gitignore-aware tree builder (reuse an installed package if one exists; otherwise implement with standard library / `fs`). Nested `.gitignore` handling is explicit scope.
- **Phase 4 Test summary** must cover:
  - runtime override beats env var while the process runs
  - restart resets to env-var value (or unset)
  - ignored paths (including nested ignores) do not appear in the tree
  - a repo with no `.gitignore` shows all non-skip-worthy paths

## Traceability

- Refines R1 (persistence + override semantics).
- Refines R3 (ignored-file handling).
- No change to R2, R4, R5, or any OOS/C/A.

---

## Coverage Gate

- Both changes the user requested ("in-memory runtime override for the path," "skip instead of dim ignored files") are captured as replacement acceptance criteria on their respective R#s.
- Downstream-phase impact is explicit so Phase 1 / 2 / 4 know exactly what to absorb.
- No new R#s introduced; IDs remain stable.
- Every TODO item above is checked off.

Coverage: PASS

## Approval Gate

- Base artifact `00-requirements.md` is LOCKED; this addendum is the correct mechanism per the Addenda policy in `/.recursive/RECURSIVE.md`.
- Addendum itself is LOCKED at creation (the base phase it belongs to is already LOCKED).

Approval: PASS
