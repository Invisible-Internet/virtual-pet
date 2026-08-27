# M0A Isolated Development Profile Implementation Plan v2

> **Role:** Architect
> **Marker:** READY FOR RISK REVIEW
> **Plan version:** 2
> **Delivery gear:** 3 - Full
> **State:** PLANNING; Builder forbidden
> **Initial independent dispatch budget:** 3
> **Independent dispatches used:** 1 (v1 risk reviewer)
> **Correction cycles used:** 1 of 1 (this revision)
> **Budget stop:** a second independent risk-review dispatch plus Builder plus final Critic would total 4. Mic's explicit approval is required before any re-review dispatch. No role rename or session reset changes that count.
> **Source baseline:** `main` at `4f9dc37643f2a8c738194fa1b036a2d223c727f2`, preserving Mic's pre-existing documentation worktree

## What Changed And Why

Plan v1 was blocked by `plan-v1.risk-review.md` with six P0/P1 findings. This is the sole bounded Architect correction.

| Blocking finding | v2 correction |
|---|---|
| P0-1 default development still writes live/repo paths | `npm start` becomes the isolated launcher. Live/normal mode moves to explicit owner-gated `npm run start:normal`. Missing config never falls back to project-root writes. |
| P0-2 marker authority was circular and arbitrary roots were allowed | Launcher generates an independent high-entropy profile ID. Runtime computes one exact direct child under a canonical dedicated temp parent. No caller-supplied root, UNC/device path, reuse, or cleanup. |
| P1-1 Electron pre-ready sequence incomplete/unproven | Exact pre-ready sequence now binds `userData`, `sessionData`, `crashDumps`, and app logs before `ready`; invalid authority prevents `whenReady` registration. The required real Windows Electron spike passed 12/12 checks. |
| P1-2 consumers guarded after writes and writer files omitted | One pre-write guard is mandatory at every mkdir/create/append/migration/setup/bootstrap/settings/log/artifact target. Boundary errors never fall back. Setup/settings/bootstrap surfaces and checks are added explicitly. |
| P1-3 credential/provider suppression not enforceable | Launcher uses a positive child-environment allowlist; isolated normalization cannot read credential keys; startup lane policy disables external lanes; canary/no-read/zero-call checks are required. |
| P1-4 launcher/fixture/owner lifecycle proof incomplete | Dependency-injected launcher lifecycle checks, exact PID/exit/residue proof, qualified decoy fixture, and one owner-authorized live sentinel hash are now acceptance requirements. |

Non-blocking review notes are also resolved: append/rotate-before-open log semantics, explicit acceptance flag truth table, implementation-only evidence cutoff, and an inert reserved `modelCacheRoot` path aligned with the M0 authority without implementing M0C policy.

## Goal

Make **the default Virtual Pet development launch** isolated and fail-closed. A developer or Mic can launch the real pet, trigger memory/reflection activity, and see that every mutable application/Electron output is contained in one launcher-owned run root. Live normal mode remains available only through a separately named owner-gated command.

## Owner Value Contract

| Field | Contract |
|---|---|
| Risk retired | Ordinary development/app/acceptance runs cannot touch Mic's live memory, credentials, repository output, or normal Electron profile. |
| Inspectable result | Real pet launches through `npm start`; tray Status shows `Profile Mode: isolated` and one contained path family; run root remains inspectable after exit. |
| Exact trial | `npm start` -> pet appears -> tray Status -> Paths / Sources -> `Run Reflection Now` -> close -> inspect printed root. |
| Catastrophic proof | Layer-escape, pre-write, credential no-read, zero-provider-call, Electron binding, decoy live-root, PID/residue, and live-sentinel checks. |
| Gear / budget | Gear 3. One v1 risk dispatch spent. Re-review requires Mic approval because total dispatches would become four before completion. |
| Stop | Any ordinary launch is non-isolated; any mutable target escapes; any credential key is read/inherited; any provider call occurs; any invalid authority reaches `ready`; any child remains; or ordinary acceptance mutates tracked evidence. |

## Named Prohibited Results

