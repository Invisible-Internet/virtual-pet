# M0A Isolated Development Profile Implementation Plan

> **Role:** Architect
> **Marker:** READY FOR RISK REVIEW
> **Plan version:** 1
> **Delivery gear:** 3 - Full Architect / risk review / Builder / fresh final Critic
> **Independent dispatch budget:** 3 total; risk reviewer 1, Builder 1, final Critic 1
> **Correction budget:** one bounded correction cycle for the same failed checkpoint or finding family
> **Source baseline:** `main` at `4f9dc37643f2a8c738194fa1b036a2d223c727f2` with pre-existing documentation changes preserved
> **No implementation is authorized by this draft.** State remains `PLANNING` until a fresh risk review returns `CLEAR FOR BUILDER`.

## Goal

Create one atomic, fail-closed isolated development profile for Virtual Pet so normal development, acceptance, and owner smoke runs cannot write to Mic's live Obsidian, OpenClaw, Hermes, repository, or ordinary Electron profile paths. The isolated app must remain runnable and visibly identify its active profile in the existing Status surface.

## Owner Value Contract

| Field | Contract |
|---|---|
| Player-visible outcome or risk retired | A developer/owner can launch the real pet in isolated mode, trigger a memory/reflection write, and inspect that all mutable output stayed inside one owned run directory. |
| Where Mic will inspect it | Tray -> Status -> Paths / Sources, then the printed isolated run directory after the app closes. |
| Exact owner launch | `npm run start:isolated` |
| Owner actions | Open Status; inspect Profile Mode and paths; use `Run Reflection Now`; close the pet; inspect the run directory named by the launcher. |
| Expected visible signals | `Profile Mode: isolated`; one profile root; local memory adapter; OpenClaw disabled; Local/Obsidian/OpenClaw/log/settings paths all under the profile root. |
| Automated catastrophic proof | Layer-precedence escape tests, path-overlap/canonicalization tests, decoy live-root no-write integration, isolated settings-patch rejection, log/artifact routing, tracked-artifact immutability. |
| Delivery gear | Gear 3. Primea is Architect; dispatch 1 risk reviewer; dispatch 2 Builder; dispatch 3 final Critic. |
| Stop condition | Any path or setting can escape the profile root; any isolated startup can contact an agent/provider; any invalid/ambiguous profile request continues startup; any ordinary acceptance run mutates tracked evidence; or the owner trial is not runnable. |

## Consequence And Prohibited Results

**Tier:** catastrophic local privacy boundary.

Named prohibited results:

1. A development, check, acceptance, reflection, error, fallback, bootstrap, or settings-patch path writes to Mic's live Obsidian/OpenClaw/Hermes data.
2. Isolated mode silently falls back to the repository root, a normal user-data directory, or another configured live root.
3. Isolated mode resolves credentials or contacts OpenClaw, Spotify, FreshRSS, or another personal/external provider.
4. A typo, relative path, path alias, junction/symlink alias, parent path, filesystem root, or overlapping root is accepted as the isolated profile root.
5. Cleanup deletes or mutates a directory not proven to be owned by the current isolated run.
6. `npm run check:acceptance` rewrites tracked canonical evidence by default.
7. Normal mode becomes unusable or user-local settings stop working without an explicit migration decision.

## Current Source Truth

The Builder and reviewers must treat these as verified starting facts:

