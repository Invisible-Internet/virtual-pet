# Steam Demo Milestone 0: Truth Before Production

**Deliverable ID:** `steam-demo-m0-truth-before-production`
**Status:** `accepted` (Milestone 0 terminal)
**Owner:** `Mic + Primea`
**Last Updated:** `2026-08-27`
**Depends On:** [`00-steam-demo-roadmap.md`](./00-steam-demo-roadmap.md)
**Blocks:** Steam Demo Milestone 1 - Product Kernel

## Objective

Produce trustworthy evidence for the three decisions that must precede new Steam-demo production work: development/acceptance runs are isolated from live personal data, `14b` is closed or explicitly parked after one bounded attempt, and the Offline Brain spike returns a measured `VALIDATED`, `PARTIAL`, or `INVALIDATED` verdict.

This is a prerequisite umbrella, not one production implementation bundle. M0A, M0B, and M0C use separate proportional delivery gears and separate Mic checkpoints.

## In Scope

### M0A - Isolated development and acceptance

- Explicit test/demo profile root for settings, memory, logs, artifacts, and model cache.
- Fail-closed protection against test fallback into live Obsidian, OpenClaw, or Hermes memory.
- Acceptance output that is ephemeral or deterministic and leaves tracked files clean.
- Packaged-safe log locations and bounded rotation for normal always-on logs.

### M0B - `14b` close or park

- Reconcile the documented 12% -> 50% stand-chance contract with code/tests.
- Update stale acceptance wording that names retired watch lanes.
- Run one isolated, timeboxed operator field test.
- Pass: close and freeze `14b`.
- Fail: record the exact player-visible defect and park it unless the defect is a crash, destructive behavior, or major ambient obstruction.
- No broad fifth repair cycle.

### M0C - Consumer Offline Brain comparison spike

- Compare bounded Apache candidates under CPU-only 8 GiB minimum / 16 GiB recommended profiles through standalone `llama.cpp` experiments.
- Measure cold load, warm first token, streaming rate, resident memory, personality consistency, state grounding, structured output reliability, and owner conversational feel.
- Retain authored offline behavior as universal; local model remains optional and evidence-gated.
- Produce a written `VALIDATED`, `PARTIAL`, or `INVALIDATED` verdict.

## Out of Scope

- Production local-model integration.
- New offline dialogue-tree expansion.
- Mind connector production code.
- Life scheduler, touch/food, Pool Day, or Steam packaging implementation.
- Public mod/Workshop work.
- Further `14b` feature expansion beyond its one close-or-park attempt.

## Environment / Prerequisites

- Windows 11 development host.
- Existing Electron app and `npm run check` baseline.
- Approved [`00-product-vision.md`](./00-product-vision.md).
- Approved [`00-steam-demo-roadmap.md`](./00-steam-demo-roadmap.md).
- Current `14b` code and checks remain available but blocked from further broad iteration.
- Model downloads require explicit scope and storage accounting in the Architect plan.

## Gear Admission (Mandatory)

| Work item | Outcome / prohibited result | Gear | Initial independent dispatches | Mic checkpoint |
|---|---|---:|---:|---|
| M0A - isolated development and acceptance | Test/runtime work cannot mutate live personal memory, including fallback/error paths | **Gear 2 - Focused (owner re-scope after risk review/spike)** | 2 total transitional: spent risk reviewer + reserved final reviewer | Inspect fail-closed isolation evidence and approve the boundary |
| M0B `14b` disposition | One bounded field test yields `accepted/frozen` or `parked`; no fifth broad repair loop | **Gear 1 - Direct** | 0 | Run the watch test card and choose the disposition |
| M0B2 - isolated local media | Restore read-only GSMTC sensing without enabling providers, credentials, live roots, or out-of-profile writes | **Gear 2 - Focused** | 1 | Run playback entry/pause/resume in the isolated app |
| M0C - Offline Brain spike | Real measurements yield `VALIDATED`, `PARTIAL`, or `INVALIDATED`; no model-research treadmill | **Gear 1 - Direct** | 0 | Compare the candidates and judge conversational feel/latency |

M0A began Gear 3 while authority was unclear. After the independent v1 challenge and 12/12 Windows/Electron spike settled the boundary, Mic explicitly re-scoped it to Gear 2 on `2026-08-26`: Primea builds directly and one fresh focused reviewer judges source freeze. Loading `role-loop` does not promote M0B or M0C.

