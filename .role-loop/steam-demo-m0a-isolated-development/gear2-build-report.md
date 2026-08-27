# M0A Gear-2 Direct Build Report

> **Marker:** READY FOR FINAL REVIEW
> **Date:** 2026-08-26
> **Plan authority:** `plan-v2.md` plus `owner-ruling.md`
> **Delivery:** Primea direct build after Mic re-scoped the settled authority to Gear 2
> **Source state:** frozen; no product edits after the source-freeze regression

## Capability now real

`npm start` launches a unique isolated Windows/Electron profile by default. The child process:

- computes one direct child root beneath the canonical OS-temp profile parent;
- creates an exclusive ownership marker before subsystem startup;
- binds Electron `userData`, `sessionData`, `crashDumps`, and logs before `app.whenReady()`;
- receives a positive-allowlist environment with provider credential variables absent;
- loads only base settings plus a profile-owned override and applies an isolated overlay last;
- forces local memory, disables OpenClaw and external integrations, and guards mutable targets before writes;
- exposes profile mode and roots in Status -> Paths / Sources;
- preserves its profile root after exit.

`npm run start:normal` is the explicit owner-gated path for ignored local settings and connected personal services.

## Exact implementation surface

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

Planning/status/workflow files already modified in the worktree are not part of the implementation evidence boundary.

## TDD record

Each new behavior was introduced through a witnessed RED -> GREEN lane:

1. missing profile-policy module -> owned-root tracer green;
2. missing reload/reuse/env/lane/patch APIs -> pure policy matrix green;
3. isolated settings touched a credential getter -> safe env/overlay/persistence green;
4. tracked defaults selected live/machine paths -> portable defaults green;
5. memory writer ignored the boundary -> outside-layout refusal green;
6. setup writer ignored the boundary -> outside setup refusal green;
7. settings editor read the normal override -> profile-owned snapshot/locked fields green;
8. `main.js` lacked pre-ready authority -> real isolated settings+memory tracer green;
9. acceptance artifact resolver missing -> flag truth table green;
10. launcher missing -> env/exit/signal contract green;
11. Status omitted profile roots -> observability/renderer contract green.

## Real runtime evidence

### Disposable pre-build Electron spike

Artifact: `spikes/spike-result.json`

- 12/12 checks passed;
- valid child exit `0`;
- invalid overlapping authority exit `41` before `ready`;
- all mutable Electron paths contained;
- credential canaries absent;
- normal-path/repository manifests unchanged;
- no child residue after the spike's normal/nonzero exits.

### Real `npm start` smoke

Observed through a real Electron process and GUI capture:

- transparent pet window rendered, sprite roamed, and offline announcement appeared;
- OpenClaw, Spotify, and FreshRSS were disabled by config;
- reflection audit wrote to the isolated workspace;
- profile root:
  `C:\Users\micma\AppData\Local\Temp\virtual-pet-isolated-profiles\run-mtal80cw-454b3241d5f8b8e6f411c9c3`
- preserved root contained 39 files, including:
  - `.virtual-pet-isolated-profile.json`
  - `logs/pet-debug.log`
  - `workspace/memory/2026-08-26.md`
  - `workspace/memory/promotion-decisions.md`
  - `workspace/memory/identity-mutations.md`

The real smoke was stopped with Hermes `process.kill`, which force-killed the Node wrapper without delivering its JavaScript signal handler. Electron descendants therefore remained until the conductor killed the exact PID tree with `taskkill /PID 100760 /T /F`; subsequent scoped process verification returned `[]`. This is a test-harness caveat, not claimed as a successful graceful-exit proof. Graceful/nonzero launcher exits are covered by the real pre-build spike and signal/exit propagation contract; Mic's test card uses tray -> Quit.

## Source-freeze automated proof

All commands exited `0` at source freeze:

```text
npm run check:syntax
npm run check:contracts
npm run check:layout
npm run check:assets
npm run check:acceptance
```

Acceptance result: `30/30`.

Ordinary acceptance artifact root:
`C:\Users\micma\AppData\Local\Temp\virtual-pet-acceptance\run-mtalcpc7-2dabfd`

Tracked canonical artifact hashes remained byte-identical before and after ordinary acceptance:

```text
a0153c08d95943f8609c6ee1d0ee71d088f5b52b1b934c4384b01158bcb4d040  docs/plan/artifacts/08-acceptance-smoke.json
683b7feb8381e82688f34ea659ebed7bfa900761ab45a3b88ee53555973cd7d3  docs/plan/artifacts/08-acceptance-smoke.md
```

Additional freeze checks:

- `git diff --check`: exit `0`;
- 23 implementation files scanned for machine-specific or retired root authority: zero hits;
- unrelated deletions: zero;
- exact smoke-process residue after cleanup: zero.

## Deferred owner-gated evidence

The live-memory sentinel/hash comparison is intentionally not performed without Mic's explicit selection of a non-secret sentinel. It remains part of the Acceptance Gate, not Builder self-grading.

## Review bar

The focused reviewer must inspect the exact implementation boundary above and return one terminal verdict:

- `ACCEPT FOR MIC CHECKPOINT`; or
- `NO-GO — OWNER DECISION REQUIRED` with exact P0/P1 invariant.

The M0A correction cycle is exhausted. The reviewer must not edit source or propose an automatic correction round.