1. `npm start`, checks, acceptance, reflection, fallback, setup, settings, bootstrap, diagnostics, or error handling writes outside its isolated run root.
2. Missing, malformed, or ambiguous authority falls back to normal/live/repository paths.
3. Isolated child inherits or reads credential/provider keys.
4. OpenClaw, pairing, Spotify, FreshRSS, local media, WSL agent probe, or another personal/external lane is called from isolated startup or manual reflection.
5. Marker/root authority is accepted without an independent current run ID and exclusive creation.
6. A boundary violation is caught as an ordinary adapter error and triggers fallback writes.
7. A launcher exits while its Electron process tree remains.
8. Ordinary acceptance rewrites canonical tracked evidence.
9. Cleanup removes an arbitrary or preserved run directory.

## Accepted Spike Evidence

The reviewer-required disposable probe lives under the loop directory only:

- Controller: `.role-loop/steam-demo-m0a-isolated-development/spikes/run-electron-pre-ready-spike.js`
- Electron child: `.role-loop/steam-demo-m0a-isolated-development/spikes/electron-pre-ready-probe-main.js`
- Result: `.role-loop/steam-demo-m0a-isolated-development/spikes/spike-result.json`
- Command: `node .role-loop/steam-demo-m0a-isolated-development/spikes/run-electron-pre-ready-spike.js`
- Exit: `0`

Measured results:

| Probe | Result |
|---|---|
| Valid Electron child | exit `0`, reached `ready` |
| Invalid overlapping authority | exit `41`, `ready=false` |
| Electron paths | `userData`, `sessionData`, `crashDumps`, and logs all inside canonical profile root |
| Credentials | 3 canary credential variables supplied to wrapper; 0 received by Electron child |
| Repository / normal candidates | before/after manifests unchanged |
| Marker | independently supplied ID matched marker and post-create canonical root |
| Process lifecycle | valid and invalid child residue arrays empty |
| Exit propagation | wrapper reported and propagated both child exit codes |

This proves the proposed Windows pre-ready ordering and launcher topology are executable. It does not replace product checks.

## Authority Architecture

### 1. Runtime identity: mode plus independent run ID

Supported isolated inputs are exactly:

- `PET_RUNTIME_PROFILE=isolated`
- `PET_RUNTIME_PROFILE_ID=<launcher-generated high-entropy ID>`

There is no `PET_RUNTIME_PROFILE_ROOT` in M0A.

The runtime computes:

```text
canonical parent = realpath(os.tmpdir()/virtual-pet-isolated-profiles)
profile root = canonical parent / PET_RUNTIME_PROFILE_ID
```

Rules:

- the ID is generated by `crypto.randomBytes`, bounded to `[a-z0-9-]`, and independently passed to the child;
- root must be an exact direct child of the canonical dedicated parent;
- reject UNC paths, device namespaces, filesystem roots, alternate parents, nested descendants, separators in IDs, and reuse;
- create the root with exclusive non-recursive semantics after all non-mutating validation;
- immediately native-realpath the new root and prove parent + basename equality;
- create `.virtual-pet-isolated-profile.json` with `flag: "wx"` and require schema + supplied ID + post-create canonical root equality;
- create no other file before marker success;
- runtime and launcher never recursively delete a profile root;
- the launcher preserves the run for Mic.

The versioned authority exposes sanitized fields only:

```text
schemaVersion: vp-runtime-profile-v1
mode: normal | isolated
profileId
root
paths:
  userDataRoot
  sessionDataRoot
  crashDumpsRoot
  settingsOverridePath
  localWorkspaceRoot
  openClawWorkspaceRoot
  obsidianVaultRoot
  logsRoot
  acceptanceArtifactsRoot
  modelCacheRoot  # inert reserved path only; M0C owns use/policy
markerPath
```

### 2. Exact Electron pre-ready sequence

At module startup in `main.js`, before settings and before registering `app.whenReady()`:

1. parse only mode and profile ID;
2. if normal mode is explicitly selected by `start:normal`, keep normal authority;
3. if isolated, compute/validate the fixed parent and direct child without calling `app.getPath("logs")` or loading settings/secrets;
4. exclusively create and post-canonicalize root;
5. write/verify marker;
6. create the authority subdirectories;
7. call `app.setPath("userData", ...)`;
8. call `app.setPath("sessionData", ...)`;
9. call `app.setPath("crashDumps", ...)`;
10. call `app.setAppLogsPath(profileLogs)` before any `getPath("logs")`;
11. only after those calls, load isolated settings and register `app.whenReady()`.

