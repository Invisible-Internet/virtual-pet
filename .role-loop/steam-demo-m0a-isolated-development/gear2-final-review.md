# M0A Gear-2 Final Focused Review

## Provenance

- `git rev-parse HEAD` returned `4f9dc37643f2a8c738194fa1b036a2d223c727f2`, exactly matching the brief's source baseline.
- Recomputed SHA-256 for `.role-loop/steam-demo-m0a-isolated-development/gear2-build-report.md` was `c01a4fe88c5c970994cc3d5976f07a05b6b5acd5fe8aae7c17317c9153767a67`, exactly matching the brief.
- Provenance passed; the build report was accepted as review authority.

## Exact Reviewed Source Paths

1. `runtime-profile-policy.js`
2. `main.js`
3. `settings-runtime.js`
4. `memory-pipeline.js`
5. `setup-bootstrap.js`
6. `shell-settings-editor.js`
7. `shell-observability.js`
8. `inventory-shell-renderer.js`
9. `scripts/launch-isolated-profile.js`
10. `scripts/check-runtime-profile-policy.js`
11. `scripts/check-isolated-write-boundary.js`
12. `scripts/check-launch-isolated-profile.js`
13. `scripts/check-settings-runtime.js`
14. `scripts/check-memory-pipeline.js`
15. `scripts/check-setup-bootstrap.js`
16. `scripts/check-shell-settings-editor.js`
17. `scripts/check-shell-observability.js`
18. `scripts/check-workspace-connectivity.js`
19. `scripts/run-acceptance-matrix.js`
20. `config/settings.json`
21. `config/settings.local.example.json`
22. `package.json`
23. `README.md`

I inspected the worktree diff against the verified baseline plus every new boundary file. I did not open `config/settings.local.json`, inspect credentials, launch Electron/the app, run normal/live mode, contact providers, update canonical acceptance artifacts, or edit source/docs/state.

## Findings

### P0

None.

### P1-1 — The explicit artifact-directory lane bypasses canonical-write intent

**Exact violated invariant:** tracked canonical acceptance evidence must be writable only through the explicit, mutually exclusive canonical flag; an ordinary/explicit noncanonical lane must not be able to select and overwrite the tracked canonical destination.

`resolveAcceptanceArtifactDirectory()` correctly reserves `--write-canonical` for normal mode (`runtime-profile-policy.js:252-264`), but its `--artifact-dir` branch accepts every absolute path in normal mode and returns it as `canonical: false` without excluding the tracked canonical directory (`runtime-profile-policy.js:265-271`). The acceptance runner then constructs the two canonical filenames beneath that returned directory (`scripts/run-acceptance-matrix.js:28-30`) and overwrites them (`scripts/run-acceptance-matrix.js:347-355`). A source-only resolver probe using `--artifact-dir W:\Dev\virtual-pet\docs\plan\artifacts` returned:

```json
{"canonical":false,"source":"explicit","directory":"W:\\Dev\\virtual-pet\\docs\\plan\\artifacts"}
```

Thus tracked evidence can be rewritten without `--write-canonical`. The current canonical hashes remain unchanged because I did not execute that write lane.

### P1-2 — Tagged isolation-boundary refusals are swallowed by main-process fallback/error handling

**Exact violated invariant:** `PET_ISOLATION_BOUNDARY_REFUSED` must propagate and fail the isolated startup/action; it must not be converted into ordinary adapter or diagnostics degradation.

The memory pipeline itself correctly rethrows tagged boundary errors before adapter fallback (`memory-pipeline.js:552-605`). The main-process caller then catches every error from `memoryPipeline.start()`, including that tagged error, records `fallbackReason: "startup_failed"`, marks reflection degraded, and returns so startup proceeds (`main.js:8343-8373`; startup continues at `main.js:11923-11943`). Diagnostics similarly catches every error from guarded path/open/rotation operations and continues or silently returns (`main.js:2104-2117`, `2125-2136`, `2144-2159`). These catches have no isolation-code exception. This violates the required fail-closed error authority even though the pre-write predicate prevents the attempted outside write itself.

### P2-1 — Malformed profile settings are soft-failed rather than refusing the isolated run

`safeReadJson()` records a parse error and returns no layer (`settings-runtime.js:216-228`); isolated loading then continues through the final overlay and returns settings plus validation errors (`settings-runtime.js:824-892`). A local temp-only probe with malformed profile JSON returned:

