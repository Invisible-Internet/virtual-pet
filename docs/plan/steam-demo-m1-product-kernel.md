# Steam Demo Milestone 1: Product Kernel

**Deliverable ID:** `steam-demo-m1-product-kernel`
**Status:** `accepted` (`2026-08-28`; all three runs owner-accepted)
**Owner:** `Mic + Primea`
**Last Updated:** `2026-08-28`
**Depends On:** accepted [`steam-demo-m0-truth-before-production`](./steam-demo-m0-truth-before-production.md)
**Unlocks:** Steam Demo Milestone 2 - Core Day specification

## Objective

Create only the small authority boundaries required for `One Day With Her`: deterministic time and daily agenda policy, a provider-independent Mind contract, normalized World interaction facts, and a data-only Content Pack v1 loader. Prove them through one inspectable kernel preview. Do not refactor the app or build a general game framework.

## In Scope

### Simulation clock

- Real local wall clock in normal mode through one injected time source.
- Deterministic accelerated clock in preview/test mode.
- Explicit pause, resume, rate, and manual advance behavior.
- Snapshot output that identifies mode, current simulated time, rate, and pause state.
- No scheduler or M1 policy reads raw wall time behind the clock.

### Life scheduler

- Build one daily agenda from fixed anchors and flexible routine pools.
- Routine lifecycle: `planned`, `active`, `interrupted`, `resumed`, `adapted`, `skipped`, `completed`.
- Soft priority facts for user interaction, agent work, media context, and safety holds.
- One injected daily seed; no constant random reselection.
- Deterministic interruption, resume/adapt/skip, and completion decisions.
- One-minute accelerated synthetic agenda that visibly proves the lifecycle.

### Mind connector contract

- Provider-independent health/capabilities snapshot.
- Stable conversation identity.
- Conversation send, stream, and cancel contract.
- Optional run progress, approval request, and model/provider metadata fields.
- Validated `{ speech, emotion, suggestedIntent }` suggestions.
- Deterministic local stub only; suggestions remain advisory and cannot mutate state, files, memory, or tools.

### World interaction event

- Normalize fact-only events for:
  - touch gesture;
  - pickup, drag, and release;
  - item held, offered, dropped, picked up, and consumed;
  - activity prop available, entered, and exited;
  - media, music, and context signals;
  - routine interruption and resume.
- Shared bounded metadata envelope with injected timestamp/correlation identity.
- Invalid types/payloads fail explicitly; no direct body/world mutation.

### Content Pack v1

- Data-only manifest metadata, version, and compatibility.
- Declarative sections for outfits, props/anchors, animation/state bindings, food/items, routine templates, dialogue/persona fragments, and voice/TTS metadata.
- One synthetic first-party fixture pack.
- Validate, load, snapshot, and unload with zero retained records.
- Path-like values remain relative/contained; no script, module, command, URL execution, or arbitrary code.

### Combined kernel preview

- One dependency-free CLI that can run each checkpoint or the complete kernel preview.
- Human-readable timeline plus bounded JSON summary.
- Exit nonzero on contract failure and leave no process/file residue.

## Out of Scope

- `main.js`, preload, renderer, tray, Status, or production-runtime wiring.
- Player-visible Core Day behavior, animation, schedules, save data, touch/food, or Pool Day content.
- Real Hermes, OpenClaw, local-model, cloud-provider, authenticated endpoint, approval, tool, or memory integration.
- SmolLM3 packaging, downloading, runtime lifecycle, or hardware detection.
- Real TTS, dictation, or voice playback.
- Arbitrary-code content packs, public mods, Workshop, DLC, or plugin sandboxing.
- General ECS, game engine, dependency injection framework, event bus rewrite, or `main.js` refactor.
- Migration of existing `Date.now()` call sites outside the new M1 clock/scheduler boundary.
- Modification of the existing author-trusted `extension-pack-registry.js`; Content Pack v1 is a separate data-only contract.
- New npm dependencies.
- Commit, push, publication, or production mutation during an implementation run unless Mic separately requests it.

## Environment / Prerequisites

- Windows 11 and the existing CommonJS/Electron repository.
- Accepted M0 isolated default launch remains unchanged.
- Existing event/intent/suggestion authority in [`03-pet-core-events-intents-suggestions.md`](./03-pet-core-events-intents-suggestions.md) remains authoritative: events are facts, intents request work, suggestions are advisory.
- Existing code-plugin/extension registry remains untouched and must not be confused with Content Pack v1.
- `npm run check` is green at admission checkpoint `74ca18f`.
- No live providers, personal memory, credentials, or model process are needed.

