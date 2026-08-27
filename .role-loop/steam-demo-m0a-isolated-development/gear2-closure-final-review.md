# M0A Gear-2 Closure Final Review

## Recomputed provenance

- `git rev-parse HEAD` returned `4f9dc37643f2a8c738194fa1b036a2d223c727f2`, exactly matching the authorized baseline.
- SHA-256 of `.role-loop/steam-demo-m0a-isolated-development/gear2-closure-build-report.md` recomputed as `2cd08fc5b78bb52120b93a27df9991805569b8da28d8eb82ad356b88175c4965`, exactly matching the brief.
- The ordered path+NUL+bytes+NUL digest of the exact 23-file M0A source boundary recomputed twice as `176520c81e3a0d40a3cf5544cc7a578055778116faf16c2b72fbe63766c1451b`, exactly matching the brief and closure report.
- Provenance passed; there is no conductor provenance failure.

## Exact closure source reviewed

1. `runtime-profile-policy.js`
2. `main.js`
3. `settings-runtime.js`
4. `scripts/launch-isolated-profile.js`
5. `scripts/check-runtime-profile-policy.js`
6. `scripts/check-isolated-write-boundary.js`
7. `scripts/check-settings-runtime.js`
8. `scripts/check-launch-isolated-profile.js`

I reviewed only those closure changes and their touched seams in the frozen 23-file boundary. I did not open `config/settings.local.json`, inspect credentials, launch Electron/the app, use normal/live mode, contact providers, update canonical artifacts, or edit source/docs/state.

## Closure questions

### 1. P1 canonical intent — PASS

`resolveAcceptanceArtifactDirectory()` computes the one tracked canonical destination before argument resolution (`runtime-profile-policy.js:228-236`). `--write-canonical` remains mutually exclusive, normal-only, and returns that destination (`runtime-profile-policy.js:259-270`). The ordinary `--artifact-dir` lane requires an absolute path, canonicalizes both the candidate and tracked destination through existing-ancestor native realpath authority, and throws `acceptance_canonical_requires_flag` on equality before returning a writable directory (`runtime-profile-policy.js:272-284`). No-flag normal output remains temp and isolated output remains profile-contained (`runtime-profile-policy.js:286-295`). The acceptance runner resolves the lane at module initialization, before constructing paths or reaching `mkdirSync`/artifact writes (`scripts/run-acceptance-matrix.js:12-30`, `347-355`).

The durable truth-table rejects the exact canonical directory and a real symlink/junction alias while preserving canonical-flag, temp, and profile lanes (`scripts/check-runtime-profile-policy.js:178-277`). My temp-only resolver probe additionally proved a real alias was created and resolved to the same native realpath; exact and alias inputs both returned `acceptance_canonical_requires_flag`, while normal explicit, temp, profile, isolated explicit, and canonical-flag lanes returned `explicit`, `temp`, `profile`, `explicit`, and `canonical_flag` respectively.

### 2. P1 tagged propagation — PASS

The pure helper returns `false` for normal authority or ordinary errors, but for an isolated `PET_ISOLATION_BOUNDARY_REFUSED` invokes the fail-closed callback and rethrows the same error (`runtime-profile-policy.js:89-93`). Its contract check proves unchanged rethrow, one callback per helper invocation, and continued recovery for ordinary errors (`scripts/check-runtime-profile-policy.js:156-176`). Main binds the callback to `app.exit(42)` (`main.js:198-207`), routes diagnostics rotation/open/initialization catches through it before their existing recovery paths (`main.js:2112-2174`), and routes memory startup through it before degradation (`main.js:8358-8389`). Settings/startup rejection propagates through the readiness promise to the same fail-closed authority (`main.js:11939-11990`). The main source contract requires the central function and at least the memory, diagnostics, and readiness usages (`scripts/check-isolated-write-boundary.js:77-104`). Non-boundary errors still receive the prior diagnostics logging/return or memory-degradation behavior because the helper returns without throwing.

### 3. P2 malformed settings — PASS

A missing JSON file returns `null` without adding a validation error, while a present unreadable/unparseable file adds one (`settings-runtime.js:217-227`). Isolated loading snapshots the prior error count, reads only the profile override, and throws tagged `RuntimeProfileError("profile_settings_invalid")` when that read adds an error, before environment application, normalization, or startup (`settings-runtime.js:825-885`). Missing and valid profile overrides continue, while normal development loading still records malformed local JSON as validation errors (`settings-runtime.js:860-874`; `scripts/check-settings-runtime.js:274-293`). The isolated contract covers a valid owned profile override and a malformed replacement with exact reason `profile_settings_invalid` (`scripts/check-settings-runtime.js:443-541`). My temp-only probe independently returned `missingAccepted:true`, `validAccepted:true`, tagged code `PET_ISOLATION_BOUNDARY_REFUSED` with reason `profile_settings_invalid`, and retained normal-mode validation errors.

### 4. P2 launcher lifecycle evidence — FAIL, residual evidence gap