## Owner Value Contracts (Mandatory)

### M0A Run - isolation boundary
- Player capability or risk retired: development runs can exercise the app without touching live personal memory.
- Exact Mic trial: run the isolation summary card, inspect healthy/failed-closed states, and confirm the live sentinel is unchanged.
- Automated proof: path-authority tests, fallback/error tests, tracked-worktree evidence, and live-sentinel before/after evidence.
- Stop condition: runnable isolated profile plus one Value Receipt; one correction cycle maximum.

### M0B Run - `14b` disposition
- Player capability or risk retired: watch behavior is either accepted as calm enough or removed from the critical path with one named mismatch.
- Exact Mic trial: play focused video, observe watch/Bored behavior, and choose `accept/freeze` or `park`.
- Automated proof: targeted watch/state checks and updated acceptance wording.
- Stop condition: final disposition recorded; no additional broad iteration.

### M0C Run - Offline Brain verdict
- Player capability or risk retired: the project knows whether a ~2 GB local model can provide an acceptable out-of-box basic conversation.
- Exact Mic trial: use the same prompt set with each candidate and judge first response, voice-start delay, personality, repetition, and ten-turn consistency.
- Automated proof: model/version/hash, load time, first token, tokens/second, RAM/CPU/GPU, schema-valid output rate.
- Stop condition: measured verdict and Value Receipt; no production integration.

## Showcase Promise (Mandatory)

Mic can inspect one Milestone 0 evidence package and see all three truths without inference: test runs did not mutate live memory or tracked evidence, `14b` has a final closed/parked disposition, and the local-brain decision is backed by real latency/quality measurements rather than optimism.

## Operator Demo Script (Mandatory)

1. Record the isolated profile path, live-memory sentinel/hash evidence, and clean tracked-worktree baseline.
2. Run the approved isolated acceptance command.
3. Confirm the isolated run produced its own artifacts while live-memory evidence and tracked evidence remained unchanged.
4. Review the one timeboxed `14b` field-test result and confirm the disposition is exactly `accepted/frozen` or `parked` with a named defect.
5. Open the Offline Brain comparison report and compare candidate load time, first-token time, first-spoken-response time, tokens/second, memory, and personality/structured-output results.
6. Confirm the report ends in exactly one verdict: `VALIDATED`, `PARTIAL`, or `INVALIDATED`.

## Failure / Recovery Script (Mandatory)

1. Configure the test profile with an unavailable or invalid isolated root.
2. Confirm the run fails closed with an explicit isolation error and does not fall back to any live memory root.
3. Restore a valid isolated root and rerun the isolation probe.
4. Confirm the probe becomes healthy without modifying live memory.
5. If a model fails to load or misses latency/quality thresholds, confirm the spike records a constrained or negative verdict rather than silently promoting the model.

## Quick Operator Test Card (Mandatory)

### Preflight (2 min max)

1. Run: the Architect-defined M0 summary probe command.
2. Open: the generated Milestone 0 evidence summary.
3. Confirm start signal: `Isolation: healthy`, `14b: closed|parked`, and `Offline Brain Verdict: VALIDATED|PARTIAL|INVALIDATED` are all present.

### Happy Path (5 min max)

1. Action: inspect the profile-root row.
   - Expect: a test/demo root, never a live personal-memory path.
2. Action: inspect the live-memory and tracked-worktree evidence.
   - Expect: unchanged sentinels/hashes and no generated tracked diff.
3. Action: inspect the local-brain comparison table.
   - Expect: measured values and Mic's qualitative personality/latency judgment for each tested candidate.

### Failure + Recovery (5 min max)

1. Break it: point the summary probe at an invalid isolated profile root.
   - Expect degraded signal: explicit fail-closed isolation error.
2. Recover it: restore the valid isolated root.
   - Expect recovered signal: `Isolation: healthy`; no live-memory mutation.

### Pass / Fail Checklist

- [ ] Isolated profile proof is present.
- [ ] Live-memory and tracked-evidence proof is unchanged.
- [ ] `14b` has exactly one final disposition.
- [ ] Offline Brain measurements and verdict are present.
- [ ] Isolation fails closed and recovers.

## Acceptance Evidence Checklist (Mandatory)