| Boundary | Current behavior | Source |
|---|---|---|
| Shipped config | Enables Obsidian and names Mic's live vault. | `config/settings.json:31-56` |
| Machine-specific default | Memory pipeline defaults to `W:\AI\PrimeaVault`. | `memory-pipeline.js:22` |
| Layer precedence | defaults -> tracked base -> dev `settings.local.json` or packaged userData settings -> env. | `settings-runtime.js:736-798` |
| Local override | `config/settings.local.json` exists on this machine. | Read-only repository probe, 2026-08-26 |
| Settings persistence | Dev mode writes `config/settings.local.json`; packaged mode writes userData settings. | `settings-runtime.js:736-741`, `801-812` |
| Memory startup | `ensureLayout()` creates directories/files immediately. | `memory-pipeline.js:285-418`, `528-595` |
| Memory fallback | Missing/failed Obsidian falls back to local; enabled OpenClaw can select its workspace as the local root. | `memory-pipeline.js:493-578` |
| Memory mutations | observations, promotion decisions, and mutation audit entries append files. | `memory-pipeline.js:703-852` |
| Diagnostics | `pet-debug.log` resolves under `__dirname`; state events open it even when diagnostics are disabled. | `main.js:2048-2108`, `8354-8374` |
| Reflection | Startup scheduler can record a reflection observation through memory. | `main.js:8864-9042`, `9097-9110` |
| Startup order | settings -> state/log -> memory -> window -> bridge -> reflection. | `main.js:11853-11873` |
| Acceptance evidence | runner always writes tracked `docs/plan/artifacts/08-acceptance-smoke.{json,md}`. | `scripts/run-acceptance-matrix.js:6-9`, `319-347` |
| Bootstrap writes | workspace bootstrap flags create OpenClaw files or Obsidian directories at configured roots. | `scripts/check-workspace-connectivity.js:42-173`, `217-247` |
| Existing owner surface | Status already renders Paths / Sources. | `shell-observability.js:252-275`, `inventory-shell-renderer.js:1360-1372` |

Read-only feasibility probes established:

- Node is `v24.13.1` on `win32`.
- `fs.realpathSync.native` is available.
- `os.tmpdir()` is absolute.
- `require("electron")` resolves an installed Electron binary.
- Electron's installed type contract exposes `app.getPath(...)` and `app.setPath(name, path)`; `sessionData` must be overridden before `ready` (`node_modules/electron/electron.d.ts:1218-1222`, `1642-1650`).

## Architecture

### 1. One atomic profile authority

Create `runtime-profile-policy.js` as a pure CommonJS policy module. It owns the distinction between:

- `normal`: existing product behavior, except shipped defaults and log/acceptance destinations become portable and safe; and
- `isolated`: one explicit, unoverrideable write boundary.

Use two explicit environment inputs:

- `PET_RUNTIME_PROFILE=isolated`
- `PET_RUNTIME_PROFILE_ROOT=<absolute owned root>`

Rules:

- either both isolated mode and root are present or neither is present;
- a root supplied without isolated mode is an error;
- isolated mode without a root is an error;
- no implicit fallback to normal mode;
- profile authority is computed before app runtime initialization;
- all public errors use stable codes and sanitized paths; never print credentials.

The resolved authority has a versioned public shape equivalent to:

```text
schemaVersion: vp-runtime-profile-v1
mode: normal | isolated
profileId: bounded run identifier or null
root: canonical profile root or null
paths:
  userDataRoot
  sessionDataRoot
  settingsOverridePath
  localWorkspaceRoot
  openClawWorkspaceRoot
  obsidianVaultRoot
  logsRoot
  acceptanceArtifactsRoot
markerPath
```

Do not add a model-cache path in M0A; M0C may extend the versioned map later.

### 2. Root validation and ownership

Before any profile directory is created or `app.setPath()` is called:

1. require an absolute non-filesystem-root path;
2. canonicalize Windows case and separators;
3. canonicalize the nearest existing ancestor with `fs.realpathSync.native`, then append non-existing suffix segments;
4. reject equality, ancestor, or descendant overlap with:
   - project root;
   - current normal `userData`, `sessionData`, logs, and temp-owned product roots when known;
   - every mutable path declared by defaults, tracked base config, local/packaged override, and path env overrides;
   - known default Obsidian path authority;
5. treat any unreadable/ambiguous canonicalization needed for an overlap decision as a refusal, not permission.

A reusable, case-insensitive-on-Windows containment predicate must be unit tested. Do not use raw string prefix checks.

The default launcher creates a unique child under `os.tmpdir()/virtual-pet-isolated-profiles/`. A profile root is writable only when it is newly created for the run or contains a matching `.virtual-pet-isolated-profile.json` ownership marker with schema, profile ID, canonical root, and creation metadata. Runtime code never recursively deletes a caller-supplied root. Any cleanup helper may delete only a unique launcher-created root whose marker matches the current run ID.