Most of the requested matrix is now durable: the checks cover stripped credential canaries and nonzero exit (`scripts/check-launch-isolated-profile.js:13-47`), unresolved-before-exit ordering plus normal exit (`49-70`), spawn-error rejection and listener cleanup (`78-103`), and catchable `SIGINT`/`SIGTERM` forwarding plus terminal listener cleanup (`105-133`). Positive allowlisted environment preservation is also covered by `scripts/check-runtime-profile-policy.js:104-130`. Launcher source waits on `exit`, propagates normal/nonzero results, cleans listeners on `error`/`exit`, forwards catchable signals, strictly accepts only positive integer PIDs, and computes the preserved root through `getExpectedProfileRoot(profileId)` (`scripts/launch-isolated-profile.js:41-90`). Descendant residue is honestly left to the already-trusted real spike; neither source nor the new synthetic contract claims forced-parent-kill survival (`gear2-closure-build-report.md:34-46`, `113-115`).

However, the exact prior P2 evidence gap is not fully closed:

- The owner exception requires **missing PID normalization** (`owner-exception-closure.md:6-10`), and plan v3 requires both absent and noninteger PIDs to report `null` (`plan-v3.md:69-76`). The durable test supplies only the string `"not-a-pid"`; it never omits `child.pid` (`scripts/check-launch-isolated-profile.js:49-71`).
- Plan v3 requires the expected preserved root to be returned unchanged (`plan-v3.md:69-76`). The durable test checks only `result.profileRoot.endsWith(profileId)` (`scripts/check-launch-isolated-profile.js:72-75`), which would still pass for a wrong parent/root and therefore does not lock the expected root.

A source-only reviewer probe with no `pid` property returned `pid:null` and `profileRootExact:true`, so current product behavior is correct. That does not replace the durable regression evidence: the prior finding was specifically launcher contract coverage, and the two omitted/weak assertions are exact members of the owner-authorized closure rather than unrelated hardening.

### 5. Regression — PASS apart from the residual launcher P2 above

The frozen 23-file digest still matches after review probes, and the post-review closure source is confined to the eight authorized files. `git diff --name-only --diff-filter=D` returned no deletion. `git diff --check`, `npm run check:isolation`, `npm run check:syntax`, and `npm run check:contracts` all exited `0`; all named isolation and contract checks passed. The verified closure report records the remaining frozen layout/assets/acceptance checks as exit `0`, acceptance `30/30`, and ordinary acceptance under `C:\Users\micma\AppData\Local\Temp\virtual-pet-acceptance\...` (`gear2-closure-build-report.md:71-101`). Recomputed tracked canonical hashes remain `a0153c08d95943f8609c6ee1d0ee71d088f5b52b1b934c4384b01158bcb4d040` for JSON and `683b7feb8381e82688f34ea659ebed7bfa900761ab45a3b88ee53555973cd7d3` for Markdown, unchanged from the frozen report.

## Findings

### P0

None.

### P1

None unresolved. Both prior P1 findings are closed.

### P2

- **Residual launcher lifecycle regression evidence:** the durable launcher check does not exercise an absent PID and does not compare the returned profile root to the exact expected root. This is the same prior P2 finding family, not a new hardening request. The malformed-settings P2 is closed.

### Side findings

- The pre-existing forced-parent-kill incident remains the authorized non-blocking harness caveat. Closure source did not change that contract, and this review does not demand uncatchable parent-kill survival.
- Current launcher behavior for the two weakly locked cases passed the reviewer probe; the blocking issue is the exact durable evidence closure, not a demonstrated runtime defect.

## Commands actually run

- `git rev-parse HEAD` — exit `0`; authorized baseline matched.
- `sha256sum .role-loop/steam-demo-m0a-isolated-development/gear2-closure-build-report.md` — exit `0`; authorized report hash matched.
- Inline Python ordered 23-file path+NUL+bytes+NUL digest — exit `0` twice; authorized digest matched both times.
- `git status --short --untracked-files=all`; scoped `git diff --stat`; `git diff --numstat`; `git diff --name-only --diff-filter=D` — inventories inspected; no deletion reported.
- `git diff --check` — exit `0`; only line-ending conversion warnings.
- `npm run check:isolation` — exit `0`; all eight isolation checks passed.
- `npm run check:syntax` — exit `0`.
- `npm run check:contracts` — exit `0`; all listed contract checks passed.
- `sha256sum docs/plan/artifacts/08-acceptance-smoke.json docs/plan/artifacts/08-acceptance-smoke.md` — exit `0`; both frozen canonical hashes matched.
- Inline source-only/temp-only canonical resolver truth-table probe — exit `0`; exact and realpath alias refused, all preserved lanes accepted, fixture removed.
- Inline temp-only settings probe — exit `0`; missing/valid isolated settings accepted, malformed isolated settings tagged/refused, normal validation retained, fixture removed.
- Inline source-only launcher probe with absent PID — exit `0`; `exitCode:0`, `pid:null`, and exact expected root all confirmed.

## Terminal verdict

NO-GO — OWNER DECISION REQUIRED
