# M0A Isolation Closure Plan v3

> **Marker:** READY FOR BUILDER
> **Plan version:** 3
> **Delivery:** owner-authorized Gear-2 closure exception
> **Builder:** Primea direct
> **Final review:** one fresh focused reviewer, dispatch 3/3

## What changed and why

Plan v2 produced a working isolated runtime, but the final source-freeze reviewer found two P1 fail-closed defects and two P2 strictness/evidence gaps. Mic explicitly authorized one bounded closure exception covering all four findings and one extra final review. No other source work is admitted.

## Root causes

1. The acceptance resolver treats `--artifact-dir` as any absolute normal-mode path and never compares its canonical destination to the tracked canonical artifact directory.
2. Main-process memory/diagnostics catches classify all errors as recoverable; they do not rethrow the tagged isolation refusal after invoking a fail-closed exit callback.
3. Isolated settings loading records malformed JSON as a validation error but continues through the safe overlay instead of treating the owned profile as corrupt authority.
4. Launcher tests assert one nonzero synthetic exit only; existing source behaviors for normal exit, wait ordering, spawn error, signals, missing PID, and preserved root are not locked down.

## Closure 1 — canonical artifact intent

RED:

- extend `scripts/check-runtime-profile-policy.js` so an exact canonical directory passed through `--artifact-dir` is refused;
- also assert a symlink/junction alias to that directory is refused when the host supports it;
- keep `--write-canonical` as the only accepted canonical lane.

GREEN:

- canonicalize the explicit directory and tracked canonical directory with native realpath where available;
- reject equality with stable reason `acceptance_canonical_requires_flag` before the runner creates/writes any artifact;
- preserve other absolute explicit directories and isolated containment behavior.

Tight command: `node scripts/check-runtime-profile-policy.js`.

## Closure 2 — tagged errors fail closed through main

RED:

- add pure-policy checks for a helper that invokes one fail-closed callback and rethrows only `PET_ISOLATION_BOUNDARY_REFUSED` under isolated authority;
- extend `scripts/check-isolated-write-boundary.js` source contract to require that helper in memory startup and every diagnostics catch family.

GREEN:

- export the helper from `runtime-profile-policy.js`;
- in isolated mode, call `app.exit(42)` through the callback and rethrow the tagged error;
- invoke it before existing memory degradation/fallback and diagnostics swallowing;
- add one terminal `.catch()` on the readiness chain that treats tagged refusal as fail-closed rather than unhandled ordinary degradation;
- preserve normal-mode and non-boundary diagnostics degradation behavior.

Tight commands: `node scripts/check-runtime-profile-policy.js`; `node scripts/check-isolated-write-boundary.js`.

## Closure 3 — malformed isolated settings refuse

RED:

- extend `scripts/check-settings-runtime.js`: malformed profile settings JSON under a valid owned profile must throw `PET_ISOLATION_BOUNDARY_REFUSED` with reason `profile_settings_invalid`.

GREEN:

- distinguish missing profile override (allowed) from present-but-unreadable/invalid JSON (refused);
- throw the tagged boundary error before normalization/runtime startup;
- preserve normal-mode validation behavior and well-formed isolated settings.

Tight command: `node scripts/check-settings-runtime.js`.

## Closure 4 — launcher lifecycle evidence

RED/GREEN vertical cases in `scripts/check-launch-isolated-profile.js`:

1. normal exit remains unresolved until child `exit`, then propagates `0`;
2. nonzero exit remains propagated;
3. spawn `error` rejects and removes signal listeners;
4. `SIGINT`/`SIGTERM` are forwarded to the child and listeners are removed after terminal;
5. absent/noninteger child PID reports `null` rather than ambiguous `undefined`;
6. expected preserved root is returned unchanged.

Implement only the smallest source change exposed by a red case. The trusted real spike remains the descendant-residue evidence; do not build a Windows job-object subsystem.

Tight command: `node scripts/check-launch-isolated-profile.js`.

## Source-freeze proof

After all four closures:

```text
npm run check:isolation
npm run check:syntax
npm run check:contracts
npm run check:layout
npm run check:assets
npm run check:acceptance
```

Additionally:

- compare tracked canonical acceptance hashes before/after ordinary acceptance;
- run `git diff --check`;
- verify implementation path scan has no active machine/retired authority;
- verify no unrelated deletion;
- do not launch the app or normal mode during closure build.

## Final review

One fresh reviewer reads this plan, `owner-exception-closure.md`, the prior final review, closure build report, and exact source diff. It writes `gear2-closure-final-review.md` with exactly:

- `ACCEPT FOR MIC CHECKPOINT`; or
- `NO-GO — OWNER DECISION REQUIRED`.

No correction follows another `NO-GO`; stop for Mic.