- [x] Isolated profile path and ownership summary.
- [x] Before/after live-memory sentinel or hash evidence.
- [x] Before/after tracked-worktree evidence.
- [x] `14b` operator result and final disposition.
- [x] Candidate model versions, quant files, sizes, and hardware profile.
- [x] Load/latency/streaming/memory/CPU measurements.
- [x] Persona and structured-output evaluation results.
- [x] Written Offline Brain verdict.
- [x] Failure/recovery output for invalid isolation root.

## Development Run Log / Value Receipts (Mandatory)

| Work item | Player capability / risk retired | Mic observation | Independent dispatches | Correction cycles | Recommendation |
|---|---|---|---:|---:|---|
| M0A isolation | Sentinel-backed isolation accepted; UX debt retained | `GO with UX debt` | `3 / 3` | `2 / 2` | `accepted` |
| M0B `14b` disposition | `PARKED`: isolated `npm start` disables local media sensing, so active playback cannot produce a watch target | `PARK` | `0 / 0` | `0 / 1` | `closed_parked` |
| M0B2 isolated local media | Isolated media entry + YouTube stop/resume accepted | `GO M0B2` | `2 total` | `1 / 1 + owner exception` | `accepted` |
| M0C Offline Brain | No 8 GiB default; Smol accepted for optional 16 GiB+ tier | `5/5 owner score` | `0 / 0` | `1 / 1` | `accepted PARTIAL` |

Append the full workflow Value Receipt after each work item. Do not admit the next player-facing run without Mic's explicit `GO`; a risk-only prerequisite may continue only when its named boundary is proven and its receipt recommends `GO`.

## Public Interfaces / Touchpoints

Likely surfaces; exact file authority must be confirmed by Architect inspection:

- runtime settings/path resolution
- memory adapter and reflection scheduler initialization
- acceptance runner artifact paths
- normal state/watch logging
- `package.json` verification scripts
- `docs/plan/14b-event-driven-watch-behavior.md`
- standalone `spikes/` Offline Brain experiment directories
- repo-root `STATUS.md`
- `docs/plan/00-progress-tracker.md`

## Acceptance Bar

- Test and acceptance runs cannot write to live personal memory, including on fallback/error paths.
- Default verification does not modify tracked evidence artifacts.
- `14b` cannot consume another broad repair loop.
- Offline Brain claims are backed by repeatable measurements on recorded hardware.
- A failed candidate is treated as useful evidence, not repaired indefinitely.
- Production local-model integration remains forbidden until the verdict and next milestone Spec Gate.
- Each work item receives one bounded correction cycle for the same failed checkpoint. M0A was owner-re-scoped to Gear 2 after its design challenge/spike; M0B/M0C remain direct.

## Implementation Slice (Mandatory)

- M0A product implementation is source frozen on plan v2's exact surface.
- M0A plan v1 was independently blocked with six P0/P1 findings. Plan v2 plus the owner Gear-2 ruling addressed them; the one correction cycle is exhausted.
- Required Windows Electron pre-ready/launcher spike passed 12/12 with contained user/session/crash/log paths, stripped credential canaries, invalid-before-ready refusal, propagated exits, and zero process residue.
- `npm start` now uses a positive-allowlist isolated launcher; `npm run start:normal` is explicit owner-gated mode. Electron paths bind pre-ready, settings/memory/setup/log writers are profile-guarded, Status shows authority, and acceptance artifacts are ephemeral by default.
- Source-freeze commands passed: syntax, contracts, layout, assets, and acceptance `30/30`; ordinary acceptance left both tracked canonical artifact hashes unchanged.
- Mic selected the proportional Gear-2 path: Primea direct build against plan v2, then one fresh focused source-freeze review. One explicit owner closure exception raised the final M0A spend to three independent reviews and two correction cycles.
- Initial final review found two P1s: canonical artifact aliasing without canonical intent and swallowed tagged isolation refusals. It also found malformed-profile-settings and launcher-test P2 gaps.
- Owner-authorized plan v3 closed the P1s and malformed-settings P2; terminal review found 0 P0/P1 and confirmed launcher runtime behavior correct. Mic proportionally accepted the remaining launcher assertion specificity as nonblocking debt.
- Closure source freeze passed all explicit lanes and acceptance `30/30`; the sentinel-backed owner trial then passed the privacy boundary with two UX debts retained.
- M0B and M0C are Gear-1 direct runs; they require complete Owner Value Contracts and a passed Spec Gate, not separate Architect/Builder/Critic dispatches.
- M0A Spec, Build, and Acceptance gates are terminal. M0B is terminally parked; M0C remains a separately gated Gear-1 run.
- M0B is terminally parked after its one owner trial. The corrected watch policy remains in source, but the required isolated launch path disables local media sensing; any repair requires a future admitted scope rather than another 14b loop.
- Mic admitted that future scope as M0B2: a Gear-2 adjustment limited to the local read-only sensor, with all provider/live-data lanes still prohibited and one focused review reserved.