## Gear Admission (Mandatory)

- Player-visible outcome or risk retired: the project gains a small deterministic kernel that can execute a synthetic day, stream a stub Mind response, normalize World facts, and load/unload declarative content without touching the production monolith.
- Where Mic will see/play/inspect it: `node scripts/run-m1-kernel-preview.js --verify` prints the timeline, Mind stream, World facts, pack lifecycle, and bounded summary.
- Consequence tier and named prohibited result: Tier B recoverable correctness; prohibited result is hidden production wiring, raw-time escape inside the new scheduler, advisory Mind output gaining authority, code execution from content data, or framework/monolith expansion.
- Delivery gear: Gear 1 Direct.
- Maximum independent agent dispatches: 0.
- Mic checkpoint: run and inspect each checkpoint preview; final M1 GO only after the combined preview and failure/recovery card pass.
- Stop condition: all five contracts have deterministic checks and the combined preview passes; no production integration begins.

## Run Sequence And Circuit Breaker

M1 has three development runs. Each leaves the repository runnable and stops for Mic before the next run.

- Run 1: Simulation clock + Life scheduler.
- Run 2: Stub Mind connector + World event normalization.
- Run 3: Content Pack v1 + combined kernel preview/source freeze.
- Dispatch budget: `0 / 0` for every run.
- Correction budget: one bounded correction for the same failed checkpoint/finding family across M1.
- If a checkpoint requires `main.js`/renderer/provider wiring to prove itself, stop and re-scope rather than landing provisional integration.
- If Content Pack v1 needs executable code, stop; that belongs to a later permissioned-plugin architecture.

## Owner Value Contract - Run 1: Clock + Agenda (Mandatory)

- Run ID: `M1-R1`
- Player capability or risk retired: a deterministic injected clock can drive a complete one-minute synthetic agenda with stable daily selection and all routine lifecycle outcomes.
- Exact launch path: `node scripts/run-m1-kernel-preview.js --clock-agenda --verify`
- Exact player actions: run the command and read the ordered simulated-time timeline.
- Expected visible result: normal/preview clock snapshots, pause/resume proof, stable daily seed, and a 60-second agenda showing `planned -> active -> interrupted -> resumed/adapted/skipped -> completed` outcomes.
- Automated non-human proof: `node scripts/check-simulation-clock.js`, `node scripts/check-life-scheduler.js`, syntax checks, and deterministic repeat output.
- Allowed edit surface: `simulation-clock.js`, `life-scheduler.js`, `scripts/check-simulation-clock.js`, `scripts/check-life-scheduler.js`, `scripts/run-m1-kernel-preview.js`, `package.json`, and M1/status docs.
- Selected gear and dispatch budget: Gear 1 Direct; 0 dispatches.
- Stop condition: clock/scheduler checks and preview green; no Mind/World/pack implementation starts before Mic GO.

## Owner Value Contract - Run 2: Mind + World (Mandatory)

- Run ID: `M1-R2`
- Player capability or risk retired: a provider-independent stub can stream a bounded response/suggestion while normalized World events remain fact-only and non-authoritative.
- Exact launch path: `node scripts/run-m1-kernel-preview.js --mind-world --verify`
- Exact player actions: run the command; inspect stream chunks, final suggestion, cancellation result, and normalized event table.
- Expected visible result: stable conversation ID, ordered chunks, one validated suggestion, explicit cancel/progress behavior, normalized facts, and explicit invalid-event refusal.
- Automated non-human proof: `node scripts/check-mind-connector.js`, `node scripts/check-world-interaction-policy.js`, syntax checks, advisory-output rejection tests, deterministic repeat output.
- Allowed edit surface: `mind-connector.js`, `world-interaction-policy.js`, their two check scripts, the preview script, `package.json`, and M1/status docs.
- Selected gear and dispatch budget: Gear 1 Direct; 0 dispatches.
- Stop condition: Mind/World checks and preview green; no real provider or app wiring; stop for Mic GO.

## Owner Value Contract - Run 3: Pack + Combined Kernel (Mandatory)