```json
{"threw":false,"validationErrors":1,"mode":"offline","pathContained":true}
```

The final overlay keeps provider and path authority safe, so this does not itself create an escape, but it contradicts the plan's stated corrupt-profile-settings refusal behavior.

### P2-2 — Launcher contract coverage is materially narrower than the claimed lifecycle matrix

The launcher source forwards `SIGINT`/`SIGTERM`, waits for the direct child's `exit`, propagates a nonzero code, and preserves the expected root (`scripts/launch-isolated-profile.js:41-105`). However, `scripts/check-launch-isolated-profile.js:13-58` tests only environment stripping, one synthetic nonzero exit, and ID shape/uniqueness. It does not exercise spawn error, signal forwarding, normal exit, missing PID, wait ordering, descendant residue refusal, or preserved-root behavior. The trusted real spike supplies normal/nonzero real-child no-residue evidence, so this is classified as an evidence gap rather than inflation of the forced-kill caveat below.

### Side finding

The boundary scan found retired `W:\AI\OpenClaw\Memory\Vault` strings only as fixture values in `scripts/check-shell-observability.js`; no runtime/config/example/launcher file uses `W:\AI`, `PrimeaVault`, the retired vault, or `PET_RUNTIME_PROFILE_ROOT` as active authority.

## Consequential Review Questions

1. **Authority before readiness; malformed/partial authority:** **Pass for profile authority.** Profile mode/ID and marker/root validation use stable tagged refusals (`runtime-profile-policy.js:115-159`). Main prepares authority, binds paths, records one startup refusal, and exits `41` before its guarded `whenReady` registration (`main.js:178-196`, `11923-11943`). Missing or partial profile environment therefore has no normal fallback. The separate malformed profile-settings soft-fail is P2-1.

2. **Canonical high-entropy direct child, exclusive marker, alias-aware containment:** **Pass.** IDs include 96 random bits and bounded path-safe text (`scripts/launch-isolated-profile.js:14-16`). The runtime creates one direct child under the real OS-temp parent, refuses reuse/project overlap, post-realpaths it, writes the marker with `wx`, and creates contained subpaths (`runtime-profile-policy.js:285-334`). Existing-ancestor native realpath and case-aware relative containment guard symlink/junction aliases (`runtime-profile-policy.js:51-86`).

3. **Electron mutable paths bound pre-ready without default-log lookup:** **Pass.** `userData`, `sessionData`, `crashDumps`, and app logs are bound at `main.js:178-190`; no default logs path is queried in that sequence. `app.whenReady()` is only registered later and only without startup error (`main.js:11923`).

4. **Positive environment allowlist and launcher lifecycle honesty:** **Pass on environment; lifecycle caveat/P2 noted.** The allowlist is explicit (`runtime-profile-policy.js:12-31`) and the child environment is rebuilt rather than cloned, adding only the two profile variables (`runtime-profile-policy.js:170-180`; `scripts/launch-isolated-profile.js:41-57`). Exit code, signal, and preserved-root reporting are source-visible (`scripts/launch-isolated-profile.js:58-105`). P2-2 records the narrower automated lifecycle coverage.

5. **Isolated settings precedence, no credential lookup, immutable locks last:** **Pass for well-formed input, with P2-1.** Isolated mode omits project-local/packaged overrides, reads the profile layer, uses only safe environment keys, and reapplies the isolation overlay after normalization (`settings-runtime.js:824-892`). The overlay nulls secret refs/values, forces local memory and profile roots, and disables providers/media (`settings-runtime.js:154-213`). Locked persistence is rejected before file access/write (`runtime-profile-policy.js:209-219`; `settings-runtime.js:895-908`). The credential-getter adversary is present in `scripts/check-settings-runtime.js`; malformed profile JSON does not terminate.

6. **Portable normal fresh-clone defaults and no repository writes:** **Pass.** Tracked defaults use local memory, disabled OpenClaw, and null writable roots (`config/settings.json:31-56`); the example contains no machine path (`config/settings.local.example.json:21-44`); the memory default carries no retired vault; main disables memory when the local root is absent (`main.js:8288-8317`). Default `npm start` is isolated and normal mode is explicitly named (`package.json:7-9`).

7. **Immediate pre-write validation and no swallowed boundary fallback:** **Fail — P1-2.** The shared canonical predicate is correct (`runtime-profile-policy.js:65-86`) and is wired through memory, setup, settings, bootstrap, and diagnostics (for example `memory-pipeline.js:552-605`, `setup-bootstrap.js:880-925`, `settings-runtime.js:895-908`). Main-process memory and diagnostics catches nevertheless swallow the tagged refusal (`main.js:2104-2159`, `8343-8373`).

