# M0A Gear-2 Final Focused Review Brief

## Role and terminal condition

You are the one fresh independent source-freeze reviewer for Virtual Pet M0A. Work continuously to one terminal verdict. You are **Critic only**: read source, run allowed local checks, and write exactly one review artifact. Do not edit product source, configuration, planning/status documents, loop state, or any other repository.

Write only:

`W:\Dev\virtual-pet\.role-loop\steam-demo-m0a-isolated-development\gear2-final-review.md`

End with exactly one verdict:

- `ACCEPT FOR MIC CHECKPOINT`
- `NO-GO — OWNER DECISION REQUIRED`

The correction cycle is exhausted. A P0/P1 finding must name the exact violated invariant and stop; do not propose or perform an automatic fix.

## Verified repository authority

Repository: `W:\Dev\virtual-pet`

Current baseline commit (the worktree contains the uncommitted M0A source-freeze changes):

`4f9dc37643f2a8c738194fa1b036a2d223c727f2`

Read in this order:

1. `AGENTS.md`
2. `.role-loop/steam-demo-m0a-isolated-development/plan-v2.md`
3. `.role-loop/steam-demo-m0a-isolated-development/owner-ruling.md`
4. `.role-loop/steam-demo-m0a-isolated-development/plan-v1.risk-review.md`
5. `.role-loop/steam-demo-m0a-isolated-development/gear2-build-report.md`

The build report SHA-256 verified immediately before dispatch is:

`c01a4fe88c5c970994cc3d5976f07a05b6b5acd5fe8aae7c17317c9153767a67`

Recompute it before trusting the report. If the hash or baseline is wrong, report a conductor provenance failure and stop without reviewing phantom authority.

## Exact implementation evidence boundary

Review these source paths and their worktree diff against the baseline:

- `runtime-profile-policy.js`
- `main.js`
- `settings-runtime.js`
- `memory-pipeline.js`
- `setup-bootstrap.js`
- `shell-settings-editor.js`
- `shell-observability.js`
- `inventory-shell-renderer.js`
- `scripts/launch-isolated-profile.js`
- `scripts/check-runtime-profile-policy.js`
- `scripts/check-isolated-write-boundary.js`
- `scripts/check-launch-isolated-profile.js`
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

Broad pre-existing planning/workflow changes elsewhere in the worktree are out of scope unless they directly contradict this implementation boundary.

## Consequential review questions

Judge the fixed source, not the process volume. Inspect line-level authority and answer each:

1. Does isolated authority become valid before any `app.whenReady()` registration or side-effecting runtime initialization? Does malformed/partial authority fail with a stable nonzero exit and no fallback?
2. Is the profile root derived only as a high-entropy direct child of one canonical OS-temp parent, with exclusive marker ownership and symlink/junction-aware containment?
3. Are Electron `userData`, `sessionData`, `crashDumps`, and logs bound before readiness without calling the default logs path first?
4. Does the launcher use a positive environment allowlist so provider secrets and unrelated `PET_*` variables are absent from the child? Are exit/error/signal behavior and profile preservation honest?
5. Does isolated settings precedence skip ignored project-local/packaged personal overrides, avoid credential lookup, then apply immutable local/offline/path locks last?
6. Do normal fresh-clone defaults avoid machine-specific paths and repository-root writes when no local configuration exists?
7. Do memory, setup/bootstrap, settings persistence/editor, and diagnostics validate targets immediately before writes? Can boundary errors be swallowed into adapter fallback?
8. Are external/provider/media lanes disabled in isolation before any credential/probe/provider/poller call that the profile prohibits?
9. Does ordinary acceptance write only to temp/profile artifacts, with tracked canonical evidence requiring the explicit mutually exclusive canonical flag? Are the tracked artifacts unchanged by the ordinary lane?
10. Is the profile mode/root/settings/log/acceptance authority visible to the owner through Status?
11. Are tests adversarial enough to distinguish the prohibited results: credential getter access, decoy live roots, profile reuse, traversal/outside targets, locked patches, and ordinary canonical-artifact mutation?
12. Does any implementation file retain `W:\AI`, `PrimeaVault`, the retired live vault path, or `PET_RUNTIME_PROFILE_ROOT` as active authority?

## Lifecycle caveat to classify explicitly

The real app smoke was terminated with Hermes `process.kill`, which force-killed the Node launcher without delivering its JavaScript signal handler. Electron descendants remained until the conductor killed exact PID `100760` and its tree; subsequent scoped verification found none. The dedicated real spike proved zero residue after normal and nonzero child exits, and the launcher contract covers exit/signal propagation.

Classify this narrowly:

- blocking only if the implementation claims or requires survival of an uncatchable forced parent kill for the approved owner trial; or
- non-blocking harness caveat if tray -> Quit / graceful signal is the accepted path and that path is adequately proven.

Do not ignore it, and do not inflate it beyond the approved contract.

## Allowed checks

You may run read-only/local commands such as:

```text
git diff --check
npm run check:isolation
npm run check:syntax
npm run check:contracts
```

Do not launch the app, run normal/live mode, open `config/settings.local.json`, inspect credential stores, contact providers, update canonical acceptance artifacts, commit, push, or edit source.

## Review artifact contract

`gear2-final-review.md` must contain:

- recomputed provenance result;
- exact reviewed source paths;
- answers to all 12 questions with line-level references;
- findings classified P0/P1/P2/side finding;
- explicit lifecycle-caveat classification;
- commands actually run and outcomes;
- one exact terminal verdict.

`ACCEPT FOR MIC CHECKPOINT` requires zero unresolved P0/P1 findings. P2/side findings may be deferred only when they do not weaken M0A's named fail-closed privacy/path invariant.