- Run ID: `M1-R3`
- Player capability or risk retired: a data-only content pack loads/unloads cleanly and all M1 contracts execute together as one inspectable kernel.
- Exact launch path: `node scripts/run-m1-kernel-preview.js --verify`
- Exact player actions: run the command; inspect pack metadata/sections, load/unload counts, full agenda, Mind stream, World facts, and terminal summary.
- Expected visible result: one valid synthetic pack loads, snapshot count becomes one, unload returns count to zero, invalid/path/code-like fixtures refuse, and the combined preview exits 0.
- Automated non-human proof: `node scripts/check-content-pack-runtime.js`, every M1 check, `npm run check`, `npm run check:acceptance`, unchanged canonical acceptance hashes, and `git diff --check`.
- Allowed edit surface: `content-pack-runtime.js`, `config/content-packs/m1-kernel-fixture/pack.json`, `scripts/check-content-pack-runtime.js`, combined preview, `package.json`, and M1/status docs.
- Selected gear and dispatch budget: Gear 1 Direct; 0 dispatches.
- Stop condition: M1 source freeze and combined preview green; Mic gives terminal GO or exact mismatch; M2 remains unstarted.

## Showcase Promise (Mandatory)

Mic can run one command and watch a complete miniature kernel execute in under one minute of wall time: deterministic game time advances, routines transition through interruption/recovery, a stub Mind streams character text and a safe intent suggestion, normalized World interactions appear as facts, and a declarative content pack loads then leaves no residue.

This is an inspectable prerequisite artifact, not player-facing polish. No visible app/runtime change is promised in M1.

## Operator Demo Script (Mandatory)

1. Confirm checkpoint `74ca18f`, clean worktree, and zero M1 preview process residue.
2. Run `node scripts/run-m1-kernel-preview.js --verify`.
3. Inspect the clock header: `mode=preview`, `rate`, `paused=false`, deterministic start time.
4. Inspect the one-minute agenda lifecycle and stable daily seed.
5. Inspect the stub Mind stream, final validated suggestion, and cancellation proof.
6. Inspect normalized World event examples and invalid-event refusal.
7. Inspect Content Pack v1 load count `1`, normalized sections, unload count `0`, and invalid/path/code-like refusals.
8. Confirm terminal summary says every M1 contract passed and process exits `0`.

## Failure / Recovery Script (Mandatory)

1. Run the preview/check fixtures that provide invalid clock rate/time, malformed agenda entries, invalid Mind suggestion vocabulary, invalid World event type, malformed pack compatibility, path traversal, and code-like pack fields.
2. Confirm every invalid input returns an explicit bounded error and does not silently default into authority.
3. Confirm a cancelled stub conversation stops further chunks and cannot emit a post-cancel suggestion.
4. Confirm invalid pack load leaves registry count `0`.
5. Restore the valid fixture and rerun `node scripts/run-m1-kernel-preview.js --verify`.
6. Confirm recovery exits `0` with pack count returning to `0` after unload.

## Quick Operator Test Card (Mandatory)

### Preflight (2 min max)

1. Run: `git status --short --branch`
2. Run: `node scripts/run-m1-kernel-preview.js --verify`
3. Confirm start signal: `M1 KERNEL PREVIEW` and `mode=preview`.

### Happy Path (5 min max)

1. Action: read the clock/agenda section.
   - Expect: 60-second deterministic timeline and stable daily seed.
2. Action: read the Mind/World section.
   - Expect: ordered stream chunks, safe suggestion, cancel proof, and normalized fact-only events.
3. Action: read the Content Pack section.
   - Expect: valid pack count `1`, all declarative section summaries, unload count `0`.
4. Action: read the terminal summary.
   - Expect: all contract checks `PASS`, process exit `0`.

### Failure + Recovery (5 min max)

1. Break it: run `node scripts/run-m1-kernel-preview.js --verify --fixture invalid`.
   - Expect degraded signal: explicit invalid-input refusals, pack count remains `0`, summary says `INVALID FIXTURES PASS`, and the verification harness exits `0` because every prohibited input was correctly refused.
2. Recover it: rerun without `--fixture invalid`.
   - Expect recovered signal: complete preview `PASS`, unload count `0`, exit `0`.

### Pass / Fail Checklist

- [ ] Clock/agenda timeline is deterministic and complete.
- [ ] Mind output is streamed, validated, advisory, and cancellable.
- [ ] World events are normalized facts with explicit invalid refusal.
- [ ] Content pack loads/unloads with zero residue and no code authority.
- [ ] Failure/recovery fixture is explicit and repeatable.
- [ ] Combined summary exits `0`.