Any failure emits one stable sanitized refusal code and exits nonzero. `whenReady` and all state/memory/window/bridge/reflection/poller initializers remain unregistered/unreached. Do not catch and continue.

### 3. Default and owner-gated launch commands

`package.json` becomes:

- `npm start` -> `node scripts/launch-isolated-profile.js`
- `npm run start:isolated` -> same alias for clarity
- `npm run start:normal` -> direct `electron .`, documented as owner-gated because it may use ignored live settings

Checks and acceptance never call `start:normal`. README must explain the split without exposing Mic's paths.

Tracked defaults become portable/offline:

- local memory adapter;
- OpenClaw disabled;
- no tracked local/OpenClaw/Obsidian writable root;
- no machine-specific default in `memory-pipeline.js` or example config;
- missing paths produce disabled/no-write state, never project-root fallback.

Ignored `config/settings.local.json` remains untouched and is read only by explicit normal mode.

### 4. Isolated settings contract

`settings-runtime.js` accepts profile authority.

Normal mode keeps current base -> local/packaged -> env precedence.

Isolated mode:

1. reads tracked base for non-sensitive game/UI values;
2. never reads project/packaged normal override as an active layer;
3. reads profile-owned settings override if present;
4. applies an allowlisted set of non-sensitive env controls;
5. applies the isolation overlay last;
6. normalizes with `allowCredentialResolution: false`;
7. marks every locked field `profile` in the source map.

Locked results:

- memory enabled, local adapter, no legacy JSONL;
- every mutable path from the authority map;
- OpenClaw disabled/stub/offline; token refs and values absent;
- command/pairing lanes disabled; command secret refs/values absent;
- Spotify/FreshRSS background and provider execution disabled;
- local media sensor disabled;
- profile mode and sanitized paths visible.

Credential no-read proof uses an environment `Proxy`/getter that throws if settings code accesses credential/provider keys. Final-null assertions alone do not count.

`persistRuntimeSettingsPatch()` and shell settings editor receive profile authority. Isolated locked keys cannot be persisted or applied. A rejected patch leaves file and in-memory state byte-equivalent. Allowed visual/game settings write only profile settings.

### 5. Positive child environment allowlist

`scripts/launch-isolated-profile.js` builds a new child environment from a small Windows/Electron operational allowlist, such as PATH, SystemRoot, WINDIR, TEMP/TMP, APPDATA/LOCALAPPDATA, USERPROFILE, ComSpec/PATHEXT, OS, processor metadata, plus the two profile authority variables.

It does not clone `process.env`. It excludes:

- all credential/token/secret/API key variables;
- `NODE_OPTIONS`, `NODE_PATH`, `ELECTRON_RUN_AS_NODE`, and injection/debug execution variables;
- OpenClaw/provider endpoint/enable controls;
- arbitrary `PET_*` variables except the two profile authority inputs and an explicit future allowlist.

Tests inject credential canaries into the wrapper and use a fake child plus the real spike pattern to prove only key names (never values) and canary absence.

### 6. Startup lane policy and zero-call proof

`runtime-profile-policy.js` exposes a pure startup-lane decision consumed by `main.js`.

Isolated mode must skip:

- OpenClaw bridge initialization and agent probe;
- command/plugin/pairing lane initialization;
- Spotify/FreshRSS provider/background starts;
- local media sensor start;
- normal bootstrap auto-actions.

The reflection scheduler may run only because disabled OpenClaw causes a local suppressed result; it cannot acquire a bridge/provider callback. Manual `Run Reflection Now` records its suppressed audit observation inside local profile memory.

The isolated contract test injects zero-call spies for bridge transport, agent `execFile`, pairing, Spotify, FreshRSS, local media, and bootstrap. Startup + manual reflection + allowed settings patch + rejected locked patch must leave all counts zero.

### 7. One pre-write boundary at every mutable consumer

Create a case-aware canonical `assertProfileTargetBeforeWrite(authority, target, operation)` in `runtime-profile-policy.js`.

In isolated mode it validates **before** each filesystem call. It must be used by:

- memory directory/file creation;
- observation append;
- promotion and mutation audit append;
- legacy migration source/target handling before destination mutation;
- local and Obsidian adapter layout;
- setup bootstrap writes;
- OpenClaw/Obsidian CLI bootstrap writes;
- settings override reads that can lead to persistence and every settings write;
- diagnostics directory, append, truncate, rotate, and stream open;
- acceptance artifact directory and files;
- profile marker/subdirectory preparation through the stricter direct-child rules.

Boundary errors have one tagged code family (for example `PET_ISOLATION_BOUNDARY_REFUSED`). Adapter/settings/bootstrap/log error handling must rethrow it without fallback. Returned target paths are still checked as postconditions, but never as first defense.

Corrupt profile settings/marker, malformed legacy data that would mutate, unreadable canonical targets, and invalid protected inputs fail isolated startup/action without fallback.

### 8. Setup, settings, and standalone bootstrap

Add profile authority to:

- `setup-bootstrap.js`
- `shell-settings-editor.js`
- their main-process callers and snapshots
- `scripts/check-workspace-connectivity.js`

Isolated UI setup writes only profile roots. Locked external setup actions return stable disabled/refused results.

Standalone workspace behavior:

- `check:workspace` remains read-only;
- bootstrap flags in isolated mode may write only the marked profile roots;
- normal/live bootstrap requires an explicit `--allow-normal-bootstrap` owner-intent flag and remains outside automated checks;
- ambiguous bootstrap mode/flag combinations refuse;
- no bootstrap command reads credentials.

### 9. Diagnostics semantics

`main.js` uses authority `logsRoot` in isolated mode and Electron user-data logs in normal mode, never `__dirname`.

For the always-on state log:

1. validate target before write/open;
2. create log directory;
3. if an existing file is at/over cap, rotate/truncate before append even when diagnostics are disabled;
4. append; do not truncate ordinary startup history;
5. retain bounded cadence/size checks after open;
6. stream/open/rotation boundary errors never fall back; ordinary I/O errors report sanitized degraded logging.

Tests cover pre-existing oversized disabled log, append behavior, stream error, and no fallback.

### 10. Acceptance destination truth table

| Mode / flags | Result |
|---|---|
| normal, no flags | unique temp artifact directory |
| isolated, no flags | authority acceptance directory |
| normal, one `--artifact-dir <absolute>` | validated explicit directory |
| isolated, one `--artifact-dir` inside profile | allowed after canonical containment |
| isolated, out-of-profile artifact dir | refuse |
| normal, `--write-canonical` only | tracked canonical files, explicit owner intent |
| isolated + `--write-canonical` | refuse |
| `--write-canonical` + `--artifact-dir` | refuse |
| duplicates, relative paths, unknown flags, alias escape | refuse |

`npm run check:acceptance` uses ordinary ephemeral output. `npm run check:acceptance:canonical` is explicit normal-mode evidence refresh and is not run during M0A. Hash both canonical files before/after ordinary acceptance.

### 11. Launcher lifecycle

The real launcher:

- creates/generates only the ID; the Electron child exclusively creates/marks the root;
- uses dependency-injected spawn/process hooks in its contract check;
- forwards SIGINT/SIGTERM/close intent;
- waits for exact child exit and propagates normal/nonzero codes;
- reports spawn errors with stable code;
- waits/checks exact process-tree termination where supported;
- prints profile ID/root and bounded created-file inventory after exit;
- preserves the run root;
- never auto-deletes.

`scripts/check-launch-isolated-profile.js` covers fake-child spawn error, exit 0/nonzero, signal forwarding, wait ordering, missing PID, residue refusal, and preserved root. The accepted real spike covers actual Windows Electron binding and residue.

## Qualified Test Fixture

`scripts/check-isolated-write-boundary.js` owns one unique temp parent. It creates decoy local/OpenClaw/Obsidian/settings targets and canary environment accessors.

Before product assertions it proves:

1. zero exact and broad run-scoped residue;
2. unrelated baseline fixture exists and is fingerprinted;
3. independent run ID and marker are established before the first injected write callback;
4. all authority relationships are valid.

It exercises success and forced-failure paths for:

- memory layout/observation/reflection-shaped observation/promotion/mutation;
- legacy migration;
- adapter fallback attempt with tagged boundary refusal;
- setup writes;
- both standalone bootstrap flags;
- settings snapshot, allowed patch, locked patch, malformed profile JSON;
- diagnostics append/oversized rotation/open failure;
- acceptance destinations;
- zero external-lane call spies.

