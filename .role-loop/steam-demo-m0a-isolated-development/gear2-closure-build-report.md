# M0A Gear-2 Closure Build Report

> **Marker:** READY FOR CLOSURE REVIEW
> **Date:** 2026-08-26
> **Authority:** `plan-v3.md` + `owner-exception-closure.md`
> **Source state:** frozen after owner-authorized 2 P1 + 2 P2 closure

## Exact finding closure

### P1-1 — canonical artifact-directory bypass

- `resolveAcceptanceArtifactDirectory()` now computes one canonical tracked destination.
- Normal `--artifact-dir` canonicalizes both explicit and tracked destinations through native realpath/existing-ancestor authority.
- Exact and symlink/junction aliases to the tracked canonical directory throw tagged reason `acceptance_canonical_requires_flag`.
- `--write-canonical` remains the only accepted canonical lane.
- RED reproduced the reviewer's direct-path bypass; GREEN covers direct and alias destinations.

### P1-2 — main-process tagged refusals swallowed

- Added pure `rethrowIsolationBoundaryError(authority, error, onFailClosed)`.
- Isolated tagged refusals invoke the fail-closed callback exactly once and rethrow unchanged; ordinary errors retain previous degradation behavior.
- `main.js` centralizes this as `failClosedRuntimeIsolationBoundary()` with exit code `42`.
- Diagnostics rotation/open/initialization and memory startup catches invoke it before existing fallback/degradation.
- The app readiness promise has one terminal catch that routes tagged settings/startup refusal through the same authority.
- RED source contract required memory, diagnostics, and readiness routing; GREEN reports at least six authority usages.

### P2-1 — malformed isolated profile settings soft-fail

- Isolated loading distinguishes missing override from present-but-invalid JSON.
- A parse/read validation error for the owned profile override throws tagged reason `profile_settings_invalid` before normalization/startup.
- Normal-mode validation and well-formed isolated settings remain unchanged.
- RED proved malformed JSON continued; GREEN proves tagged refusal.

### P2-2 — launcher lifecycle evidence gap

Expanded `scripts/check-launch-isolated-profile.js` to cover:

- positive env allowlist and nonzero exit propagation;
- normal exit and promise wait ordering;
- invalid/missing PID normalization to `null`;
- preserved expected profile root reporting;
- child spawn error rejection and signal-listener cleanup;
- independent `SIGINT` and `SIGTERM` forwarding with Node-like `child.killed` behavior;
- listener cleanup after terminal exit.

One source defect was exposed and fixed: truthy nonnumeric PIDs now normalize strictly via positive integer validation. Descendant-residue evidence remains the trusted real Electron spike; no Windows job-object subsystem was added.

## Witnessed RED -> GREEN record

1. canonical directory through `--artifact-dir`: RED `expected isolation error` -> GREEN;
2. tagged boundary propagation helper: RED `tagged isolation refusal should be rethrown unchanged` -> GREEN;
3. main catch routing: RED `missing function failClosedRuntimeIsolationBoundary` -> GREEN;
4. malformed isolated profile settings: RED `should fail closed` -> GREEN;
5. invalid launcher PID: RED `should normalize invalid PID to null` -> GREEN;
6. remaining launcher lifecycle cases: GREEN against existing source behavior.

A mistaken helper name (`canonicalizeCandidate`) produced a plain `ReferenceError` during the first P1-1 GREEN attempt; the tight probe identified the existing function `canonicalizeWithExistingAncestor`, and the corrected implementation passed. Two accidental diff-marker syntax errors in the launcher check were caught and removed before behavior execution. No product behavior claim relies on those failed intermediate edits.

## Focused proof

All exited `0`:

```text
node scripts/check-runtime-profile-policy.js
node scripts/check-isolated-write-boundary.js
node scripts/check-settings-runtime.js
node scripts/check-launch-isolated-profile.js
npm run check:isolation
```

## Closure source-freeze proof

All exited `0`:

```text
npm run check:syntax
npm run check:contracts
npm run check:layout
npm run check:assets
npm run check:acceptance
```

Acceptance result: `30/30`.

Ordinary acceptance artifact root:
`C:\Users\micma\AppData\Local\Temp\virtual-pet-acceptance\run-mtanadhx-81c0f0`

Tracked canonical hashes remained unchanged:

```text
a0153c08d95943f8609c6ee1d0ee71d088f5b52b1b934c4384b01158bcb4d040  docs/plan/artifacts/08-acceptance-smoke.json
683b7feb8381e82688f34ea659ebed7bfa900761ab45a3b88ee53555973cd7d3  docs/plan/artifacts/08-acceptance-smoke.md
```

Additional seal:

- `git diff --check`: exit `0`;
- active machine/retired authority hits across 23 implementation files: `0`;
- unrelated deletions: `0`;
- implementation file count: `23`;
- closure source digest: `176520c81e3a0d40a3cf5544cc7a578055778116faf16c2b72fbe63766c1451b`.

## Actions intentionally not taken

- no app/Electron launch during closure;
- no normal/live profile;
- no credential or ignored local-settings inspection;
- no provider action;
- no canonical evidence rewrite;
- no M0B/M0C work;
- no commit, push, or publication.

## Remaining acceptance boundary

The pre-existing forced-parent-kill incident remains classified as a non-blocking harness caveat; tray -> Quit is the owner path. The sentinel-backed Mic card remains blocked until the closure reviewer returns `ACCEPT FOR MIC CHECKPOINT`.

## Review bar

The fresh closure reviewer must judge only whether the exact prior 2 P1 + 2 P2 findings are closed without regression. Terminal verdict:

- `ACCEPT FOR MIC CHECKPOINT`; or
- `NO-GO — OWNER DECISION REQUIRED`.

No further automatic correction exists.