## Visible App Outcome

- `visible app/runtime change delivered and accepted`: the real pet launches isolated and runs offline; Mic's sentinel-backed trial passed with explicit UX debt retained.
- Milestone 0 is evidence and release-hygiene work. Its value is trustworthy execution and a bounded local-brain decision before player-facing production resumes.

## Acceptance Notes

- M0B terminal owner ruling on `2026-08-27`: `PARK`. Focused YouTube playback
  remained `Watch Behavior: none` while the pet roamed. The preserved run log
  contains no media-watch event, and source/tests confirm isolated mode disables
  both the local-media startup lane and `sensors.media.enabled`. Per the bounded
  close-or-park contract, no repair was attempted and 14b no longer blocks M0C.
- Mic's final ruling on `2026-08-27`: `GO M0A with both UX defects logged as nonblocking debt`. M0A is terminal and must not reopen for those debts.
- Mic's `2026-08-27` app trial passed the core boundary: exact isolated root, clean exit, zero residue, contained automatic reflections, unchanged live sentinel, and unchanged tracked evidence. `Run Reflection Now` was not discoverable; locked Spotify/FreshRSS controls visually said Enabled while their VALUE rows and runtime authority were Disabled.
- Mic explicitly chose `Re-scope M0A to Gear 2: Primea builds v2 directly, then one fresh final review` on `2026-08-26`.
- Terminal closure review returned mechanical `NO-GO` with zero P0/P1. Runtime behavior for absent PID and exact expected root passed the reviewer probe. Mic explicitly overrode Build Gate proportionally and logged literal absent-PID plus exact-root assertions as nonblocking debt.
- Mic gave `GO` on `2026-08-25` to use the proportional three-gear workflow for M0. This approves process only; M0 Spec Gate remains `not_started`.
- Roadmap direction approved by Mic on `2026-08-25`.
- Operator explicitly selected the Offline Brain spike as mandatory Milestone 0 after roadmap review.
- The live-vault write observed during the inventory run is the trigger for fail-closed isolation work.

## Iteration Log