After each run it proves:

- decoy live roots byte/metadata unchanged;
- no callbacks/streams/locks/child processes remain;
- no file outside the intentionally preserved profile artifact root changed;
- failure cleanup is dependency-safe and idempotent;
- a second run starts clean;
- unrelated baseline unchanged.

Do not monitor or hash Mic's whole live vault.

## Builder Checkpoints

### C1 - Pure authority and ownership

**Create:** `runtime-profile-policy.js`, `scripts/check-runtime-profile-policy.js`

Red/green cases: mode/ID contract, direct temp child, exclusive creation, post-realpath, marker binding, UNC/device/alternate/nested/reused refusal, pre-write containment, tagged errors, inert model-cache path, sanitized snapshots.

**Command:** `node scripts/check-runtime-profile-policy.js`

### C2 - Safe defaults and settings

**Modify:** `settings-runtime.js`, `config/settings.json`, `config/settings.local.example.json`, `memory-pipeline.js`, `scripts/check-settings-runtime.js`

Red/green cases: safe shipped defaults; normal precedence; isolated project-local skip; credential no-read Proxy; final locked overlay; allowed/locked patches; no project-root fallback; no machine-specific writable default.

**Command:** `node scripts/check-settings-runtime.js`

### C3 - Early runtime and every writer

**Modify:** `main.js`, `memory-pipeline.js`, `setup-bootstrap.js`, `shell-settings-editor.js`, `scripts/check-memory-pipeline.js`, `scripts/check-setup-bootstrap.js`, `scripts/check-shell-settings-editor.js`, `scripts/check-workspace-connectivity.js`

**Create:** `scripts/check-isolated-write-boundary.js`

Run qualified fixture and existing focused checks. Stop on any write-before-validation or boundary fallback.

**Commands:**

- `node scripts/check-memory-pipeline.js`
- `node scripts/check-setup-bootstrap.js`
- `node scripts/check-shell-settings-editor.js`
- `node scripts/check-isolated-write-boundary.js`

### C4 - Acceptance destinations

**Modify:** `scripts/run-acceptance-matrix.js`, `package.json`

Implement/test exact truth table. Add M0A acceptance row. Hash canonical artifacts before/after ordinary acceptance.

**Commands:** `npm run check:isolation`; `npm run check:acceptance`

### C5 - Visible status and launcher

**Modify:** `shell-observability.js`, `inventory-shell-renderer.js`, `scripts/check-shell-observability.js`, `package.json`, `README.md`

**Create:** `scripts/launch-isolated-profile.js`, `scripts/check-launch-isolated-profile.js`

Show sanitized mode/root/settings/log/artifact paths and disabled external lanes. Test launcher lifecycle. Preserve attended owner path.

**Commands:**

- `node scripts/check-shell-observability.js`
- `node scripts/check-launch-isolated-profile.js`
- `node --check scripts/launch-isolated-profile.js`

### C6 - Source freeze

Run once after implementation freeze:

1. `npm run check:syntax`
2. `npm run check:contracts`
3. `npm run check:layout`
4. `npm run check:assets`
5. `npm run check:acceptance`
6. `git diff --check`
7. machine-path scan of runtime/config/example files
8. canonical artifact hash before/after
9. changed/deleted path inventory
10. exact process/temp residue inventory

Do not run canonical acceptance refresh. Do not rerun full regression solely because status/receipt prose is appended.

## Exact Builder Edit Surface

Create:

- `runtime-profile-policy.js`
- `scripts/check-runtime-profile-policy.js`
- `scripts/check-isolated-write-boundary.js`
- `scripts/launch-isolated-profile.js`
- `scripts/check-launch-isolated-profile.js`

Modify:

- `main.js`
- `settings-runtime.js`
- `memory-pipeline.js`
- `setup-bootstrap.js`
- `shell-settings-editor.js`
- `shell-observability.js`
- `inventory-shell-renderer.js`
- `scripts/check-settings-runtime.js`
- `scripts/check-memory-pipeline.js`
- `scripts/check-setup-bootstrap.js`
- `scripts/check-shell-settings-editor.js`
- `scripts/check-shell-observability.js`
- `scripts/check-workspace-connectivity.js`
- `scripts/run-acceptance-matrix.js`
- `config/settings.json`
- `config/settings.local.example.json`
- `package.json`
- `README.md`