### 3. Early Electron binding

In `main.js`, resolve and validate profile authority before `app.whenReady()` and before any application write path initializes.

For isolated mode:

- prepare the owned root only after all overlap checks pass;
- set both Electron `userData` and `sessionData` to profile subdirectories before `ready`;
- set Electron's app-log path to the profile logs directory;
- retain the authority in one runtime variable used by settings, log, snapshot, and patch code.

If authority resolution or preparation fails, emit one sanitized refusal with a stable code and terminate before state, memory, window, bridge, reflection, pollers, or capability startup. Do not continue with normal paths.

### 4. Settings precedence with an unoverrideable isolation overlay

Modify `settings-runtime.js` to accept the resolved profile authority.

Normal mode keeps the existing precedence and `settings.local.json` behavior.

Isolated mode:

1. reads tracked base config for ordinary visual/game settings;
2. skips project `config/settings.local.json` and packaged normal-profile settings as an active layer;
3. reads only the profile-owned settings override, if present;
4. applies ordinary non-sensitive env settings;
5. applies an isolation overlay last and marks locked fields as `profile` in the source map;
6. normalizes with credential resolution disabled.

Locked isolated values:

- `memory.enabled = true` so the write path is exercised;
- `memory.adapterMode = local`;
- `memory.writeLegacyJsonl = false`;
- all three workspace/vault roots are profile subdirectories;
- `openclaw.enabled = false`, transport stub/offline, auth token and pet-command secret absent;
- Spotify/FreshRSS background enrichment disabled;
- local media sensor disabled;
- diagnostics may remain enabled/disabled, but its path is always profile-owned.

`persistRuntimeSettingsPatch()` must receive profile authority. In isolated mode it writes only the profile settings override and rejects attempts to modify locked path, memory-adapter, credential, OpenClaw-enable/transport/endpoint, external integration, or local-media fields. Rejection must leave both runtime and persisted profile settings unchanged.

No raw secret value may appear in profile snapshots, source maps, artifacts, errors, or logs.

### 5. Defense at mutable consumers

Do not rely only on settings overlay.

- Pass the profile write boundary to `MemoryPipelineRuntime`.
- Before any adapter `ensureLayout()` call, verify its root is inside the allowed boundary in isolated mode.
- Before queued memory write results are accepted, verify returned target paths remain inside the boundary.
- A boundary violation returns/throws a stable fail-closed error and performs no fallback write.
- Bootstrap actions inherit profile roots and cannot enable OpenClaw in isolated mode.
- Settings patch persistence uses the profile-owned path.
- Diagnostics create their logs directory before opening the stream and use the profile-owned log path.
- Remove the `DIAGNOSTICS_ENABLED` condition from rotation eligibility for always-on state logs; retain bounded cadence/size checks.

Normal mode retains current memory adapter behavior.

### 6. Portable shipped defaults

Modify tracked defaults so a fresh clone is offline/local and contains no Mic-specific writable root:

- `config/settings.json`: local memory adapter; OpenClaw disabled by default; `openClawWorkspaceRoot` and `obsidianVaultRoot` null.
- `memory-pipeline.js`: no `W:\AI\PrimeaVault` default.
- `config/settings.local.example.json`: use descriptive placeholders rather than a real machine path.

Mic's live connections remain in ignored user-local settings. Do not read, modify, print, or copy the live `config/settings.local.json` contents.

Historical documentation may describe old paths; M0A does not rewrite history solely to remove an example.

### 7. Acceptance artifacts are ephemeral by default

Modify `scripts/run-acceptance-matrix.js`:

- default output is an absolute temp directory, or `authority.paths.acceptanceArtifactsRoot` when isolated profile env is present;
- `--artifact-dir <absolute path>` is allowed only after validation;
- tracked `docs/plan/artifacts` output requires an explicit `--write-canonical` flag;
- ambiguous flags, relative paths, and isolated-mode destinations outside the profile root fail closed;
- printed summary includes the artifact directory;
- no cleanup of caller-owned artifact directories.

Add `npm run check:acceptance:canonical` only for deliberate tracked evidence updates. `npm run check:acceptance` must not change canonical artifacts.