## Acceptance Evidence Checklist (Mandatory)

- [x] `simulation-clock.js` and deterministic check output.
- [x] `life-scheduler.js` and one-minute agenda output.
- [x] `mind-connector.js` stream/cancel/suggestion output.
- [x] `world-interaction-policy.js` normalization/refusal output.
- [x] `content-pack-runtime.js` load/unload/refusal output.
- [x] Valid synthetic pack manifest and compatibility summary.
- [x] Every M1 module in `check:syntax`; every M1 check in `check:contracts`.
- [x] `npm run check` green.
- [x] `npm run check:acceptance` green with canonical acceptance hashes unchanged.
- [x] `git diff --check` green and zero unexpected deletions/residue.
- [x] Run 1, Run 2, and Run 3 Value Receipts with Mic observations.

## Development Run Log / Value Receipts (Mandatory)

### Run 1 - Clock + Agenda

| Item | Result |
|---|---|
| Player capability now real | One command now runs an inspectable one-minute miniature day from an accelerated clock; all planned routines reach an explicit terminal outcome |
| Risk retired | Clock time is injected; daily pool selection is seed-stable; user/agent/media/safety holds resolve by explicit soft priority; invalid hold input cannot partially advance scheduler authority |
| Working artifact | `simulation-clock.js`, `life-scheduler.js`, their two deterministic checks, and `scripts/run-m1-kernel-preview.js --clock-agenda` |
| Exact Mic trial | Happy path: `node scripts/run-m1-kernel-preview.js --clock-agenda --verify`; failure path: append `--fixture invalid` |
| Expected visible result | 60-second timeline covers `planned`, `active`, `interrupted`, `resumed`, `adapted`, `skipped`, and `completed`; invalid run refuses 4/4 fixtures |
| Automated proof | Witnessed RED/GREEN checks; preview `PASS` with 17 transitions and deterministic repeat; invalid fixtures `4/4 refused`; `npm run check` exit `0` including M1 syntax/contracts, layout, and 15-state asset validation |
| Mic observation | `pass` - Mic ran the PowerShell-compatible happy and invalid-fixture commands and reported `Looks good!` |
| Spend | Gear 1; dispatches `0 / 0`; correction `0 / 1` |
| Remaining gap | Mind/World, Content Pack, combined source freeze |
| Cut/defer | No app/provider/save/polish wiring; no acceptance-matrix expansion until the M1 source-freeze run |
| Recommendation | `GO accepted`; M1-R1 is terminal and M1-R2 is admitted under the locked Run 2 contract |

### Run 2 - Mind + World

| Item | Result |
|---|---|
| Player capability now real | One command now streams a deterministic stub response, exposes safe advisory emotion/intent output and progress metadata, cancels without late output, and prints the complete normalized World fact vocabulary |
| Risk retired | Mind output is closed to the safe `{ speech, emotion, suggestedIntent }` vocabulary and declares no state/file/memory/tool authority; all 17 World event types normalize to bounded `authority=fact` envelopes with injected time/correlation identity |
| Working artifact | `mind-connector.js`, `world-interaction-policy.js`, their two deterministic checks, and `scripts/run-m1-kernel-preview.js --mind-world` |
| Exact Mic trial | Happy path: `node scripts/run-m1-kernel-preview.js --mind-world --verify`; failure path: append `--fixture invalid` |
| Expected visible result | Three ordered stream chunks reconstruct the final speech; progress completes; approval is `null`; cancellation reports `lateEvents=0`; 17 fact-only World rows print; invalid run refuses 3/3 fixtures |
| Automated proof | Witnessed RED/GREEN for health/stream/cancel/validation/scheduler-order and World envelope/vocabulary/refusal behavior; deterministic repeat `PASS`; invalid fixtures `3/3 refused`; M1-R1 preview regression remains green; `npm run check` exits `0` including syntax, contracts, layout, and assets |
| Mic observation | `pass` - Mic ran the happy owner preview, observed `M1-R2 MIND + WORLD PASS`, and explicitly reported `GO to close M1-R2`; the separate automated invalid-fixture lane remained green at 3/3 refusals |
| Spend | Gear 1; dispatches `0 / 0`; correction `0 / 1` |
| Remaining gap | Content Pack + combined source freeze |
| Cut/defer | No real provider, model, authenticated endpoint, approval, tool, memory, body/world mutation, app wiring, save, or polish work |
| Recommendation | `GO accepted`; M1-R2 is terminal and M1-R3 is admitted under the locked Run 3 contract |