After verified build only:

- `docs/plan/steam-demo-m0-truth-before-production.md`
- `docs/plan/00-progress-tracker.md`
- `STATUS.md`
- loop Builder report/state/cost artifacts

No other source/config/assets, ignored live settings, credentials, vaults, global skills, other profiles/repos, commits, pushes, or external systems are authorized.

## Acceptance Bar

1. `npm start` launches the real pet isolated; `start:normal` is separately named and owner-gated.
2. Invalid authority exits before `ready` and before runtime initializer registration.
3. All Electron/application mutable paths are inside one exclusive marked run root.
4. Status visibly reports isolated mode and contained roots.
5. Local memory/reflection-shaped observation and state log exist inside the root.
6. Credential no-read and child-environment canaries pass.
7. External lane call counts remain zero.
8. Every mutable consumer validates before its first write; tagged boundary refusal never falls back.
9. Setup/settings/bootstrap cannot escape or re-enable external authority.
10. Diagnostics append/rotate safely when diagnostics are disabled.
11. Ordinary acceptance leaves tracked canonical artifacts unchanged.
12. Qualified decoy fixture passes twice with zero out-of-profile residue.
13. Launcher propagates exits/signals and leaves no child process.
14. Normal-mode contract checks remain green.
15. Full source-freeze verification passes.
16. Builder report contains exact commands/exits, changed paths, process/residue result, no-external-action truth, and Value Receipt draft.
17. Fresh final Critic returns `ACCEPT`.
18. Mic completes the attended app trial and owner-authorized sentinel check before M0A Acceptance Gate closes.

## Owner Test Card

**Agent preparation:** source frozen and automated checks green; no other test pet process; Mic selects one pre-existing non-secret live-memory sentinel. With Mic's immediate authorization, Primea hashes that exact file before launch without displaying content.

1. Run `npm start`.
2. Confirm the pet appears and ordinary movement/interaction works.
3. Open tray -> Status -> Paths / Sources.
4. Confirm Profile Mode `isolated` and every mutable path begins with the printed profile root.
5. Confirm OpenClaw/personal integrations are disabled and memory is local.
6. Click `Run Reflection Now`; expect a suppressed/offline result with a local audit observation.
7. Close the app normally.
8. Inspect the preserved root for user-data/session-data/crash-dumps/logs/settings/local memory/acceptance directories.
9. Primea re-hashes the exact authorized sentinel; expected hash unchanged.
10. Confirm canonical acceptance artifact hashes unchanged and no test pet process remains.

A sentinel mismatch, outside-root path, provider enablement, missing local audit/log, lingering process, or app failure is exact owner mismatch and consumes the one correction family already used at architecture; stop for Mic rather than auto-loop.

## Evidence Cutoff

Implementation evidence binds only the exact runtime/config/package/check/README paths in the Builder surface plus exact command outputs, decoy fingerprints, canonical hashes, spike result, PID/residue result, and owner test outcome. Status/docs/loop/cost/verdict files are post-test process records unless they execute or alter an acceptance input. Process-file edits do not trigger full regression.

## Cut / Defer

- No arbitrary profile roots or reuse.
- No automatic deletion or cleanup command.
- No general filesystem sandbox/interposition.
- No whole-vault monitoring/hash.
- No provider integration test.
- No model-cache behavior beyond inert contained path reservation.
- No packaging/install work.
- No canonical artifact refresh.
- No unrelated refactor.
- No commit/push.

## Terminal Conditions

Risk re-review may occur only after Mic resolves the dispatch-budget stop.

If cleared and Builder is dispatched, Builder works continuously to:

- **READY FOR CRITIC:** source frozen; all non-owner acceptance items green; exact report/receipt written; state `CRITIQUING`; or
- **BLOCKED:** exact invariant/finding family, last green checkpoint, zero unsupported provisional code, spend, and options recorded.

The architecture correction budget is exhausted by v2. Another blocked risk review, falsified spike premise, or same-family owner/build failure stops for Mic. No plan v3, renamed prompt, resumed session, or additional agent is automatic.