### 8. Visible owner proof and launcher

Add `scripts/launch-isolated-profile.js` and `npm run start:isolated`.

The launcher:

- creates one unique marked root under the OS temp product directory;
- spawns the installed Electron binary with isolated profile env;
- inherits stdio so startup refusal/profile summary is visible;
- does not pass credentials and does not print inherited environment values;
- waits for the app to exit;
- prints the exact profile root and a bounded list/count of created profile files;
- preserves the profile for Mic to inspect;
- does not auto-delete the run root.

Expose a sanitized profile snapshot through the existing runtime settings summary and Status `Paths / Sources` card:

- Profile Mode
- Profile Root
- Settings Override
- Logs Root
- Acceptance Root
- existing Local/OpenClaw/Obsidian roots

OpenClaw's status must visibly be disabled in isolated mode.

## Builder Checkpoints

Each checkpoint must leave the repository syntactically runnable. Run targeted checks at each checkpoint; full regression runs once at source freeze.

### Checkpoint 1 - Pure profile policy (headless-safe)

**Create:**

- `runtime-profile-policy.js`
- `scripts/check-runtime-profile-policy.js`

**Test first:**

- missing/mismatched mode and root;
- relative/root/project-overlap refusal;
- equality/ancestor/descendant overlap for every protected root;
- Windows case-insensitivity and separator normalization;
- injected canonicalizer proving alias/junction-style overlap refusal without requiring privileged symlink creation;
- unique safe temp child acceptance;
- owned-marker match/mismatch;
- every generated mutable path contained by root;
- sanitized stable error codes.

**Command:** `node scripts/check-runtime-profile-policy.js`

**Expected:** pass; no repository or external writes.

**Stop:** any alias/overlap case cannot be decided deterministically with the proposed policy.

### Checkpoint 2 - Settings isolation and locked patches (headless-safe)

**Modify:**

- `settings-runtime.js`
- `scripts/check-settings-runtime.js`
- `config/settings.json`
- `config/settings.local.example.json`

**Test first:**

- base, local, and env fixtures point at three decoy live roots;
- isolated result uses only profile subpaths;
- project local override is not an active isolated layer;
- profile override remains active for unlocked UI/game settings;
- credential resolution is skipped and secrets are absent;
- external/network lanes are disabled after every layer;
- locked patch attempts fail without changing profile settings;
- allowed UI/game patch writes profile settings and reloads;
- normal mode precedence/persistence tests remain green;
- shipped config/source contains no machine-specific writable default.

**Command:** `node scripts/check-settings-runtime.js`

**Stop:** any base/local/env or persisted patch can regain write/network authority in isolated mode.

### Checkpoint 3 - Runtime write boundary and early startup (headless-safe plus source contract)

**Modify:**

- `memory-pipeline.js`
- `main.js`
- `scripts/check-memory-pipeline.js`

**Create:**

- `scripts/check-isolated-write-boundary.js`

**Test first:**

- memory layout, observation, reflection-shaped observation, promotion decision, and mutation audit all land inside profile root;
- decoy live local/OpenClaw/Obsidian roots have identical recursive metadata/content fingerprints before and after;
- adapter root and returned-target escapes fail without fallback;
- settings patch and bootstrap use only profile roots;
- diagnostics path is inside profile and rotation works with diagnostics disabled;
- invalid startup authority reaches none of the state/memory/window/bridge/reflection initializers;
- normal mode memory tests remain green.

Use temporary decoy roots owned by the fixture. Do not point destructive tests at Mic's real vault. The fixture must prove clean setup, exact ownership, idempotent cleanup, and zero residue outside its unique temp parent.

**Commands:**

- `node scripts/check-memory-pipeline.js`
- `node scripts/check-isolated-write-boundary.js`

**Stop:** a consumer can write before authority validation or can catch a boundary refusal and fall back elsewhere.

### Checkpoint 4 - Ephemeral acceptance evidence (headless-safe)

**Modify:**

- `scripts/run-acceptance-matrix.js`
- `package.json`

**Tests:**