#### M1-R2 Mic Test Card

1. Run `node scripts/run-m1-kernel-preview.js --mind-world --verify`.
   - Expect `M1-R2 MIND + WORLD PASS`.
   - Confirm three ordered chunks form the final speech, `suggestedIntent=acknowledge`, `authority=advisory`, `approvalRequest=null`, and cancellation says `lateEvents=0`.
   - Confirm `WORLD FACTS count=17` and every row says `authority=fact`.
2. Run `node scripts/run-m1-kernel-preview.js --mind-world --verify --fixture invalid`.
   - Expect the unsafe Mind intent, unknown World type, and malformed World payload to be refused.
   - Confirm the final line says `INVALID MIND/WORLD FIXTURES PASS (3/3 refused)`.
3. Report `GO`, `CORRECT` with the exact mismatch, or `RE-SCOPE / STOP`. No cleanup is required; the preview writes no files and starts no child process.

### Run 3 - Pack + Combined Kernel

**Admission:** `2026-08-28` after Mic accepted M1-R2.
**Build Gate:** `passed` (`2026-08-28`; source frozen).
**Acceptance:** `accepted` (`2026-08-28`; Mic reported `GO` on the exact two-command card).

| Item | Result |
|---|---|
| Player capability now real | One command now executes the complete M1 kernel: accelerated clock/agenda, cancellable advisory Mind stream, 17 fact-only World events, and a declarative pack that loads once and unloads to zero records |
| Risk retired | Content Pack v1 strictly validates eight bounded data sections, compatibility, contained relative asset paths, unique IDs, and routine references; unknown/code-bearing fields fail closed and cannot become executable authority |
| Working artifact | `content-pack-runtime.js`, `config/content-packs/m1-kernel-fixture/pack.json`, `scripts/check-content-pack-runtime.js`, and the default combined mode in `scripts/run-m1-kernel-preview.js` |
| Exact Mic trial | Happy path: `node scripts/run-m1-kernel-preview.js --verify`; failure path: append `--fixture invalid` |
| Expected visible result | Happy run ends `M1-R3 COMBINED KERNEL PASS` with all five checks and deterministic repeat `PASS`, pack load count `1`, unload/residue `0`; invalid run refuses `10/10` and reports pack residue `0` |
| Automated proof | Witnessed missing-module RED, validator RED, and combined-mode RED; targeted pack check green; all R1/R2 happy+invalid regressions green; combined happy/invalid green; two fresh combined processes exit `0`; `npm run check` green; acceptance `30/30`; canonical artifact hashes unchanged; changed-path allowlist `17/17`; `git diff --check` green |
| Mic observation | `pass` - Mic explicitly reported `GO` on the exact happy/failure card; no command transcript was pasted, while the previously recorded automated happy, invalid, repeat, and source-freeze evidence remained green |
| Spend | Gear 1; dispatches `0 / 0`; correction `0 / 1` |
| Remaining gap | M1 is terminal; the next player-visible capability is M2 Core Day, which remains unstarted and unadmitted pending its own specification and Spec Gate |
| Cut/defer | No player-facing polish, production/app/provider/save wiring, pack discovery, real assets, public mods, DLC, or code plugins |
| Recommendation | `GO accepted`; M1-R3 and milestone M1 are terminal, with M2 source work not started |

#### M1-R3 Mic Test Card

1. Run `node scripts/run-m1-kernel-preview.js --verify`.
   - Expect the header `mode=combined checkpoint=M1-R3`.
   - Confirm the clock/agenda reaches all seven lifecycle states in 17 transitions, Mind emits three chunks with `authority=advisory`, and World prints 17 `authority=fact` rows.
   - Confirm Content Pack v1 shows all eight sections, `load count=1`, `unload count=0`, `residue=0`, and the final line `M1-R3 COMBINED KERNEL PASS`.
2. Run `node scripts/run-m1-kernel-preview.js --verify --fixture invalid`.
   - Expect 10 explicit refusals including malformed pack compatibility, pack path traversal, and a code-like `script` field.
   - Confirm `PACK RESIDUE count=0` and the final line `INVALID M1 FIXTURES PASS (10/10 refused)`.