8. **External/provider/media lanes disabled before prohibited calls:** **Pass by source.** The final overlay disables OpenClaw, Spotify, FreshRSS, and local media (`settings-runtime.js:162-193`); startup policy marks those lanes disabled (`runtime-profile-policy.js:183-193`); main gates command/plugin/bridge/media/FreshRSS startup before initialization or polling (`main.js:4128-4133`, `11937-11942`). Manual reflection checks disabled OpenClaw before bridge use (`main.js:8989-9009`).

9. **Ordinary acceptance temp/profile-only; canonical flag exclusive; canonical unchanged:** **Fail — P1-1.** No-flag normal output is temp and isolated output is profile-contained (`runtime-profile-policy.js:273-282`), and current canonical hashes match the frozen report. But normal `--artifact-dir` can select the canonical tracked directory without `--write-canonical` (`runtime-profile-policy.js:265-271`; `scripts/run-acceptance-matrix.js:28-30`, `347-355`).

10. **Owner-visible profile/status authority:** **Pass.** Main exposes mode/root/settings/log/acceptance fields in its settings summary; the observability row carries them (`shell-observability.js:252-284`), and the Status renderer shows Profile Mode, Profile Root, Settings Override, Logs Root, and Acceptance Root (`inventory-shell-renderer.js:1360-1372`).

11. **Adversarial test sufficiency:** **Fail.** Credential getter, decoy live roots, reuse, outside targets, and locked patches are covered (`scripts/check-settings-runtime.js`, `scripts/check-isolated-write-boundary.js:21-73`, `scripts/check-runtime-profile-policy.js:34-77`, `137-151`). The suite does not reject the canonical-directory `--artifact-dir` alias demonstrated in P1-1; `scripts/check-runtime-profile-policy.js:154-216` tests flag ambiguity and relative paths but not canonical aliasing. The integrated fixture is also one happy-path run rather than the specified two-run success/failure lifecycle (`scripts/check-isolated-write-boundary.js:21-74`), and launcher lifecycle coverage is incomplete per P2-2.

12. **Retired/machine authority scan:** **Pass.** No active implementation authority retains `W:\AI`, `PrimeaVault`, the retired live vault path, or `PET_RUNTIME_PROFILE_ROOT`. Test-only fixture strings are the side finding above.

## Lifecycle Caveat Classification

**Non-blocking harness caveat, narrowly classified.** Hermes `process.kill` force-killed the Node wrapper without delivering its JavaScript signal handler, so that smoke did not exercise the launcher's catchable-signal path. The approved Mic path is tray -> Quit, and the trusted dedicated real spike reports zero residue after real normal and nonzero child exits (`gear2-build-report.md:68-80`). The conductor subsequently removed the force-kill residue and verified none remained (`gear2-build-report.md:82-98`). M0A does not claim survival of an uncatchable forced parent kill. P2-2 remains a separate contract-test coverage gap and does not enlarge this caveat.

## Commands Actually Run

- Provenance/inventory: `git rev-parse HEAD`; `sha256sum .role-loop/steam-demo-m0a-isolated-development/gear2-build-report.md`; `git diff --name-only 4f9dc37643f2a8c738194fa1b036a2d223c727f2 --`; `git status --short --untracked-files=all` — baseline/hash matched; implementation/new-file inventory inspected.
- `git diff --check` — exit `0` (only LF/CRLF conversion warnings).
- `npm run check:isolation` — exit `0`; all eight listed isolation checks passed.
- `npm run check:syntax` — exit `0`.
- `npm run check:contracts` — exit `0`; all listed contract checks passed.
- Canonical artifact hashes recomputed: JSON `a0153c08d95943f8609c6ee1d0ee71d088f5b52b1b934c4384b01158bcb4d040`; Markdown `683b7feb8381e82688f34ea659ebed7bfa900761ab45a3b88ee53555973cd7d3` — both match the frozen report.
- Exact 23-file retired-authority scan — no active-authority hit; test-fixture hits only.
- Source-only acceptance resolver probe — confirmed P1-1 without writing artifacts.
- Temp-only malformed profile-settings probe — confirmed P2-1; fixture removed.

## Terminal Verdict

NO-GO — OWNER DECISION REQUIRED