- default acceptance artifact directory is outside tracked docs;
- isolated artifact directory is inside profile root;
- relative/out-of-bound destinations fail;
- canonical output requires explicit flag;
- ordinary acceptance leaves both tracked canonical artifact hashes unchanged.

Add the M0A isolation case to the acceptance matrix and wire syntax/contracts scripts. Do not add dependencies.

**Commands:**

- `npm run check:isolation`
- `npm run check:acceptance`

**Stop:** ordinary acceptance mutates tracked evidence or accepts an ambiguous destination.

### Checkpoint 5 - Visible profile status and owner launcher (headless-safe checks; attended trial)

**Modify:**

- `shell-observability.js`
- `inventory-shell-renderer.js`
- `scripts/check-shell-observability.js`
- `package.json`

**Create:**

- `scripts/launch-isolated-profile.js`

**Tests:**

- observability rows expose only sanitized profile fields;
- renderer shows profile mode/root/settings/log/artifact paths;
- launcher creates and marks a unique temp root, resolves Electron binary, and never deletes it;
- launcher rejects a reused unowned root if any root override is supported;
- process errors preserve the root and report a stable failure.

**Headless commands:**

- `node scripts/check-shell-observability.js`
- `node --check scripts/launch-isolated-profile.js`

**Attended owner command:** `npm run start:isolated`

**Stop:** the launcher needs interactive approval or cannot reliably preserve/identify the exact run root; return the attended limitation rather than adding test-only product backdoors.

### Checkpoint 6 - Source freeze and verification

Run once after all source is frozen:

1. `npm run check:syntax`
2. `npm run check:contracts`
3. `npm run check:layout`
4. `npm run check:assets`
5. `npm run check:acceptance`
6. `git diff --check`
7. explicit machine-path scan of tracked runtime/config/example files
8. canonical acceptance artifact hash-before/hash-after comparison
9. changed-file and deletion inventory

Do not use `npm run check` as a substitute for the explicit acceptance lane. Do not update canonical acceptance evidence unless Mic separately asks.

## Allowed Builder Edit Surface

Production/runtime and checks:

- Create `runtime-profile-policy.js`
- Create `scripts/check-runtime-profile-policy.js`
- Create `scripts/check-isolated-write-boundary.js`
- Create `scripts/launch-isolated-profile.js`
- Modify `main.js`
- Modify `settings-runtime.js`
- Modify `memory-pipeline.js`
- Modify `shell-observability.js`
- Modify `inventory-shell-renderer.js`
- Modify `scripts/check-settings-runtime.js`
- Modify `scripts/check-memory-pipeline.js`
- Modify `scripts/check-shell-observability.js`
- Modify `scripts/run-acceptance-matrix.js`
- Modify `config/settings.json`
- Modify `config/settings.local.example.json`
- Modify `package.json`

Status/receipt after verified build:

- `docs/plan/steam-demo-m0-truth-before-production.md`
- `docs/plan/00-progress-tracker.md`
- `STATUS.md`
- loop artifacts under `.role-loop/steam-demo-m0a-isolated-development/`

No other source, config, assets, credentials, live settings, vault files, global skills, other Hermes profiles, commits, pushes, or external systems are authorized. Side findings go in the Builder report.

## Acceptance Bar

All must be true:

1. `npm run start:isolated` launches the real app with a unique owned profile root.
2. Status visibly reports isolated mode and only profile-contained mutable paths.
3. A startup/reflection memory write and state log exist inside the profile root.
4. OpenClaw and personal enrichment/sensor lanes are disabled and no credential values are resolved or emitted.
5. Decoy configured live roots remain byte/metadata unchanged through memory, fallback, bootstrap, settings-patch, error, and reflection-shaped tests.
6. Invalid, ambiguous, overlapping, aliased, or unowned profile roots fail before product runtime initialization.
7. No isolated write consumer falls back outside the profile boundary.
8. Ordinary `npm run check:acceptance` leaves tracked canonical artifacts unchanged.
9. Existing normal-mode settings and memory contract checks remain green.
10. Full explicit source-freeze verification is green.
11. Builder report contains exact commands/exits, profile file inventory, changed paths, no-external-action truth, and Value Receipt draft.
12. Fresh final Critic returns `ACCEPT`.
13. Mic runs the attended test card and reports `pass` before M0A Acceptance Gate closes.

