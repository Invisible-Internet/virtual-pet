# M0A Gear-2 Closure Final Review Brief

## Role and terminal condition

You are the one owner-authorized fresh closure reviewer for Virtual Pet M0A. Review only the exact 2 P1 + 2 P2 findings from the prior final review and regression risk in their touched seams. You are Critic only.

Write only:

`W:\Dev\virtual-pet\.role-loop\steam-demo-m0a-isolated-development\gear2-closure-final-review.md`

End with exactly one verdict:

- `ACCEPT FOR MIC CHECKPOINT`
- `NO-GO — OWNER DECISION REQUIRED`

No correction follows another `NO-GO`. Do not edit source, configuration, docs, loop state, or any other file.

## Verified provenance

Repository: `W:\Dev\virtual-pet`

Baseline commit with uncommitted M0A worktree changes:

`4f9dc37643f2a8c738194fa1b036a2d223c727f2`

Read in order:

1. `AGENTS.md`
2. `.role-loop/steam-demo-m0a-isolated-development/plan-v3.md`
3. `.role-loop/steam-demo-m0a-isolated-development/owner-exception-closure.md`
4. `.role-loop/steam-demo-m0a-isolated-development/gear2-final-review.md`
5. `.role-loop/steam-demo-m0a-isolated-development/gear2-closure-build-report.md`

Recompute before trusting:

- closure build report SHA-256:
  `2cd08fc5b78bb52120b93a27df9991805569b8da28d8eb82ad356b88175c4965`
- exact 23-file closure source digest using the ordered path+NUL+bytes+NUL algorithm documented below:
  `176520c81e3a0d40a3cf5544cc7a578055778116faf16c2b72fbe63766c1451b`

If baseline/hash/digest differs, report a conductor provenance failure and stop.

## Exact closure source

Product changes after the prior review are limited to:

- `runtime-profile-policy.js`
- `main.js`
- `settings-runtime.js`
- `scripts/launch-isolated-profile.js`
- `scripts/check-runtime-profile-policy.js`
- `scripts/check-isolated-write-boundary.js`
- `scripts/check-settings-runtime.js`
- `scripts/check-launch-isolated-profile.js`

The ordered 23-file digest includes the original M0A implementation evidence boundary:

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

Digest algorithm: initialize SHA-256; for each path in that order add UTF-8 relative path, one NUL byte, exact file bytes, one NUL byte.

## Closure questions

Answer each with line-level evidence:

1. **P1 canonical intent:** Does normal `--artifact-dir` now reject both the exact tracked canonical directory and realpath aliases before any artifact write? Is `--write-canonical` still the only canonical lane? Are other explicit/temp/profile lanes preserved?
2. **P1 tagged propagation:** Does an isolated `PET_ISOLATION_BOUNDARY_REFUSED` invoke fail-closed exit and propagate through diagnostics, memory startup, malformed settings/readiness, rather than entering ordinary degradation? Are non-boundary errors still recoverable as before?
3. **P2 malformed settings:** Does present-but-invalid isolated profile JSON throw tagged `profile_settings_invalid`, while a missing override and valid settings remain accepted? Does normal mode retain its existing validation behavior?
4. **P2 launcher lifecycle evidence:** Do tests now cover positive env stripping, normal/nonzero exit, wait ordering, spawn error, catchable `SIGINT`/`SIGTERM`, listener cleanup, strict PID normalization, and preserved expected root? Is descendant residue honestly delegated to the already-trusted real spike rather than a fabricated synthetic claim?
5. **Regression:** Did the closure remain confined to those four finding families? Do focused and full checks pass, ordinary acceptance stay ephemeral, and canonical hashes remain unchanged?

The previously classified forced-parent-kill incident remains a **non-blocking harness caveat** unless closure source materially changed that contract. Do not reopen unrelated architecture or demand uncatchable parent-kill survival.

## Allowed checks

You may run:

```text
git diff --check
npm run check:isolation
npm run check:syntax
npm run check:contracts
```

You may run source-only/temp-only probes that cannot write tracked artifacts or inspect live data.

Do not launch Electron/the app, run normal/live mode, open `config/settings.local.json`, inspect credential stores, contact providers, update canonical acceptance artifacts, commit, push, or edit source.

## Artifact contract

`gear2-closure-final-review.md` must contain:

- recomputed provenance result;
- exact closure source reviewed;
- answer to each of the five closure questions;
- P0/P1/P2/side findings;
- commands actually run and outcomes;
- one exact verdict.

`ACCEPT FOR MIC CHECKPOINT` requires zero unresolved P0/P1 and closure of both prior P2 findings at the approved proportional bar. Evidence-only observations that do not weaken the named invariant may be side findings, not a new hardening program.