3. Report `GO`, `CORRECT` with the exact mismatch, or `RE-SCOPE / STOP`. No cleanup is required; the preview writes no files and starts no child process.

## Public Interfaces / Touchpoints

### New product modules

- `simulation-clock.js`
- `life-scheduler.js`
- `mind-connector.js`
- `world-interaction-policy.js`
- `content-pack-runtime.js`

### New checks and preview

- `scripts/check-simulation-clock.js`
- `scripts/check-life-scheduler.js`
- `scripts/check-mind-connector.js`
- `scripts/check-world-interaction-policy.js`
- `scripts/check-content-pack-runtime.js`
- `scripts/run-m1-kernel-preview.js`

### Data fixture

- `config/content-packs/m1-kernel-fixture/pack.json`

### Existing files allowed to change

- `package.json` only to add new M1 modules/checks/preview to existing lanes.
- This deliverable, `docs/plan/00-progress-tracker.md`, repo-root `STATUS.md`, and roadmap navigation link.

### Explicitly prohibited existing product files

- `main.js`
- `preload.js`
- `renderer.js`
- existing runtime/provider/memory/state/extension modules
- existing settings, persona, state catalog, and player data

## Contract Rules

- CommonJS, ASCII, deterministic policy-first modules.
- Inject time, seed/randomness, correlation IDs, and stream scheduling explicitly.
- Unknown fields may be ignored only where compatibility says so; invalid required fields fail explicitly.
- Events are facts; intents request work; Mind suggestions are advisory.
- No M1 module directly mutates body/world state, files outside pack discovery, live memory, credentials, or tools.
- Content packs are parsed data, never `require()`/`import()`/`eval()`/`Function()`/shell commands.
- Pack load/unload is idempotent and snapshot output is cloned/bounded.
- Preview fixtures own and clean any temporary state they create.

## Acceptance Bar

- Every roadmap-required contract has a deterministic check.
- Accelerated clock executes the one-minute synthetic agenda and proves pause/resume/injection.
- Life scheduler produces stable daily selection and explicit lifecycle/priority outcomes.
- Stub Mind streams a response, validates one safe suggestion, and cancels without late output.
- World interaction normalizer covers every required vocabulary family and refuses invalid input.
- Minimal Content Pack v1 loads, snapshots, unloads, and leaves zero records; malformed/traversal/code-like fixtures fail closed.
- Combined preview is readable, deterministic, repeatable, and exits `0` twice from clean state.
- `npm run check`, required source-freeze acceptance lane, and diff/residue checks pass.
- No prohibited existing product file or dependency changed.
- Mic accepts all three checkpoint receipts.

## Implementation Slice (Mandatory)

- Run 1 clock/agenda kernel implemented at the admitted pure/new-module boundary.
- `simulation-clock.js` owns injected normal time plus deterministic preview rate, pause/resume, and manual advance.
- `life-scheduler.js` owns seed-stable daily agenda construction, fixed/flexible selection, soft-priority holds, lifecycle transitions, and cloned snapshots.
- Two deterministic checks are wired into syntax/contracts; the preview supplies human-readable timeline, bounded summary, repeat proof, and invalid fixtures.
- Run 2 Mind/World kernel is implemented at the same pure/new-module boundary.
- `mind-connector.js` owns deterministic health/capabilities, stable conversation identity, injected ordered streaming, cancellation, bounded progress/provider metadata, and strict advisory suggestion validation.
- `world-interaction-policy.js` owns 17 bounded fact-only event schemas with injected timestamps/correlation IDs and explicit type/payload refusal.
- The preview now supports `--mind-world`, deterministic repeat, a readable 17-row fact table, cancellation with zero late events, and three invalid fixtures.
- Run 3 Content Pack v1 is implemented as parsed data only, separate from the existing author-trusted extension registry.
- The validator owns strict schema/compatibility checks, eight bounded declarative sections, contained relative asset paths, unique IDs, cross-section routine references, clone-safe snapshots, and idempotent load/unload.
- The default preview mode now executes every M1 contract together, verifies a deterministic repeat, prints bounded summaries, and refuses 10 invalid fixtures with pack count remaining zero.
- Visible app/runtime change delivered: none; the inspectable CLI prerequisite artifacts are real, while production app integration remains explicitly deferred to M2/M3.

## Visible App Outcome