## Owner Test Card

**Goal:** prove the real pet is usable while all development writes stay visibly isolated.

**Agent preparation:** Builder completes automated checks, ensures no other test pet process is running, and leaves the source-frozen app ready.

**Mic actions:**

1. Run `npm run start:isolated`.
2. Confirm the pet appears and behaves normally.
3. Open tray -> Status.
4. In Paths / Sources confirm Profile Mode is `isolated`; note the root; confirm all shown mutable paths begin with it.
5. Confirm OpenClaw is disabled and memory is local.
6. Select memory/reflection detail and click `Run Reflection Now`.
7. Close the app normally.
8. Open the launcher-printed profile root and confirm it contains local memory/settings/log/user-data output.

**Expected:** the interaction works; the reflection result is suppressed because OpenClaw is disabled but its audit/observation remains inside the profile; no live vault or tracked acceptance evidence changes.

**Report if different:** exact visible path/mode, missing file, unexpected bridge state, app failure, or any path outside the root. Do not paste secrets.

**Cleanup:** none automatically. The run root is preserved for inspection; cleanup requires an exact marked-run action after acceptance.

## Evidence Cutoff

The final Critic reviews the fixed source and these semantic evidence inputs only:

- exact allowed implementation paths above;
- targeted/full command outputs and exit codes;
- decoy-root before/after fingerprints;
- ordinary acceptance canonical-artifact before/after hashes;
- attended owner test result when available;
- Builder report.

Loop state, risk-review prose, cost log, post-freeze verdict files, and orchestration metadata are process records, not product-integrity inputs. Any change to an allowed implementation or status path after source freeze invalidates the test evidence and requires rerun. Appending Critic/cost/loop-state files does not.

## Risk Review Questions

The fresh risk reviewer must inspect source and challenge, with line-level evidence:

1. Can Electron or application code write before `userData`/`sessionData` rebinding?
2. Is declared-root discovery complete across defaults, base, local/packaged, env, and hardcoded fallbacks?
3. Can case folding, UNC paths, drive roots, symlinks/junctions, non-existing suffixes, or path-prefix tricks bypass overlap checks?
4. Is ownership-marker creation ordered after every non-mutating validation?
5. Can settings normalization resolve credentials before isolated suppression?
6. Can any settings/UI patch or bootstrap action re-enable a locked external lane?
7. Can memory adapter startup or fallback write before boundary validation?
8. Can error handling catch a boundary refusal and continue via local/repository fallback?
9. Does always-on logging route and rotate safely in both modes?
10. Does acceptance artifact routing fail closed and remain proportionate?
11. Is the launcher process topology executable on Windows without orphaning Electron children or requiring a test-only runtime exit backdoor?
12. Are the allowed files and tests sufficient without adding broad filesystem-monitor or evidence machinery?

Verdict must be exactly `CLEAR FOR BUILDER` or `BLOCKED — ARCHITECT REVISION REQUIRED` in `plan-v1.risk-review.md`.

## Cut / Defer

- Do not build a general sandbox or filesystem interposition layer.
- Do not hash or continuously monitor Mic's entire live vault during routine tests.
- Do not add provider integration tests.
- Do not solve packaging/install paths beyond using Electron userData/log authority.
- Do not add model cache/download policy; M0C owns it.
- Do not delete the historical live-vault audit record.
- Do not update tracked acceptance artifacts in this run.
- Do not refactor unrelated state, dialog, roam, watch, extension, or rendering code.
- Do not commit or push.

## Builder Terminal Conditions

Builder must work continuously to exactly one terminal condition:

- **READY FOR CRITIC:** all acceptance-bar items that do not require Mic/final Critic are verified, source is frozen, Builder report and Value Receipt draft are written, state is `CRITIQUING`; or
- **BLOCKED:** name the exact unresolved invariant, preserve the last green checkpoint, remove unsupported provisional code, report dispatch/correction spend, and stop.

One bounded correction cycle is available after a failed checkpoint/finding family. A second failure in the same family stops for Mic; it does not trigger another Builder or renamed plan automatically.