- `2026-08-27`: Mic scored Smol 5/5 across all quality dimensions. M0C accepted `PARTIAL`; Milestone 0 terminal accepted. Smol becomes a future optional 16 GiB+ candidate; no 8 GiB default.
- `2026-08-27`: M0C R2 Build Gate passed. Two minimum candidates fit but fail grounding; Smol passes grounding and the 16 GiB CPU lane. Single-purpose owner trial smoke passed with the pet explicitly disconnected; zero residue.
- `2026-08-27`: M0C R1 owner mismatch. The pet was not model-connected and the GPU/all-layer/8K/four-slot Darkstar lane did not answer the 8 GiB/16 GiB customer question. R1 acceptance authority withdrawn; exact processes/previews closed with zero residue; one consumer-profile correction admitted.
- `2026-08-27`: M0C Build Gate passed. Pinned CUDA tool build, exact model hashes/storage, harness tests, sequential latency/schema/grounding/failure/cleanup evidence, and live blind A/B + isolated pet all passed. Acceptance pending Mic's scores/smoothness/verdict.
- `2026-08-27`: Media Companionship Design approved/locked and ADR-0025 recorded. M0C admitted at Gear 1 with pinned host/tool/model/hash/storage/measurement/owner-test contract; no downloads or spike code started.
- `2026-08-27`: Mic gave `GO M0B2`. Isolated trail corroborated 3 watch-session starts, 2 stable-stop exits with `local_media_stopped`, matching Idle recovery, and fresh resume sessions. M0B2 Acceptance Gate passed.
- `2026-08-27`: Exact M0B2 owner-exception fix passed: lost-edge/interrupted-state stable stop now clears active watch anchor/session. RED/GREEN, full checks, acceptance `30/30`, and canonical hashes green; no reviewer dispatched; retest pending.
- `2026-08-27`: Mic authorized one exact M0B2 P1 exception: direct lost-playing-edge fix, full tests, no further reviewer. Any failure returns to Mic; broad media design remains non-authorized.
- `2026-08-27`: M0B2 correction re-review returned `STOP_FOR_MIC`: an intervening degraded probe can erase the Playing edge required by the attempted stable-stop cleanup. Budget exhausted. Incomplete correction removed; last accepted sensor-restoration source preserved; owner decision required.
- `2026-08-27`: M0B2 correction source frozen. Stable stop now ends a focused watch session/anchor and resets same-media continuity; transient debounce retained. RED/GREEN, full checks, and acceptance `30/30` green; canonical hashes unchanged; focused re-review next.
- `2026-08-27`: M0B2 owner mismatch: YouTube entry passed, but stable pause remained visually/session anchored and same-media resume did not re-enter until focus loss. Runtime found 0 `local_media_stopped` events. Correction `1 / 1` limited to stop/resume; VLC/Plex/music/listening/prop ideas routed to canonical design.
- `2026-08-27`: M0B2 post-review GUI smoke passed: isolated app launched, renderer/sensors healthy, external integrations disabled, observed writes profile-contained. App left running for Mic's owner trial.
- `2026-08-27`: M0B2 focused review returned `ACCEPT`, 0 P0/P1/P2, no repository edits. Post-review freeze verification matched the target diff and HEAD. Build Gate passed; owner trial pending.
- `2026-08-27`: M0B2 source frozen after strict RED/GREEN startup-policy and settings cycles. Full checks and acceptance `30/30` pass; canonical hashes unchanged; sanitized GSMTC probe healthy; focused review dispatch `1 / 1` running.
- `2026-08-27`: Mic chose `Re-scope first` after M0B parking. M0B2 admitted a narrow Gear-2 repair: allow local Windows media sensing in isolated mode, preserve all provider/credential/live-root prohibitions, then run one focused review and owner playback retest. M0C remains blocked.
- `2026-08-27`: M0B owner trial returned `PARK`. Focused, playing YouTube produced `Watch Behavior: none`; the pet kept roaming. Screenshot, 856-line isolated log (`0` media-watch events), source, and isolation contract checks agree that default isolated mode disables local media sensing. 14b closed as parked with no repair.
- `2026-08-27`: Mic selected M0B before M0C. Gear-1 Owner Value Contract admitted one exact ramp/test/docs correction and one isolated close-or-park field test; zero dispatches, no fifth broad repair loop.
- `2026-08-27`: M0A Acceptance Gate passed by Mic: GO with UX debt. Missing reflection action, contradictory locked integration labels, and two launcher assertion upgrades remain debt; M0B/M0C did not start.
- `2026-08-27`: Sentinel-backed Mic trial completed. Catastrophic/privacy boundary passed; two owner-visible shell/settings defects recorded. Acceptance owner ruling pending; Primea recommends GO with debt rather than reopening isolation implementation.
- `2026-08-26`: Mic passed M0A Build Gate by proportional owner override: 0 P0/P1, runtime correct, one evidence-only launcher-test P2 recorded as debt. Sentinel-backed app acceptance card admitted.
- `2026-08-26`: Terminal closure review closed both P1s and malformed-settings P2, found launcher behavior correct, but returned `NO-GO` for one residual test-specificity P2. Budgets exhausted; owner proportionality decision required.
- `2026-08-26`: Plan-v3 closure completed with RED/GREEN coverage for all prior 2 P1 + 2 P2 findings. Isolation and full source-freeze lanes passed; acceptance `30/30`; canonical hashes unchanged. Dispatch 3/3 terminal review started.
- `2026-08-26`: Mic authorized one bounded closure exception: fix all 2 P1 + 2 P2 findings, rerun source freeze, and spend dispatch 3/3 on one extra focused review. Plan v3 is the exact closure boundary; no further automatic correction exists.
- `2026-08-26`: Final focused review returned `NO-GO` with two P1 fail-closed gaps and two P2 coverage/strictness gaps. Forced-parent-kill residue classified non-blocking. Source digest remained frozen; owner decision required.
- `2026-08-26`: M0A direct build source froze. Real isolated GUI smoke succeeded; explicit regressions and acceptance `30/30` passed; ordinary acceptance left tracked canonical artifacts unchanged. Final focused review dispatch 2/2 started.
- `2026-08-26`: Mic re-scoped settled M0A authority to Gear 2, passed the M0A Spec Gate, and authorized Primea's direct plan-v2 build with one fresh final review reserved.
- `2026-08-26`: M0A v1 risk review returned `BLOCKED` with six findings. The required Windows Electron spike passed 12/12. Plan v2 consumed the one correction cycle and stopped for Mic's budget/re-scope ruling; no product source changed.
- `2026-08-25`: Owner workflow checkpoint passed; three-gear policy is active for M0.
- `2026-08-25`: Proportional workflow adopted. M0A classified Gear 3; M0B and M0C classified Gear 1. One correction cycle per work item.
- `2026-08-25`: Milestone 0 specification created from the approved `One Day With Her` roadmap. No implementation authorized.

