# STATUS.md — virtual-pet

> Since `2026-08-25` (Mic's directive): AI session status updates go to THIS
> file, not `AGENTS.md`. Do not write status updates to `AGENTS.md`.
> `AGENTS.md` is static project/process authority and routes agents to the
> proportional workflow; this file alone owns current state.

## Current Deliverable
- `steam-demo-m1-product-kernel`
- Workflow State: `accepted` (`2026-08-28`; all three runs owner-accepted)
- Product Authority: `docs/plan/00-product-vision.md`
- Steam Demo Roadmap: `docs/plan/00-steam-demo-roadmap.md`
- Last Completed Deliverable: `steam-demo-m1-product-kernel` (accepted 2026-08-28)
- Active M1 Run: none; milestone M1 is terminal accepted

## Gate Status (`steam-demo-m1-product-kernel`)
- `M0 Acceptance Gate`: `accepted` (`2026-08-27`; checkpoint `74ca18f`)
- `M1 Spec Gate`: `passed` (`2026-08-27`; three exact runnable kernel runs)
- `M1 Build Gate`: `passed` (`2026-08-28`; all three runs runnable, M1 source frozen)
- `M1 Acceptance Gate`: `accepted` (`2026-08-28`; Mic reported `GO` on the final card)
- Delivery: Gear 1 Direct; dispatches `0 / 0`; correction `0 / 1`.

## Approved Product Direction (`2026-08-25`)
**A living AI companion for your desktop**, built as five reinforcing layers:

- Mind: authored local personality, optional local brain, generic agent endpoint, Hermes/OpenClaw adapters.
- Body: one authored heroine with animation, outfits, touch, text, and voice.
- Life: a self-sufficient real-time day with sleep/wake, meals, hobby/work, leisure, and wind-down.
- World: touch, food, props, activity scenes, and desktop/media context.
- Toybox: data-driven content packs that mature into DLC, community mods, then permissioned plugins.

The Steam demo container is **One Day With Her**. Normal play follows real local time; deterministic accelerated preview/test mode proves the full day.

## Current Build Outcome
**M1 Product Kernel accepted** — Mic reported `GO` on the final M1-R3 card, closing all three runs and milestone M1. One parsed-data-only pack validates all eight declarative sections, loads exactly once, and unloads to zero records; the default combined preview executes every M1 contract and passes deterministic repeat, while its invalid lane refuses 10/10 malformed inputs with pack residue `0`. Full checks and acceptance `30/30` are green with canonical hashes unchanged and the exact 17-path M1 allowlist clean. No production app/runtime integration or visible app change occurred. M2 remains unstarted and unadmitted pending its own contract and Spec Gate.

## M1-R1 Value Receipt (Accepted `2026-08-28`)

| Item | Result |
|---|---|
| Player capability now real | Run one CLI command to inspect a complete accelerated clock/agenda lifecycle with fixed anchors, a seeded flexible routine, interruptions, recovery, skip, and completion |
| Risk retired | New scheduler authority consumes injected time only; seeded selection is stable; holds have explicit priority; rejected hold input cannot partially mutate time/state |
| Working artifact | `simulation-clock.js`, `life-scheduler.js`, two checks, and `scripts/run-m1-kernel-preview.js --clock-agenda` |
| Exact Mic trial | `node scripts/run-m1-kernel-preview.js --clock-agenda --verify`, then repeat with `--fixture invalid` |
| Expected visible result | `M1-R1 CLOCK + AGENDA PASS`, 17 transitions/all seven states; invalid run ends `INVALID FIXTURES PASS (4/4 refused)` |
| Automated proof | Witnessed RED/GREEN; deterministic repeat `PASS`; invalid 4/4; `npm run check` exit `0` including M1 contracts, layout, and assets |
| Mic observation | `pass` - both PowerShell-compatible commands ran; Mic reported `Looks good!` |
| Spend | Gear 1; dispatches `0 / 0`; correction `0 / 1`; wall time/tokens not exposed |
| Remaining gap | M1-R2 Mind/World and M1-R3 Content Pack/combined source freeze |
| Cut/defer | No app, provider, save, model, pack, or polish wiring; no acceptance-matrix expansion in Run 1 |
| Recommendation | `GO accepted`; M1-R1 terminal, M1-R2 admitted under its locked contract |

## M1-R2 Value Receipt (Accepted `2026-08-28`)

| Item | Result |
|---|---|
| Player capability now real | Run one CLI command to inspect ordered stub Mind streaming, safe advisory output, explicit cancellation, and the full normalized World fact vocabulary |
| Risk retired | Mind output cannot escape the safe three-field suggestion vocabulary or claim state/file/memory/tool authority; all 17 World event types are bounded `authority=fact` envelopes with injected time/correlation identity |
| Working artifact | `mind-connector.js`, `world-interaction-policy.js`, two checks, and `scripts/run-m1-kernel-preview.js --mind-world` |
| Exact Mic trial | `node scripts/run-m1-kernel-preview.js --mind-world --verify`, then repeat with `--fixture invalid` |
| Expected visible result | `M1-R2 MIND + WORLD PASS`; three chunks, validated `acknowledge` suggestion, completed progress, `approvalRequest=null`, cancellation `lateEvents=0`, 17 World facts; invalid run ends `3/3 refused` |
| Automated proof | Witnessed RED/GREEN including scheduler-order regression; deterministic repeat `PASS`; invalid fixtures `3/3`; M1-R1 preview regression green; `npm run check` exit `0`; changed-path allowlist `PASS` |
| Mic observation | `pass` - happy owner preview ended `M1-R2 MIND + WORLD PASS`; Mic explicitly reported `GO to close M1-R2`; automated invalid fixtures remained green at 3/3 refusals |
| Spend | Gear 1; dispatches `0 / 0`; correction `0 / 1`; wall time/tokens not exposed |
| Remaining gap | M1-R3 Content Pack v1 + combined source freeze |
| Cut/defer | No provider/model/auth/approval/tool/memory/body/world mutation, app wiring, save, voice, or polish integration |
| Recommendation | `GO accepted`; M1-R2 terminal, M1-R3 admitted under its locked contract |

## M1-R3 Value Receipt (Accepted `2026-08-28`)

| Item | Result |
|---|---|
| Player capability now real | Run one CLI command to inspect the complete M1 kernel: accelerated daily lifecycle, advisory/cancellable Mind stream, 17 fact-only World events, and Content Pack v1 load/unload |
| Risk retired | Pack data is strictly bounded and non-executable: compatibility, relative paths, unique IDs, section shapes, and routine references validate before registry mutation; malformed/path/code-like inputs leave count `0` |
| Working artifact | `content-pack-runtime.js`, complete fixture `config/content-packs/m1-kernel-fixture/pack.json`, deterministic check, and default combined `scripts/run-m1-kernel-preview.js --verify` |
| Exact Mic trial | Run `node scripts/run-m1-kernel-preview.js --verify`, then repeat with `--fixture invalid` |
| Expected visible result | Happy ends `M1-R3 COMBINED KERNEL PASS` with pack load `1`, unload/residue `0`; invalid ends `INVALID M1 FIXTURES PASS (10/10 refused)` with pack residue `0` |
| Automated proof | Three witnessed RED/GREEN tracers; all R1/R2 regressions green; two fresh combined runs exit `0`; `npm run check` green; acceptance `30/30`; canonical hashes unchanged; changed-path allowlist `17/17`; `git diff --check` green |
| Mic observation | `pass` - Mic explicitly reported `GO` on the exact happy/failure card; no command transcript was pasted, while the recorded automated happy, invalid, repeat, and source-freeze evidence remained green |
| Spend | Gear 1; dispatches `0 / 0`; correction `0 / 1`; wall time/tokens not exposed |
| Remaining gap | M1 is terminal; M2 Core Day remains unstarted/unadmitted pending its own detailed contract and Spec Gate |
| Cut/defer | No app/provider/save wiring, real pack assets, discovery, player polish, public mods, DLC, or code plugins |
| Recommendation | `GO accepted`; M1-R3 and milestone M1 are terminal, with M2 source work not started |

## Workflow Reset Value Receipt

| Item | Result |
|---|---|
| Player capability now real | Future development runs must end runnable with an exact Mic trial; player-facing work cannot advance on tests/docs alone |
| Risk retired | Full Architect/Builder/Critic is no longer the default; stale rolling status was removed from `AGENTS.md`; same-family work stops after one correction |
| Working artifact | `AGENTS.md`, `docs/plan/00-development-workflow.md`, deliverable template, ADR-0024, and M0 gear/value contracts |
| Exact Mic trial | Read the Gear selector and Value Receipt sections; confirm M0A is Gear 3 while M0B/M0C are Gear 1 |
| Expected visible result | Clear 0/1/3 dispatch budgets, one-correction cap, and a required answer to "what did my money buy?" after every run |
| Automated proof | Roadmap citations `8/8`; local links `75` with `0` missing; `18` changed text files with `0` trailing-whitespace findings; authority checks `11/11`; `git diff --check` passed; no production-source changes |
| Mic observation | `pass` - Mic gave `GO` to adopt this workflow for M0 |
| Spend | Gear 1 Direct; `0` independent agent dispatches; `0` correction cycles; model token/wall-time totals not exposed |
| Remaining gap | Workflow reset accepted; current M0A architecture receipt is below |
| Cut/defer | No global skill/profile change; no production code; no commit/push; no full-loop dispatch for M0B/M0C |
| Recommendation | `GO accepted` - use this policy for M0 and review its value after the M0 checkpoints |

## M0A Architecture / Spike Value Receipt

| Item | Result |
|---|---|
| Player capability now real | None yet; this prerequisite run retired the Windows/Electron feasibility premise before product code |
| Risk retired | Proven that a pre-ready Electron child can bind user data, session data, crash dumps, and logs under one profile root; invalid overlap can stop before `ready`; credential canaries can be stripped; launcher exits without child residue |
| Working artifact | `.role-loop/steam-demo-m0a-isolated-development/plan-v2.md` and `spikes/spike-result.json` |
| Exact trial | `node .role-loop/steam-demo-m0a-isolated-development/spikes/run-electron-pre-ready-spike.js` |
| Expected result | Exit `0`; 12/12 checks true; valid child `0`; invalid child `41`; zero process residue |
| Automated proof | Spike passed 12/12; repository and normal candidate manifests unchanged; no unexpected product-source changes; v1 review recorded six blocking findings |
| Mic observation | `pass` - Mic selected Gear 2 direct build plus one fresh final review |
| Spend | 1 independent risk-review dispatch (13m44s); 1/1 correction cycle; token count not exposed |
| Remaining gap | Direct product implementation, source-freeze review, and owner app trial |
| Cut/defer | No arbitrary roots, automatic deletion, general sandbox, provider tests, model-cache behavior, packaging, canonical evidence refresh, commit, or push |
| Recommendation | `GO accepted` - build plan v2 directly; reserve the second and final M0A dispatch for source freeze |

## M0A Direct Build Value Receipt (Source Freeze)

| Item | Result |
|---|---|
| Player capability now real | `npm start` opens the real pet in a unique isolated profile; Status exposes profile/settings/log/acceptance roots; normal mode is explicit |
| Risk retired | Profile ownership and Electron paths bind before readiness; credential env is stripped; settings/memory/setup/log writers fail closed; ordinary acceptance cannot rewrite tracked evidence |
| Working artifact | `runtime-profile-policy.js`, `scripts/launch-isolated-profile.js`, guarded runtime consumers, visible Status rows, and M0A checks |
| Exact trial | `npm start` -> tray `Status` -> `Paths / Sources` -> `Run Reflection Now` -> tray `Quit` |
| Expected visible result | Pet runs offline; Profile Mode is `isolated`; every mutable root shares one temp profile; no provider prompt; quit leaves no profile process |
| Automated proof | Isolation lane green; source-freeze syntax/contracts/layout/assets green; acceptance `30/30`; canonical report hashes unchanged; machine-path scan `0`; unrelated deletions `0` |
| Mic observation | `blocked before trial` - final reviewer returned `NO-GO` |
| Spend | `2 / 2` independent dispatches spent; `1 / 1` correction cycle spent; final review found 2 P1 and 2 P2 |
| Remaining gap | P1 canonical-artifact alias bypass; P1 swallowed tagged boundary errors; owner decision on exceptional correction/review budget |
| Cut/defer | Forced-parent-kill hardening, automatic profile deletion, provider tests, model cache use, packaging, canonical evidence refresh, commit, and push |
| Recommendation | `NO-GO — OWNER DECISION REQUIRED`; do not run the acceptance card on this source freeze |

## M0A Closure Exception Receipt (Pending Verdict)

| Item | Result |
|---|---|
| Capability/risk closure | Canonical artifact aliases now require canonical intent; tagged refusals terminate isolated handling; malformed profile settings refuse; launcher lifecycle matrix expanded |
| Exact proof | `npm run check:isolation`; explicit syntax/contracts/layout/assets/acceptance source freeze |
| Automated result | All green; acceptance `30/30`; canonical hashes unchanged; machine-authority hits `0`; deletions `0` |
| Source seal | 23 files; digest `176520c81e3a0d40a3cf5544cc7a578055778116faf16c2b72fbe63766c1451b` |
| Spend | dispatch `3 / 3`; correction `2 / 2` including Mic's explicit closure exception |
| Mic observation | `pass` on proportional Build-Gate override; sentinel-backed app trial pending |
| Recommendation | `GO to Mic checkpoint`; keep the two assertion upgrades as nonblocking debt |

## M0A Mic Trial Receipt (`2026-08-27`)

| Item | Result |
|---|---|
| Core isolation | `PASS` - exact profile root, clean exit `0`, zero residue, owned marker, contained log/memory artifacts |
| Live sentinel | `PASS` - authorized Primea SOUL SHA-256 unchanged; no content printed |
| Tracked evidence | `PASS` - canonical JSON/Markdown hashes unchanged |
| Reflection proof | `PASS by automatic lane` - two contained `online_reflection_run` observations; promised manual action not discoverable |
| Integration authority | `PASS runtime / FAIL presentation` - capabilities disabled, but Spotify/FreshRSS dropdown faces say Enabled while VALUE says Disabled |
| Mic observation | `GO M0A with both UX defects logged as nonblocking debt` |
| Recommendation | `GO accepted`; M0A terminal, do not reopen for retained debt |

## Next 3 Actions
1. Preserve M1 as the accepted product-kernel baseline; do not reopen deferred wiring implicitly.
2. Begin M2 Core Day specification in a fresh project session and select its delivery gear before source edits.
3. Pass the M2 Spec Gate with one exact player-visible runtime slice and Mic checkpoint before admitting implementation.

## Open Items / Deferred
- M0A UX debt: expose/discover `Run Reflection Now`; render locked integration controls with their actual disabled value instead of a contradictory Enabled face.
- Nonblocking M0A test debt: literal absent-PID fixture and exact `profileRoot === getExpectedProfileRoot(profileId)` assertion.
- `14b` remains parked as a terminal process disposition; M0B2 is the separately admitted launch-boundary repair and may not retune 14b behavior.
- Approved [`Media Companionship Design`](docs/plan/00-media-companionship-design.md): hierarchy and lifecycle are locked; classification, Activity runtime, Watching/Listening feel, boombox, and headphones still require separate implementation contracts.
- The prior families 11-15 execution order is historical/technical backlog, not current roadmap authority.
- Public mods, code plugins, multiple companions, full dictation, broad assistant integrations, mouse tag, and 16-direction expansion are deferred by the approved roadmap.
- Cozy Home and Assistant Workday remain named future content packs after Core Day + Pool Day prove Content Pack v1.

## Changelog
- `2026-08-28`: Mic reported `GO` on the exact M1-R3 card. Run 3 and milestone M1 are terminal accepted; no command transcript was pasted, so recorded automated proof remains separately attributed. M2 remains unstarted/unadmitted.
- `2026-08-28`: M1-R3 Build Gate passed. Content Pack v1 and the combined M1 preview are source frozen; happy/repeat, 10/10 invalid refusal, full checks, acceptance `30/30`, canonical hash guard, and exact scope audit passed; no visible app change; Mic checkpoint pending.
- `2026-08-28`: Mic reported `GO to close M1-R2` after the happy owner preview passed; Run 2 accepted and M1-R3 admitted without starting source work.
- `2026-08-28`: M1-R2 Build Gate passed. Stub Mind streaming/cancellation and all 17 fact-only World events are runnable through `--mind-world`; invalid fixtures refused 3/3; full checks green; no visible app change; Mic checkpoint pending.
- `2026-08-28`: Mic passed both M1-R1 owner commands and reported `Looks good!`; Run 1 accepted and M1-R2 admitted without starting source work.
- `2026-08-28`: M1-R1 Build Gate passed. Clock/agenda preview delivered all seven lifecycle states in 17 deterministic transitions; invalid fixtures refused 4/4; `npm run check` passed; no visible app change; Mic checkpoint pending.
- `2026-08-27`: M0 terminal checkpoint committed as `74ca18f`. M1 Product Kernel admitted at Gear 1 with three vertical owner-gated runs; Spec Gate passed; implementation not started.
- `2026-08-27`: Mic scored Smol 5/5 across every quality dimension. M0C accepted `PARTIAL`; Milestone 0 terminal accepted. Smol is a future optional 16 GiB+ brain; no 8 GiB default.
- `2026-08-27`: M0C R2 Build Gate passed. No 8 GiB candidate clears grounding; Smol clears the 16 GiB technical lane. Single-purpose optional-tier owner artifact smoke-tested; zero residue; owner decision pending.
- `2026-08-27`: Mic rejected the unclear Darkstar-centric M0C trial and clarified the real target: optimized conversation on common 8 GiB minimum / 16 GiB recommended PCs. R1 withdrawn; live UI/model/pet processes stopped with zero residue; consumer R2 admitted as correction `1 / 1`.
- `2026-08-27`: M0C Build Gate passed. Exact models/tooling verified under cap; automated comparison and failure cleanup passed; blind owner UI + isolated pet running for final scores/verdict.
- `2026-08-27`: Mic locked the Media Companionship Design; ADR-0025 recorded. M0C admitted with exact host/tool/model/hash/storage/measurement/owner-test contract. No downloads or spike code started.
- `2026-08-27`: Mic gave `GO M0B2`. Isolated trail corroborated YouTube watch entry, two `local_media_stopped` exits, Idle recovery, and fresh resume sessions. M0B2 accepted.
- `2026-08-27`: Exact M0B2 owner-exception fix passed RED/GREEN, full checks, acceptance `30/30`, and unchanged canonical hashes. No reviewer dispatched; owner retest pending.
- `2026-08-27`: Mic authorized one exact M0B2 P1 exception: direct lost-playing-edge fix, full tests, no further reviewer. Broad media design remains owner-gated.
- `2026-08-27`: M0B2 correction re-review returned `STOP_FOR_MIC` with one P1 lost-playing-edge gap. Correction/review budget exhausted; incomplete correction removed; last accepted runnable source preserved.
- `2026-08-27`: M0B2 focused correction re-review dispatched against the exact three-file stop/resume delta; total Gear-2 review dispatches now 2 (initial + correction re-review), with no further budget.
- `2026-08-27`: M0B2 stable stop/resume correction source frozen. Exact RED witnessed; targeted/full checks and acceptance `30/30` green; canonical hashes unchanged; focused re-review next.
- `2026-08-27`: Added and roadmap-synced the draft Media Companionship Design. Canonical terms and proposed Watching/Listening/Bored/boombox/headphones contracts now live on disk for owner discussion instead of chat only.
- `2026-08-27`: M0B2 owner trial mismatch recorded. YouTube entry passed; pause/resume failed until focus loss because stable stop cleanup was focus-gated. Correction `1 / 1` admitted only for stop/resume; broader media ideas moved to canonical design work.
- `2026-08-27`: Post-review real `npm start` smoke launched the corrected isolated build: renderer/sensors healthy, external integrations disabled, observed writes profile-contained. App left running for Mic's playback trial.
- `2026-08-27`: M0B2 focused review returned `ACCEPT` with 0 P0/P1/P2 and no repository edits. Source freeze verified unchanged; Build Gate passed; owner playback trial pending.
- `2026-08-27`: M0B2 strict TDD build source frozen. Local-media startup/settings suppression removed only for the local GSMTC lane; targeted and full checks + acceptance `30/30` green; canonical hashes unchanged; review dispatch `1 / 1` running.
- `2026-08-27`: Mic selected `Re-scope first` after M0B parking. New Gear-2 M0B2 scope admits only isolated local-media startup/settings restoration, one focused review, and one owner entry/pause/resume trial before M0C.
- `2026-08-27`: Mic's M0B owner trial returned `PARK`: focused YouTube playback remained `Watch Behavior: none` and the pet continued Roam. The isolated log contained no media-watch events; source/tests confirm isolated mode disables local media sensing. No repair attempted; 14b terminally parked.
- `2026-08-27`: Clean checkpoint commit `637a00e` recorded the roadmap + accepted M0A. Mic selected M0B close-or-park before M0C; Gear-1 contract passed with zero dispatches and one field test.
- `2026-08-27`: Mic gave final `GO M0A with both UX defects logged as nonblocking debt`. M0A Spec/Build/Acceptance gates are terminal; M0B/M0C remain separately gated and were not started.
- `2026-08-27`: Mic ran the sentinel-backed isolated app card. Core isolation passed: exact root, clean exit, zero residue, contained automatic reflections, sentinel unchanged, canonical evidence unchanged. Two UX defects remain: missing reflection action and contradictory locked integration dropdown labels. Owner ruling pending.
- `2026-08-26`: Mic proportionally overrode the evidence-only terminal `NO-GO`: M0A Build Gate passed with 0 P0/P1; two launcher assertion upgrades logged as nonblocking debt. Sentinel-backed Mic acceptance card is next.
- `2026-08-26`: Terminal closure review returned mechanical `NO-GO` with 0 P0, 0 P1, and one residual evidence-only P2: literal absent-PID and exact-root assertions are missing, although the reviewer probe confirmed both runtime behaviors correct. Dispatch 3/3 and correction 2/2 exhausted; owner proportionality decision required.
- `2026-08-26`: Owner-exception closure source froze. All four prior findings have RED/GREEN coverage; full source-freeze suite and acceptance `30/30` passed; canonical hashes remained unchanged. Dispatch 3/3 terminal closure review is running.
- `2026-08-26`: Mic authorized one closure exception covering the exact 2 P1 + 2 P2 findings and one extra focused review. Plan v3 is bounded; M0A Build Gate moved to `iterating`; budgets are correction 2/2 and dispatch 2/3.
- `2026-08-26`: Final M0A focused review returned `NO-GO` with two P1s: canonical acceptance destination bypass via `--artifact-dir`, and swallowed tagged isolation refusals in main-process memory/diagnostics catches. Two P2 evidence/strictness gaps were also recorded. Budget 2/2 and correction 1/1 are exhausted; owner decision required.
- `2026-08-26`: M0A direct build source froze. Default isolated launch worked in a real GUI smoke; explicit regression lanes and acceptance `30/30` passed; tracked canonical evidence remained unchanged. Final focused review dispatch 2/2 is running; Acceptance remains open.
- `2026-08-26`: Mic re-scoped settled M0A authority to Gear 2. M0A Spec Gate passed for plan v2; Primea direct build authorized with one fresh final review reserved (2 total independent dispatches).
- `2026-08-26`: M0A plan v1 received `BLOCKED` with six P0/P1 findings. A disposable Windows Electron spike passed 12/12. Plan v2 consumed the one correction cycle and stopped for Mic's role/dispatch-budget decision. No production source changed.
- `2026-08-25`: Mic gave `GO` on the workflow reset owner checkpoint. Policy is active for M0; M0 Spec Gate remains `not_started`.
- `2026-08-25`: Adopted the project-only three-gear workflow (Direct/Focused/Full, budgets 0/1/3), one correction cycle, and mandatory Owner Value Contract/Value Receipt after every development run. M0A is Gear 3; M0B/M0C are Gear 1. No visible app change.
- `2026-08-25`: Mic approved the five-layer product vision and `One Day With Her` Steam-demo roadmap. Workflow pivoted from subsystem-family order to Steam Demo Milestone 0; `14b` blocked for one close-or-park attempt. No visible app change.
- `2026-08-25`: file created per Mic's directive (replaces AGENTS.md as the
  status-update location).