- No visible app change is promised or delivered by M1-R1, M1-R2, or M1-R3.
- The delivered owner-visible artifact is now one combined deterministic kernel preview; actual heroine daily-life visibility begins in M2 Core Day and connected conversation remains later M3 work.

## Acceptance Notes

- M1-R3 and milestone M1 are terminal accepted on Mic's explicit `GO` (`2026-08-28`). Mic did not paste command output in the acceptance turn; automated happy, failure, deterministic-repeat, full-check, acceptance, hash, and scope evidence retains its recorded provenance.
- M0 is terminal at checkpoint `74ca18f`.
- SmolLM3 remains future optional 16 GiB+ Mind work; M1 uses a deterministic stub only.
- Existing extension packs are author-trusted code-plugin history. Content Pack v1 is intentionally separate and data-only.
- The roadmap says no player-facing polish is required in M1; owner visibility is supplied by the combined preview artifact.

## Iteration Log

- `2026-08-28`: Mic reported `GO` on the exact M1-R3 two-command card. Run 3 and milestone M1 are terminal accepted; the receipt preserves that no command transcript was pasted and keeps the previously recorded automated proof separate. M2 remains unstarted and unadmitted.
- `2026-08-28`: M1-R3 Build Gate passed direct with three witnessed RED/GREEN tracers. Content Pack v1 validates all eight declarative sections, compatibility, contained paths, unique IDs, and routine references; executable fields fail closed. The combined happy preview and 10/10 invalid refusal lane pass, accepted R1/R2 modes remain green, full checks and acceptance `30/30` pass with canonical hashes unchanged, and the exact 17-path allowlist is clean. No app/runtime integration or visible app change; Mic checkpoint pending and M2 remains unstarted.
- `2026-08-28`: Mic ran the M1-R2 happy owner preview and reported `GO to close M1-R2`. Run 2 is terminal accepted on that owner ruling plus the recorded automated 3/3 invalid-fixture proof. M1-R3 is admitted under its existing Gear 1 contract and has not started.
- `2026-08-28`: M1-R2 Build Gate passed direct with witnessed RED/GREEN checks. The stub Mind streams three ordered chunks, validates advisory output, exposes optional metadata, and cancels with zero late events; all 17 World fact types normalize under injected identity/time. Happy preview repeat passed, invalid fixtures refused 3/3, and `npm run check` passed. Mic checkpoint pending; M1-R3 remains unadmitted.
- `2026-08-28`: Mic passed the M1-R1 happy and invalid-fixture trial (`Looks good!`). Run 1 is terminal accepted; M1-R2 is admitted but not started.
- `2026-08-28`: M1-R1 completed direct with witnessed RED/GREEN checks. Happy preview passed with 17 deterministic transitions across all seven lifecycle states; invalid fixture refused 4/4 inputs without partial scheduler mutation; full `npm run check` passed. Mic checkpoint pending; M1-R2 remains unadmitted.
- `2026-08-27`: M1 admitted at Gear 1 with three vertical, runnable, owner-gated kernel runs. No implementation started.

## Gate Status

- `Spec Gate`: `passed` (`2026-08-27`; exact runs/surfaces/tests/stop conditions locked)
- `Build Gate`: `passed` (`2026-08-28`; all three runs runnable, M1 source frozen)
- `Acceptance Gate`: `accepted` (`2026-08-28`; Mic reported `GO` on the final card)
- `Overall`: `accepted`

## Change Log

- `2026-08-28`: Recorded Mic's M1-R3 `GO`; closed Run 3 and terminally accepted M1 while keeping M2 unstarted/unadmitted.
- `2026-08-28`: Implemented and source-froze M1-R3 Content Pack v1, its complete data fixture/check, combined happy/invalid preview, and final M1 verification receipt; no production runtime wiring.
- `2026-08-28`: Recorded Mic's M1-R2 `GO`, closed Run 2, and admitted M1-R3 without starting source work.
- `2026-08-28`: Implemented and verified M1-R2 stub Mind, fact-only World normalization, checks, happy/invalid preview modes, Value Receipt, and Mic test card; no app/runtime integration.
- `2026-08-28`: Mic accepted M1-R1 after both owner commands passed; admitted M1-R2 without starting it.
- `2026-08-28`: Implemented and verified M1-R1 clock, daily agenda scheduler, checks, preview, invalid fixture, and Run 1 Value Receipt.
- `2026-08-27`: File created from the Steam-demo deliverable template; M1 Product Kernel admitted.