## Gate Status

- `M0A Spec Gate`: `passed` (`2026-08-26`)
- `M0 umbrella Spec Gate`: `passed`
- `M0 umbrella Acceptance Gate`: `accepted` (`2026-08-27`)
- `M0A Build Gate`: `passed_by_owner_override` (`2026-08-26`)
- `M0A Acceptance Gate`: `accepted` (`2026-08-27`)
- `M0B Spec Gate`: `passed` (`2026-08-27`; one close-or-park run)
- `M0B Build Gate`: `passed` (`2026-08-27`; checks + acceptance `30/30`)
- `M0B Acceptance Gate`: `parked` (`2026-08-27`; terminal owner disposition)
- `M0B2 Spec Gate`: `passed` (`2026-08-27`; Gear-2 boundary target fixed)
- `M0B2 Build Gate`: `passed_by_owner_exception` (`2026-08-27`)
- `M0B2 Acceptance Gate`: `accepted` (`2026-08-27`; `GO M0B2`)
- `M0C Spec Gate`: `passed` (`2026-08-27`; consumer R2)
- `M0C Build Gate`: `passed` (`2026-08-27`; CPU evidence + owner artifact)
- `M0C Acceptance Gate`: `accepted` (`PARTIAL`; owner 5/5)
- `Overall`: `accepted`

## Change Log

- `2026-08-27`: M0C accepted `PARTIAL`; Milestone 0 terminal accepted; M1 unblocked.
- `2026-08-27`: M0C R2 Build Gate passed; no 8 GiB default validated; Smol optional 16 GiB owner decision pending.
- `2026-08-27`: Withdrew M0C R1 from acceptance and re-baselined around CPU-only 8 GiB minimum / 16 GiB recommended systems.
- `2026-08-27`: M0C Build Gate passed; blind owner comparison live; terminal verdict pending.
- `2026-08-27`: Approved Media Companionship Design and admitted M0C bounded comparison; execution not started.
- `2026-08-27`: M0B2 accepted by Mic with corroborated runtime pause/resume lifecycle; next order decision is media-design review versus M0C admission.
- `2026-08-27`: Exact owner-exception source freeze passed full proof without another reviewer; owner retest ready.
- `2026-08-27`: Mic authorized one exact P1 exception with full tests and no further reviewer.
- `2026-08-27`: M0B2 correction re-review returned `STOP_FOR_MIC`; budget exhausted, provisional correction removed, owner decision required.
- `2026-08-27`: M0B2 focused correction re-review dispatched; initial + re-review total 2, with correction/review budget now exhausted.
- `2026-08-27`: M0B2 correction source frozen with stable stop/session cleanup and same-media resume continuity; focused re-review pending.
- `2026-08-27`: M0B2 owner mismatch admitted one bounded stable stop/resume correction; broader media companionship behavior moved to canonical design scope.
- `2026-08-27`: M0B2 focused reviewer accepted the frozen source with 0 findings; Build Gate passed and owner playback trial is ready.
- `2026-08-27`: M0B2 minimal source freeze completed with RED/GREEN proof, full green verification, unchanged canonical evidence, and focused review dispatch `1 / 1`.
- `2026-08-27`: Added M0B2 after Mic explicitly re-scoped: restore isolated local-media sensing under Gear 2 without reopening 14b behavior or external/live authority.
- `2026-08-27`: M0B closed as `parked` after the isolated owner trial proved active media cannot reach the watch lane because isolated mode disables local media sensing. No repair attempted; M0C awaits separate admission.
- `2026-08-25`: File created; M0A/M0B/M0C scope and owner-facing evidence contract drafted.
