# Steam Demo Milestone 2: Core Day

**Deliverable ID:** `steam-demo-m2-core-day`
**Status:** `specifying` (`2026-09-01`; M2-R4 and Behavior-scoped M2-R4-C1 terminal accepted; repository checkpoint authorized; next M2 run unadmitted)
**Owner:** `Mic + Primea`
**Last Updated:** `2026-09-01`
**Depends On:** accepted [`steam-demo-m1-product-kernel`](./steam-demo-m1-product-kernel.md)
**Blocks:** Steam Demo Milestone 3 - Talk and Voice

## Objective

Make one authored heroine visibly live a complete, self-sufficient day in the real Electron app. M2 integrates the accepted M1 clock and Life scheduler through narrow runtime authority, reuses the existing state/roam/media systems as subordinate presentation, and proves the result through accelerated owner-visible checkpoints before a real-time soak.

## In Scope

- One canonical heroine using the existing `girl` character and authored sprite manifest.
- Real-time normal mode and a deterministic accelerated preview path.
- Core Day anchors: sleep, wake/get ready, breakfast, morning hobby/work, lunch, afternoon hobby/rest, dinner, evening leisure, wind-down, and sleep.
- Existing reading, music, watching, sitting, pacing, resting, and locomotion behaviors reused as routine presentation where appropriate.
- Soft interruption handling for dialog, drag, prop placement, connected-agent work, media context, and safety holds.
- Planned/current/next routine plus interruption reason in developer Status.
- Day and sleep outfit selection through the data-only Content Pack boundary before milestone source freeze.
- One owner-visible, runnable checkpoint per development run.

## Out of Scope

- M3 conversation/TTS/provider wiring, local-model packaging, or authenticated agent work.
- M4 touch classification, food loops, new prop interaction authority, or care pressure.
- M5 Pool Day content, public mods, Workshop, DLC, or executable plugins.
- Bespoke final animation production for every routine; admitted placeholders must be explicit and replaceable.
- General ECS/event-bus/framework work or broad `main.js` refactoring.
- Save migration, relationship progression, punishment, survival, or neglect mechanics.
- Commit, push, publication, packaging, or external mutation without separate Mic approval.

## Environment / Prerequisites

- Windows 11 and the existing Electron/CommonJS runtime.
- Default `npm start` remains an isolated profile launch.
- M1 clock, scheduler, and Content Pack v1 contracts remain the accepted kernel authority.
- Existing main-process movement, drag, clamp, legal-state, and window-size invariants remain unchanged.
- Baseline `npm run check` passed on `2026-08-29` before M2 source edits.

## Gear Admission (Mandatory)

- Player-visible outcome or risk retired: the heroine visibly follows a scheduled Core Day in the real app, beginning with a deterministic sleep-to-wake/get-ready transition that the owner can start and stop from the tray.
- Where Mic will see/play/inspect it: `npm start` -> tray -> `Core Day: Wake Preview (11s)`; the pet visibly sleeps, stirs, gets up, and returns ready, while tray `Status...` shows the preview's current and next routine.
- Consequence tier and named prohibited result: Tier B recoverable correctness; prohibited result is scheduler deadlock/state churn, preview authority bypassing the accepted clock/scheduler, roam/media presentation overriding the scheduled sleep/wake block, stale timers surviving stop/quit, or movement/window invariants changing.
- Delivery gear: Gear 1 Direct.
- Maximum independent agent dispatches: 0.
- Mic checkpoint: run each admitted preview card and answer `GO`, `CORRECT` with the exact mismatch, or `RE-SCOPE / STOP` before the next player-facing run.
- Stop condition: Run 1 is runnable with targeted/full checks and a Value Receipt; stop for Mic before admitting or implementing the rest of the day.

## Run Sequence And Circuit Breaker

- Run 1: terminal accepted scheduled Sleep/Waking Up preview with truthful semantic Status and explicit stop/restart recovery.
- Run 2: terminal accepted Morning Brush placeholder preview after one bounded readable-feedback correction.
- Run 3: terminal accepted Getting Dressed placeholder preview under the exact Mic-approved contract below.
- Final M2-R3 spend: dispatches `0 / 0`; correction `0 / 1`.
- Run 4 and Behavior-scoped correction M2-R4-C1: terminal accepted. The complete semantic day remains intact, stationary Activity Behaviors own placement, and inter-Activity/terminal states release Ambient autonomy.
- Proposed Run 5: `Autonomous Activity Transitions`; Owner Value Contract is drafted below as `DRAFT / NOT ADMITTED` for Mic's decision.
- Active M2 run: `none`. Mic separately authorized a repository checkpoint for the accepted 34-path M2 boundary on `2026-09-01`; that Git action does not admit M2-R5 source, milestone-source-freeze, normal-mode, outfit, interruption, Mechanic Lab, or soak work.

## Owner-Locked Morning Routine And Art Direction (`2026-08-29`)

Mic approved the detailed Morning Routine and modular sprite-production direction in `.hermes/plans/2026-08-29_153646-morning-routine-art-pipeline.md`:

- Breakfast is a separate scheduler-owned Routine. Its starter Activities are Prepare Breakfast, Eat Breakfast, and Clean Up, with optional Relaxing.
- Morning Routine begins with required Waking Up, Brushing Teeth, and Getting Dressed Activities.
- Initial deterministic order is `Waking Up -> Brushing Teeth in sleepwear -> Getting Dressed -> Breakfast`. Dress-before-Brush may unlock later only when the day outfit declares `hygiene` animation-family coverage.
- Brushing Teeth uses Preparing, Engaged, and Finishing Phases; phase exit depends on required Behavior completion, semantic time, and safe animation boundaries rather than clip length alone.
- Hygiene actions use one canonical standing posture at a temporary sink Activity station. Generic Walk handles approach; standing/sitting/walking variants are not generated speculatively.
- The first polished hygiene art wave is five strong clips: Apply Toothpaste, two Brush Teeth loops, one Rinse, and one Wipe Face. Additional variations are a later polish wave.
- The real 2DFactory interchange is proved at the current 8 directions before a separate 16-direction renderer/asset-contract slice.
- Runtime body/outfit/prop compositing is preferred but must pass a real sample spike; build-time precomposition remains the explicit fallback.
- Outfit animation-family coverage, bounded lazy loading/cache eviction, prop occlusion, pivots, sockets, and pose continuity are part of the production contract.

This ruling passed the plan's Gate 0 only. M2-R1 and M2-R2 later closed through their separately approved correction contracts. Mic separately approved the exact M2-R3 placeholder contract below; that approval does not admit final outfit production, a 2DFactory purchase/use, Content Pack evolution, or later pipeline gates.

## M2-R1 Correction Contract - Semantic Timing And Truthful Status

**Contract state:** `ACCEPTED` (`2026-08-29`; Mic: `GO`). M2-R1-C1 closed the sole correction cycle at `1 / 1`; M2-R1 is terminal accepted, while M2-R2 remains unadmitted pending its own contract.

### Correction admission card

- Player-visible outcome or risk retired: preserve the passing wake preview while making its visible sequence and Status derive from one real `Routine -> Activity -> Phase -> Behavior -> Animation` chain; Animation loop length can fence a transition but cannot decide semantic duration.
- Where Mic will see/play/inspect it: `npm start` -> tray -> `Core Day: Wake Preview (~11s)` -> `Status...` -> the primary `Now` card.
- Consequence tier and named prohibited result: Tier B recoverable correctness; prohibited results are a clip ending the Activity, accelerated schedule time outrunning the body, Status missing a semantic transition, duplicate `Behavior Runtime` authorities, stale hierarchy after cancel/complete, or regression of the already-passing visible/recovery path.
- Delivery gear: Gear 1 Direct.
- Maximum independent agent dispatches: 0.
- Mic checkpoint: run the corrected happy and stop/restart cards and answer `GO`, or report the exact timing/Status mismatch. This is the sole same-family correction cycle.
- Stop condition: corrected source is runnable, targeted/full/acceptance/scope lanes pass, the Value Receipt is updated, and Mic receives the card; no M2-R2, brushing-teeth art, renderer-direction, or compositing work starts.

### Correction Owner Value Contract

- Run ID: `M2-R1-C1` (bounded correction to M2-R1, not a new M2 run).
- Player capability or risk retired: while the existing preview visibly sleeps and wakes, Mic can watch a concise live Status chain identify exactly what she is doing and why; normal semantic time, accelerated preview time, and Animation-loop time cannot masquerade as one another.
- Exact launch path: `npm start`.
- Exact player actions: open tray `Status...` first; click `Core Day: Wake Preview (~11s)`; keep Status visible through Sleep, Stirring, Rising, and Settling; stop once during a second run; start once more and let it complete.
- Expected visible result: one `Now` card changes on every semantic transition without waiting for the 2.5-second Status poll. It shows Routine, Activity, Phase, Behavior, Animation, timing/hold state, and Next. The generic roam/watch diagnostics remain available under `Developer Behavior`, with no second `Behavior Runtime` heading and no duplicate Core Day authority.
- Automated non-human proof: deterministic Activity/Behavior policy; normal and preview timing; complete-loop fences; preview-clock pause/resume; ordered semantic revisions; cancellation/no-late-transition; event-driven Status projection; terminal stale-field clearing; existing wake recovery; `npm run check`; `npm run check:acceptance`; `git diff --check`; exact changed-path allowlist.
- Allowed edit surface: new `core-day-activity-runtime.js`; new `scripts/check-core-day-activity-runtime.js`; `core-day-runtime.js`; `main.js`; `config/state-catalog.json`; `shell-observability.js`; `inventory-shell-renderer.js`; `scripts/check-core-day-runtime.js`; `scripts/check-state-runtime.js`; `scripts/check-shell-observability.js`; `scripts/run-acceptance-matrix.js`; `package.json`; this deliverable; `docs/plan/00-progress-tracker.md`; repo-root `STATUS.md`.
- Selected gear and dispatch budget: Gear 1 Direct; `0 / 0` dispatches; correction `1 / 1` after Mic's `GO M2-R1-C1`.
- Stop condition: one source-frozen corrected preview and updated Value Receipt exist with all named lanes green; stop for Mic before any later Morning Activity or art/pipeline work.

### Exact semantic hierarchy for this correction

The correction replaces the tracer's `Routine -> internal FSM phase -> Animation` projection with these owner-visible snapshots. Internal FSM state remains legal/presentation support and is never shown as a product hierarchy level.

| Routine | Activity | Phase | Behavior | Animation | Class / exit authority | Next |
|---|---|---|---|---|---|---|
| Sleep Block | Sleeping | Sustained | Sleep | `Sleep` | Sustained; LifeScheduler exits at the Routine boundary | Morning Routine / Waking Up |
| Morning Routine | Waking Up | Stirring | Stir Awake | `Fidget` | Finite repeated; semantic target plus complete-loop fence | Rising / Get Up |
| Morning Routine | Waking Up | Rising | Get Up | `GetUp` | One-shot bridge; exactly one complete playback cycle | Settling / Settle Ready |
| Morning Routine | Waking Up | Settling | Settle Ready | `IdleReady` | Finite repeated; semantic target plus complete-loop fence | Preview scope complete |

The preview ends with outcome `preview_scope_complete`, not `morning_routine_completed`. Brushing Teeth and Getting Dressed remain required Morning Routine Activities but are explicitly unavailable in M2-R1; Status must not imply that the complete Morning Routine or Breakfast has run.

### Exact timing policy

Three clocks remain distinct and named in snapshots/tests:

1. `simulatedTimeMs` - LifeScheduler/Routine time from `SimulationClock`.
2. `presentationElapsedMs` - wall presentation time for the current Behavior.
3. `animationLoopMs` - injected clip metadata calculated as `1000 * frameCount / fps`; no duplicated hard-coded loop milliseconds.

Normal-mode Waking Up has a once-authored 180-second semantic target: 90 seconds Stirring, a zero-budget Get Up bridge, and 90 seconds Settling. The bridge consumes presentation time but does not invent Activity semantic budget. At `1x`, a finite repeated Behavior becomes exit-eligible at its semantic target and changes only on the next complete loop boundary. A short clip completing early never advances Phase or Activity.

The deterministic correction preview keeps `60x` scheduler acceleration and the existing five wall-second Sleep Block. Its readability fences are:

| Beat | Semantic budget | Preview visual minimum | Current placeholder math |
|---|---:|---:|---:|
| Stir Awake | 90 simulated seconds | 3 complete `Fidget` loops | 9 frames / 10 fps = 0.9 s per loop; 2.7 s visible |
| Get Up | bridge; 0 simulated seconds | 1 complete `GetUp` cycle | 9 frames / 10 fps = 0.9 s visible |
| Settle Ready | 90 simulated seconds | 2 complete `IdleReady` loops | 9 frames / 8 fps = 1.125 s per loop; 2.25 s visible |

The wake presentation is therefore 5.85 wall seconds with current placeholders; with the five-second Sleep Block the expected preview is approximately 10.85 seconds. `~11s` is a tray promise, not a semantic duration. If clip metadata changes, the preview duration changes from the formula rather than preserving these wall values by hand.

At `60x`, each 90-second semantic segment reaches its target after 1.5 wall seconds, before its visual minimum. The preview coordinator must cap that segment's semantic progress and pause the preview clock until the admitted full-loop fence is satisfied, then resume. It pauses for the one-cycle Get Up bridge as well. Status must say `presenting X/Y loops; preview time paused` while fenced. Normal real-local-time mode never pauses the wall clock; it may wait less than one final loop after semantic eligibility while scheduler time continues.

The internal `WakeUp` StateRuntime phase durations (`1500 / 2500 / 2000 ms`) are retired as M2 semantic authority. The correction may reduce `WakeUp` to a held presentation state reactivated by Behavior revisions; Behavior-owned visual overrides are deliberate at that boundary. Sleep remains scheduler-held. No renderer playback-completion IPC, new preload API, or final clip metadata/art is admitted in this correction; deterministic fence proof uses injected manifest facts and Mic verifies visible cadence.

### Exact Status contract

The first card on Status is titled `Now`. While the correction preview runs it contains exactly these primary rows, in this order:

1. `Routine`
2. `Activity`
3. `Phase`
4. `Behavior`
5. `Animation`
6. `Timing`
7. `Next`

`Timing` uses one human-readable sentence: held condition for Sleep; semantic elapsed/target in normal mode; or loop progress plus `preview time paused` during a preview fence. `Next` names the next semantic transition and reason. Raw IDs, FSM state/phase, roam policy, window avoidance, lanes, timestamps, file paths, providers, and memory health do not appear in `Now`.

The live path is event-driven: every Core Day semantic revision is included in the existing `pet:shell-state` event and re-renders `Now` immediately. The 2.5-second Status timer may refresh elapsed prose and developer diagnostics, but it is not allowed to reveal a transition for the first time. Deterministic proof must observe every ordered revision when transitions occur faster than the poll interval.

After manual stop, `Now` says `Core Day preview cancelled -> Ambient` with reason `manual stop` and no Activity/Phase/Behavior/Animation remnants. After natural completion it says `Wake preview complete -> Ambient`, names `preview scope complete`, and does not claim Morning Routine completion. When no Core Day semantic runtime is active, `Now` says `Core Day not active`; it does not infer missing semantic layers from roam/FSM state.

The existing generic card becomes `Developer Behavior`, remains the home for roam/watch/window diagnostics, and removes its Core Day summary row. Its selected detail heading is `Developer details for Behavior`; the old duplicated `Behavior Runtime` headings are prohibited.

### Failure / recovery card for the correction

1. Start the corrected preview with Status already open.
2. During Stirring or Rising, click `Stop Core Day: Wake Preview`.
3. Require one event-driven terminal Status change to `Core Day preview cancelled -> Ambient`; no later semantic revision or clip appears.
4. Restart. Require a fresh session beginning at Sleep Block / Sleeping with loop counters and elapsed values reset.
5. Let it finish. Require each hierarchy snapshot once in order, clean ambient recovery, and `preview scope complete` rather than full Morning Routine completion.

### Deterministic acceptance bar

- Activity runtime snapshots carry stable session/revision identity and the exact semantic chain; rejected inputs do not partially advance clocks, counters, or hierarchy.
- Sleep is externally sustained; Waking Up owns the three named Phases and Behaviors.
- Normal timing proves semantic targets are independent of clip duration. Preview timing proves clock cap/pause, exact full-loop minima from injected frame/FPS facts, and resume without scheduler/body divergence.
- `Fidget`, `GetUp`, or `IdleReady` completion alone cannot complete Waking Up; Morning Routine is never reported complete by this partial preview.
- Presentation resolution maps every Behavior revision to the intended held internal state, clip, overlay, and label without routine-level masking.
- Start, stop, failure, completion, quit, and restart clear timers and semantic session state idempotently; the existing passing body/recovery behavior does not regress.
- `Now` renders the seven-row hierarchy, every semantic transition arrives event-driven, terminal states clear stale fields, and developer diagnostics have one unambiguous title.
- Targeted checks, `npm run check`, `npm run check:acceptance`, diff hygiene, and exact dirty-path allowlist pass before Mic receives the corrected card.
- No M2-R2, Brushing Teeth implementation, new art, manifest/renderer direction change, compositing, Content Pack schema change, preload/IPC expansion, provider/save work, commit, or push enters this correction.

### M2-R1-C1 Mic test card

#### Preflight

1. Use the isolated app Primea left running, or run `npm start`.
2. Open tray `Status...` before starting the preview.
3. Confirm the first Status card is `Now` and currently says `Core Day not active`.

#### Happy path

1. Click tray `Core Day: Wake Preview (~11s)`.
   - Expect `Now`: Sleep Block / Sleeping / Sustained / Sleep / `Sleep`; Timing says it is held by the Routine boundary.
2. Watch `Now` and the pet together.
   - Expect Stirring / Stir Awake / `Fidget`, then Rising / Get Up / `GetUp`, then Settling / Settle Ready / `IdleReady`.
   - Expect each semantic change to appear immediately rather than waiting for a Status refresh.
3. During a visual fence, inspect Timing.
   - Expect loop progress plus `preview time paused`; no rapid clip-driven Phase jump.
4. Let the preview finish.
   - Expect `Wake preview complete -> Ambient`, Timing `Preview scope complete`, no stale Activity/Phase/Behavior/Animation, and no claim that Morning Routine completed.
5. Inspect the diagnostics below.
   - Expect one `Developer Behavior` card and detail heading `Developer details for Behavior`; no `Behavior Runtime` duplicate and no second Core Day authority.

#### Stop / restart recovery

1. Start again; stop during Stirring or Rising using `Stop Core Day: Wake Preview`.
2. Expect one immediate `Core Day preview cancelled -> Ambient`, reason `Manual stop`, and no later stale wake beat.
3. Restart and let it finish.
4. Expect a fresh Sleep Block with reset timing/loop progress, one complete sequence, and clean Ambient recovery.

#### Owner ruling

- `GO` - semantic cadence, body, Status, and recovery match; accept M2-R1.
- Exact mismatch - name the first wrong visible beat or Status row. The correction budget is exhausted, so Primea stops for a new owner decision rather than auto-correcting again.

## Owner Value Contract - Run 2: Morning Brushing Placeholder Preview

**Contract state:** `BUILD GATE PASSED / MIC TEST PENDING` (`2026-08-29`). Mic approved with `GO M2-R2`; the Gear-1 source freeze is runnable with dispatches `0 / 0` and correction budget still `0 / 1`.

### Why this is the recommended next slice

M2-R2 deliberately buys game progress before art-pipeline machinery: the accepted Waking Up Activity continues into one real Brushing Teeth Activity using an unmistakable temporary hygiene-station vignette and existing body clips as labeled placeholders. Repository inspection found no production heroine rig, `.blend` source, or installed 2DFactory add-on under the standard Blender profile path, so an executable 2DFactory contract still needs external source/plugin prerequisites. This run does not bypass or claim those art gates; it proves the Morning Activity grammar that the later export/compositing work will dress.

### Admission card

- Player-visible outcome or risk retired: after waking, the real heroine visibly enters a structured Brushing Teeth Activity at a temporary hygiene station, progresses through Preparing, Engaged, and Finishing without clip roulette, cleans up, and returns to Ambient.
- Where Mic will see/play/inspect it: `npm start` -> tray -> `Status...` -> `Core Day: Morning Brush Preview (~23s)`.
- Consequence tier and named prohibited result: Tier B recoverable correctness; prohibited results are claiming final toothbrush art, skipping required Behaviors, a looping clip completing the Activity, the station/overlay surviving stop or completion, Morning Routine being reported complete before Getting Dressed, stale semantic revisions on restart, or movement/preload/window authority changing.
- Delivery gear: Gear 1 Direct.
- Maximum independent agent dispatches: 0.
- Mic checkpoint: run the happy and stop/restart cards and answer `GO`, `CORRECT` with the first mismatch, or `RE-SCOPE / STOP` before any later M2 or art run.
- Stop condition: one runnable placeholder Morning Brush preview, full proof, Value Receipt, and Mic card exist; stop before Getting Dressed, Breakfast, 2DFactory, compositing, 16-direction, or polished hygiene work.

### Owner Value Contract

- Run ID: `M2-R2`.
- Player capability or risk retired: the accepted Morning semantic spine can chain a second real Activity with target acquisition, required Behavior sequences, phase targets, readable dwell, event-driven Status, and residue-free cancellation rather than ending after Waking Up.
- Exact launch path: `npm start`.
- Exact player actions: open `Status...`; click `Core Day: Morning Brush Preview (~23s)`; watch the body, temporary station vignette, and `Now` card through completion; start again, stop during Engaged brushing, then restart and let it complete.
- Expected visible result: accepted Sleep/Waking Up runs first, then `Morning Routine -> Brushing Teeth -> Preparing -> Engaged -> Finishing`; one clearly labeled placeholder hygiene-station vignette stays visible only during Brushing Teeth; stable placeholder body beats map to each Behavior; completion says `Morning Brush preview complete -> Ambient` with `Getting Dressed not in this run` rather than claiming Morning Routine completion.
- Automated non-human proof: deterministic graph order, phase targets and required counts, complete-loop fences, placeholder annotation, target acquisition, invalid-config no-mutation, station/overlay cleanup, cancellation/no-late-transition, event-driven Status revisions, clean restart, accepted M2-R1 regressions, `npm run check`, `npm run check:acceptance`, `git diff --check`, and exact dirty-path allowlist.
- Allowed edit surface: new `config/core-day/morning-brush-preview.json`; new `assets/overlays/hygiene-station-placeholder.svg`; `core-day-activity-runtime.js`; `core-day-runtime.js`; `main.js`; `config/state-catalog.json`; `renderer.js`; `shell-observability.js`; `inventory-shell-renderer.js`; `scripts/check-core-day-activity-runtime.js`; `scripts/check-core-day-runtime.js`; `scripts/check-state-runtime.js`; `scripts/check-shell-observability.js`; `scripts/check-assets.js`; `scripts/run-acceptance-matrix.js`; `package.json`; this deliverable; `docs/plan/00-progress-tracker.md`; repo-root `STATUS.md`.
- Selected gear and dispatch budget: Gear 1 Direct; dispatches `0 / 0`; correction `0 / 1` until an owner-reported mismatch admits the bounded correction.
- Stop condition: Build Gate passes and the isolated app is prepared for Mic; M2-R3 and all art/pipeline gates remain unadmitted.

### Exact Activity and placeholder presentation contract

The deterministic M2-R2 graph is:

```text
Sleep Block / Sleeping
  -> Morning Routine / Waking Up (accepted M2-R1 behavior unchanged)
  -> Morning Routine / Brushing Teeth
       Preparing -> Engaged -> Finishing
  -> preview_scope_complete / Ambient
```

`Getting Dressed` remains the next required Morning Activity but is explicitly unavailable in this run. `Breakfast` remains a separate Routine and is not entered.

The first-party temporary station spawns adjacent to the heroine's current anchor, so the Activity begins already at a legal target. M2-R2 does not add special toothbrush locomotion or new movement authority. The vignette is a clearly marked placeholder signal for sink/toothbrush/toothpaste context, not a final prop, outfit, compositing, occlusion, or socket implementation.

| Phase | Required Behavior order | Placeholder presentation | Semantic exit |
|---|---|---|---|
| Preparing | Settle At Sink -> Apply Toothpaste | `IdleReady` 1 loop -> `IdleReady` 1 loop; hygiene vignette visible | 15 simulated seconds, target acquired, both Behaviors complete, full-loop boundary |
| Engaged | Brush Teeth block A -> Rinse -> Brush Teeth block B | `Fidget` 3 loops -> `IdleReady` 1 loop -> `Fidget` 3 loops; stable vignette | 60 simulated seconds, two brush blocks and one rinse complete, full-loop boundary |
| Finishing | Final Rinse -> Wipe Face -> Stow/Clean | `IdleReady` 1 loop -> `Fidget` 1 loop -> `IdleReady` 1 loop | 15 simulated seconds, all required cleanup beats complete, full-loop boundary |

Normal semantic Brushing Teeth target is 90 seconds (`15 / 60 / 15`). Animation completion may complete its current one-shot or variation block, but never the Phase or Activity by itself. Preview remains `60x`; when semantic progress reaches a Phase target before required presentation finishes, the existing preview coordinator pauses simulated time until the complete-loop fence and required Behavior count are satisfied.

With current placeholder metadata, Preparing presents for 2.25 seconds, Engaged for 6.525 seconds, and Finishing for 3.15 seconds: 11.925 seconds of visible Brushing Teeth. Added to the accepted five-second Sleep Block and 5.85-second Waking Up presentation, the tray promise is approximately 22.775 seconds and is labeled `~23s`. These wall values derive from current frame/FPS facts; they are not semantic duration authority.

### Status and honesty rules

- The accepted seven-row `Now` card remains the sole Core Day authority and updates every Activity/Phase/Behavior revision through `pet:shell-state`.
- `Routine`, `Activity`, `Phase`, `Behavior`, `Animation`, `Timing`, and `Next` must match the visible placeholder beat.
- Placeholder clips are labeled as placeholders in `Animation`; Status must never call `Fidget` a finished Brush Teeth asset.
- During Brushing Teeth, `Next` names the next Behavior or Phase. At terminal it says `Getting Dressed not in this run -> Ambient` and outcome `preview_scope_complete`.
- M2-R2 does not claim a visible sleepwear outfit. Sleepwear eligibility is policy context only until the separately gated outfit/art work exists.

### Showcase promise

From one tray action, Mic can watch the accepted wake sequence continue into a clearly staged, calmly paced placeholder Brushing Teeth Activity. The body does not flicker between clips each loop, Status tells the truth about every semantic layer, and the temporary hygiene context disappears cleanly on finish or stop.

### Operator demo script

1. Run `npm start`; wait for the visible pet and `[pet-shell] tray surface ready`.
2. Open tray `Status...`; confirm `Now` is first.
3. Click `Core Day: Morning Brush Preview (~23s)`.
4. Confirm accepted Sleep and Waking Up occur unchanged.
5. Confirm Brushing Teeth enters Preparing, Engaged, and Finishing in order; the placeholder station appears only for this Activity, brushing blocks hold for three complete loops, and `Now` matches each visible beat.
6. Let it finish; confirm clean Ambient recovery and the truthful partial-preview terminal.

### Failure / recovery script

1. Start the preview and wait for Engaged / Brush Teeth.
2. Click `Stop Core Day: Morning Brush Preview`.
3. Require one immediate cancelled terminal, Ambient body recovery, station/overlay removal, and zero later rinse/finishing beat.
4. Restart; require fresh Sleep Block, zero prior loop/Behavior counts, one ordered completion, and no duplicate station.

### Quick Mic test card

#### Happy path

1. `npm start` -> tray `Status...` -> `Core Day: Morning Brush Preview (~23s)`.
2. Watch Sleep/Waking Up, then compare `Now` to Preparing, Engaged, and Finishing.
3. Check that each brushing block holds steadily, the placeholder is honestly labeled, and the station appears/disappears with Brushing Teeth.
4. Let it finish; expect `Getting Dressed not in this run` and Ambient.

#### Stop / restart

1. Start again and stop during an Engaged brushing block.
2. Expect immediate cancellation, no station/overlay residue, and no late Behavior.
3. Restart and expect a fresh complete sequence exactly once.

#### Pass / fail checklist

- [ ] Accepted M2-R1 Sleep/Waking Up behavior did not regress.
- [ ] Brushing Teeth showed Preparing -> Engaged -> Finishing in order.
- [ ] Body beats held for their complete-loop blocks without clip roulette.
- [ ] `Now` matched every semantic transition and labeled placeholder Animation honestly.
- [ ] Completion did not claim Getting Dressed, Breakfast, or full Morning Routine completion.
- [ ] Stop removed the station/overlay immediately; restart was fresh and completed once.

### Deterministic acceptance bar

- The internal data graph resolves Waking Up before Brushing Teeth once per preview; it does not reroll each tick.
- Preparing cannot exit before target acquisition and both required Behaviors; Engaged requires two brush blocks plus one rinse; Finishing always completes all cleanup beats.
- Loop completion alone cannot complete a Phase or Activity. Semantic target, required counts, and a safe full-loop boundary must all agree.
- The placeholder station is first-party, reversible, idempotent, and absent after completion, cancellation, failure, quit, and fresh restart.
- Invalid/unknown Activity, Behavior, Animation, or overlay declarations refuse before clocks, counts, semantic revision, or station state mutate.
- Every semantic revision is owner-observable event-first; the slower Status poll is not transition authority.
- Accepted M2-R1 happy, terminal, Status, and stop/restart checks remain green.
- Targeted checks, `npm run check`, `npm run check:acceptance`, `git diff --check`, exact dirty-path scope, and isolated startup pass before Mic receives the card.

### Explicit cut / defer

- No Getting Dressed or Breakfast implementation.
- No production toothbrush, toothpaste, sink, sleepwear, or hygiene animation art.
- No 2DFactory purchase/use, production rig work, modular compositing, socket/occlusion system, cache architecture, 16-direction support, or Content Pack schema evolution.
- No preload/IPC expansion, provider/model/save work, commit, push, packaging, or publication.
- The next art-pipeline contract remains separately owner-gated once exact rig/plugin prerequisites are available.

### M2-R2 Value Receipt

| Item | Result |
|---|---|
| Player capability now real | Start one real tray preview that preserves accepted Sleep/Waking Up, continues into Preparing/Engaged/Finishing Brushing Teeth, shows stable placeholder body blocks and a temporary hygiene station, then recovers to Ambient |
| Risk retired | The Morning semantic spine now chains a second data-defined Activity; Phase targets, required Behavior counts, full-loop fences, target/station lifecycle, invalid-config refusal, cancellation, and restart are deterministic |
| Working artifact | `config/core-day/morning-brush-preview.json`; extended `core-day-activity-runtime.js` and `core-day-runtime.js`; held `Hygiene` state; `hygiene-station-placeholder.svg`; renderer/tray/Status wiring |
| Exact Mic trial | Use the running isolated app, or `npm start` -> tray `Status...` -> `Core Day: Morning Brush Preview (~23s)` -> happy completion -> stop during a second Engaged block -> restart |
| Expected visible result | Sleep/Waking Up -> Brushing Teeth Preparing/Engaged/Finishing -> truthful partial terminal -> Ambient; placeholder station only during Brushing Teeth; `Now` matches and labels placeholder Animation honestly |
| Automated proof | Witnessed vertical RED/GREEN tracers for config, graph, timing, cleanup, invalid presentation, composition, held state, asset, renderer, Status, and tray path; five targeted lanes green; `npm run check` exit `0`; acceptance `32/32`; `git diff --check` exit `0`; exact scope `20/20`; isolated app reached tray ready and renderer healthy |
| Mic observation | `NO-GO / correction requested` - the placeholder path may be functioning, but most beats are too short to identify; the in-world badge collapses semantic beats to `Hygiene`; the startup speech bubble remains pinned instead of expiring |
| Spend | Gear 1; dispatches `0 / 0`; correction `0 / 1`; wall time/tokens not exposed |
| Remaining gap | Mic acceptance of placeholder readability, cadence, Status truth, station cleanup, and restart; Getting Dressed and every art/pipeline run remain blocked |
| Cut/defer | No final hygiene art, visible sleepwear, movement authority, Getting Dressed, Breakfast, 2DFactory, compositing, sockets/occlusion/cache architecture, 16 directions, Content Pack evolution, commit, or push |
| Recommendation | `CORRECT / re-spec before source`; preserve the semantic graph and station cleanup, lengthen placeholder cadence, surface semantic labels at the character, restore auto-expiring speech by default, and keep later work blocked |

### M2-R2-C1 Correction Contract - Readable Character-Side Feedback

**Contract state:** `ACCEPTED` (`2026-08-30`; Mic: `GO M2-R2-C1`). The sole correction closed at `1 / 1`; M2-R2 is terminal accepted, while no later M2 or Environmental Prop source is admitted.

#### Screenshot and source-backed root causes

1. **Unreadable cadence:** M2-R2 authored one-loop placeholder beats at 0.9-1.125 seconds and three-loop brush blocks at 2.7 seconds. The sequence is deterministic but too fast for a human to identify while also watching the body, station, and Status.
2. **Collapsed in-world labels:** `drawBehaviorStateBadge` reads internal `StateRuntime.currentState` plus overlay/clip. Every brushing beat therefore renders primary `Hygiene` instead of the semantic Activity/Phase/Behavior already present in state context.
3. **Pinned speech:** base and isolated-profile settings default `dialog.alwaysShowBubble` to `true`. `renderDialogBubble` treats that flag as stronger than the nine-second freshness timer, so the startup announcement remains indefinitely. The screenshot also captures its old `IDLE` message-time tag while the pet is visibly `Roam / Walk`.

No source correction is admitted until this exact contract receives Mic approval.

#### Correction admission card

- Player-visible outcome or risk retired: each placeholder hygiene beat remains visible long enough to understand, the small badge on the character names semantic activity/phase/behavior plus Animation, and ordinary announcements disappear automatically unless the player explicitly pins them.
- Where Mic will inspect it: `npm start` -> `Status...` -> `Core Day: Morning Brush Preview (~40s)` while watching the pet-side badge and startup announcement.
- Consequence tier and prohibited result: Tier B recoverable usability; prohibited results are changing semantic order/counts, reopening M2-R1 timing, hiding placeholder status, clipping the badge outside the pet window, making speech unreadable, ignoring an explicit Pin override, or allowing stale bubble/badge content after terminal recovery.
- Delivery gear: Gear 1 Direct.
- Maximum independent dispatches: 0.
- Correction budget: changes to `1 / 1` only when Mic approves implementation.
- Stop condition: one corrected source freeze, full proof, and exact Mic retest card exist; stop before Environmental Prop implementation or later M2/art work.

#### Exact corrected cadence

M2-R2 keeps the accepted 90-second semantic Brushing Teeth target and unchanged Phase/Behavior order. Only preview presentation minima change:

| Phase | Behavior | Corrected visual minimum |
|---|---|---:|
| Preparing | Settle At Sink | 3 `IdleReady` loops = 3.375 s |
| Preparing | Apply Toothpaste | 3 `IdleReady` loops = 3.375 s |
| Engaged | Brush Teeth - Block A | 5 `Fidget` loops = 4.5 s |
| Engaged | Rinse | 3 `IdleReady` loops = 3.375 s |
| Engaged | Brush Teeth - Block B | 5 `Fidget` loops = 4.5 s |
| Finishing | Final Rinse | 3 `IdleReady` loops = 3.375 s |
| Finishing | Wipe Face | 4 `Fidget` loops = 3.6 s |
| Finishing | Stow And Clean | 3 `IdleReady` loops = 3.375 s |

Preparing becomes 6.75 seconds, Engaged 12.375 seconds, Finishing 10.35 seconds, and Brushing Teeth 29.475 seconds. With accepted Sleep/Waking Up unchanged, the tray promise becomes approximately 40.325 seconds and is labeled `~40s`. Clip metadata remains the loop-duration source; these numbers are derived proof, not separate timing authority.

#### Exact character-side badge

During a Core Day semantic Activity, the small badge uses three lines:

1. Activity: `Brushing Teeth`
2. Phase and Behavior: `Engaged · Brush Teeth - Block A`
3. Animation: `Fidget · placeholder`

Sleep and Waking Up use the same grammar. The internal FSM state (`Hygiene`, `WakeUp`, `Sleep`) remains available only in diagnostics. Non-Core-Day states retain the existing compact state/clip badge.

The badge sizes to its semantic text, stays within the fixed pet window, and may ellipsize a long Behavior label without dropping the Activity or Animation line. Every semantic revision updates it event-first from the state context already delivered by main.

#### Speech-bubble behavior

- Default `Pin Latest Speech Bubble` becomes off in base and isolated profiles.
- Ordinary announcement/reply bubbles expire after six seconds when the dialog panel is closed.
- Opening dialog, active thinking, or an explicit player Pin keeps the bubble visible under existing rules.
- Existing explicit profile/environment overrides remain authoritative; correction changes the default, not the player's deliberate choice.
- Expiry hides the bubble and clears stale message-time state presentation from the visible surface; dialog history remains intact.

#### Owner Value Contract

- Run ID: `M2-R2-C1`.
- Exact launch path: `npm start`.
- Exact player actions: let the startup announcement expire; open Status; run `Core Day: Morning Brush Preview (~40s)`; compare every pet-side badge to body/Status; stop during Engaged; restart; optionally enable tray `Pin Latest Speech Bubble` and confirm opt-in pinning still works.
- Expected visible result: the announcement disappears after about six seconds; each hygiene beat remains readable for at least roughly three seconds; the badge distinguishes Activity, Phase, Behavior, and placeholder Animation; stop clears station/badge and restart is fresh.
- Automated proof: exact loop minima and derived total; semantic badge projection for every R2 revision; badge bounds/three-line content; auto-expiry versus explicit pin; isolated default false; accepted M2-R1/R2 graph and cleanup regressions; full checks, acceptance, hygiene, scope, and isolated startup.
- Allowed edit surface: `config/core-day/morning-brush-preview.json`; `core-day-activity-runtime.js`; `main.js`; `renderer.js`; `config/settings.json`; `settings-runtime.js`; `inventory-renderer.js`; `inventory-shell-renderer.js`; `scripts/check-core-day-activity-runtime.js`; `scripts/check-core-day-runtime.js`; `scripts/check-chat-shell-presence.js`; `scripts/check-settings-runtime.js`; `scripts/check-shell-settings-editor.js`; `scripts/run-acceptance-matrix.js`; this deliverable; `docs/plan/00-progress-tracker.md`; repo-root `STATUS.md`.
- Selected gear and spend: Gear 1 Direct; dispatches `0 / 0`; correction `1 / 1` after Mic's `GO M2-R2-C1`.
- Stop condition: corrected app and proof are ready for Mic; no Environmental Prop, Getting Dressed, Breakfast, or art-pipeline source begins.

#### Correction Mic retest

1. Launch and time the startup bubble: it should disappear at roughly six seconds.
2. Run the `~40s` Morning Brush preview with Status open.
3. For each Preparing/Engaged/Finishing beat, read the three-line pet-side badge before it changes and verify body/Status agree.
4. Stop during Engaged; require immediate station/badge cleanup and no late beat.
5. Restart; require fresh complete sequence.
6. Turn `Pin Latest Speech Bubble` on, trigger a message, and confirm explicit pinning still persists; turn it off for normal expiry.

Reply `GO M2-R2-C1` to accept the correction contract, or name the cadence/badge/bubble change you want before source work.

#### M2-R2-C1 Value Receipt

| Item | Result |
|---|---|
| Player capability now real | Morning Brush now runs for approximately 40 seconds with every hygiene beat visible for 3.375-4.5 seconds; the pet-side badge shows Activity, Phase/Behavior, and Animation; ordinary speech expires automatically while explicit Pin remains available |
| Risk retired | Placeholder loop minima derive deterministically from current clip metadata; Core Day semantic context rather than FSM State drives the character badge; base/isolated speech defaults no longer override freshness indefinitely |
| Working artifact | Updated Morning Brush config/runtime/tray; three-line bounded badge renderer; six-second bubble freshness; default-unpinned settings across runtime and shell surfaces |
| Exact Mic trial | Use the running isolated app, or `npm start`; time startup bubble expiry; run `Core Day: Morning Brush Preview (~40s)` with Status open; stop/restart; toggle Pin and verify opt-in persistence |
| Expected visible result | Startup speech disappears around six seconds; every badge is readable before the beat changes; body, pet badge, and `Now` agree; stop clears station/badge; restart is fresh; explicit Pin keeps a later message visible |
| Automated proof | Witnessed cadence, badge, and speech RED/GREEN; seven targeted lanes green; `npm run check` exit `0`; acceptance `32/32`; `git diff --check` exit `0`; exact scope `28/28`; isolated startup reached tray ready and renderer healthy |
| Live visual proof | Primea captured the fresh startup announcement, waited seven seconds, then captured the same isolated pet with the speech bubble absent; dialog prompt and pet remained visible |
| Mic observation | `pass` - Mic explicitly returned `GO M2-R2-C1` on the corrected cadence/badge/bubble/Pin card; no screenshot or copied Status transcript was supplied, so the owner ruling remains separate from automated/live Primea evidence |
| Spend | Gear 1; dispatches `0 / 0`; correction `1 / 1`; wall time/tokens not exposed |
| Remaining gap | Mic acceptance of readable cadence, badge hierarchy, stop/restart, and explicit Pin behavior |
| Cut/defer | No Environmental Prop implementation, Getting Dressed, Breakfast, final art, Prop Pack schema, plugin runtime, commit, or push |
| Recommendation | `GO accepted`; M2-R2 and M2-R2-C1 are terminal, and no later source starts before a new bounded Owner Value Contract |

## Owner Value Contract - Run 3: Getting Dressed Placeholder Preview

**Contract state:** `ACCEPTED` (`2026-08-30`; Mic: `GO M2-R3`). M2-R3 is terminal with dispatches `0 / 0` and correction spend `0 / 1`; all named cuts remain blocked and no next run is admitted.

### Why this is the recommended next slice

M2-R3 continues the accepted Morning Routine by adding its third required Activity, `Getting Dressed`, without pretending that the current single-layer heroine sprite can visibly change clothes. A clearly labeled temporary wardrobe vignette plus the accepted semantic body badge make the Activity legible while existing clips stand in for authored dressing motions. The run proves sequencing, timing, target lifecycle, cancellation, and truthful completion of the placeholder Morning Routine path. It does not create a fake wardrobe system, mutate player settings, or claim the milestone's real day/sleep outfit switch.

The alternative is an art or outfit-runtime prerequisite, but the exact heroine rig, modular outfit source, 2DFactory installation, compositing proof, and production outfit assets are still absent or separately gated. Buying the semantic game slice first keeps the app moving while preserving an honest later gate for real outfit selection and rendering.

### Admission card

- Player-visible outcome or risk retired: after the accepted Sleep, Waking Up, and Brushing Teeth sequence, the heroine visibly enters a structured Getting Dressed Activity beside a temporary wardrobe vignette, completes Preparing, Changing, and Finishing in readable ordered beats, cleans up, and returns to Ambient.
- Where Mic will see/play/inspect it: `npm start` -> tray -> `Status...` -> `Core Day: Morning Dress Preview (~69s)`.
- Consequence tier and named prohibited result: Tier B recoverable correctness; prohibited results are implying the unchanged clothing pixels are a real outfit switch, mutating wardrobe/profile state, skipping a required dressing Behavior, a clip alone completing the Activity, the vignette surviving stop/completion/failure, entering Breakfast or claiming the full Core Day, stale semantic revisions on restart, or movement/preload/window authority changing.
- Delivery gear: Gear 1 Direct.
- Maximum independent agent dispatches: 0.
- Mic checkpoint: run the happy and stop/restart cards and answer `GO M2-R3`, `CORRECT` with the first mismatch, or `RE-SCOPE / STOP` before Breakfast, Environmental Props, or outfit/art work.
- Stop condition: one runnable placeholder Morning Dress preview, full proof, Value Receipt, and Mic card exist; stop before Breakfast, persistent wardrobe/outfit authority, Content Pack evolution, final art, 2DFactory, compositing, or 16-direction work.

### Owner Value Contract

- Run ID: `M2-R3`.
- Player capability or risk retired: the accepted Morning semantic spine can chain its third required Activity, complete the Morning Routine's placeholder path, and truthfully represent a sleepwear-to-day-outfit intention through ordered Behaviors, readable dwell, event-driven Status, and residue-free cancellation without inventing outfit persistence or rendered clothing.
- Exact launch path: `npm start`.
- Exact player actions: open `Status...`; click `Core Day: Morning Dress Preview (~69s)`; watch the accepted wake and brushing sequence continue into the body, temporary wardrobe vignette, pet-side badge, and `Now` card through completion; start again, stop during Changing, then restart and let it complete.
- Expected visible result: accepted Sleep/Waking Up and Brushing Teeth run first, then `Morning Routine -> Getting Dressed -> Preparing -> Changing -> Finishing`; one clearly labeled wardrobe placeholder remains adjacent only during Getting Dressed; stable placeholder body beats and the badge identify each Behavior; completion says `Morning Routine placeholder preview complete -> Ambient` with `Breakfast not in this run` and `outfit change remains placeholder`, rather than claiming the clothing art changed or Breakfast began.
- Automated non-human proof: deterministic Activity order and phase targets; required Behavior counts; complete-loop fences; explicit placeholder/outfit-honesty fields; target/vignette lifecycle; zero wardrobe/profile mutation; invalid-config no-mutation; cancellation/no-late-transition; event-driven Status and badge revisions; clean restart; accepted M2-R1/R2 regressions; `npm run check`; `npm run check:acceptance`; `git diff --check`; exact dirty-path allowlist; isolated startup.
- Allowed edit surface: new `config/core-day/morning-dress-preview.json`; new `assets/overlays/wardrobe-station-placeholder.svg`; `core-day-activity-runtime.js`; `core-day-runtime.js`; `main.js`; `config/state-catalog.json`; `renderer.js`; `shell-observability.js`; `inventory-shell-renderer.js`; `scripts/check-core-day-activity-runtime.js`; `scripts/check-core-day-runtime.js`; `scripts/check-state-runtime.js`; `scripts/check-shell-observability.js`; `scripts/check-assets.js`; `scripts/run-acceptance-matrix.js`; `package.json`; this deliverable; `docs/plan/00-progress-tracker.md`; repo-root `STATUS.md`.
- Selected gear and dispatch budget: Gear 1 Direct; dispatches `0 / 0`; correction `0 / 1` after Mic's `GO M2-R3`.
- Stop condition: Build Gate passes and the isolated app is prepared for Mic; no M2-R4, Breakfast, Environmental Prop, outfit/art-pipeline, Content Pack, provider/save, commit, or push work begins.

### Exact Activity and placeholder presentation contract

The deterministic M2-R3 graph is:

```text
Sleep Block / Sleeping
  -> Morning Routine / Waking Up (accepted M2-R1 behavior unchanged)
  -> Morning Routine / Brushing Teeth (accepted M2-R2 behavior unchanged)
  -> Morning Routine / Getting Dressed
       Preparing -> Changing -> Finishing
  -> morning_routine_preview_complete / Ambient
```

`Breakfast` remains a separate scheduler-owned Routine and is explicitly unavailable in this run. M2-R3 may report the placeholder Morning Routine path complete, but it must keep the real outfit requirement open and must not enter Breakfast.

The first-party wardrobe vignette spawns adjacent to the heroine's current legal anchor when Getting Dressed begins. It reads `WARDROBE PLACEHOLDER` and visually communicates `sleepwear -> day outfit`; it does not obscure the heroine, accept input, move the pet, or become a persistent Environmental Prop. The Activity owns it and removes it idempotently on every terminal path.

The heroine's clothing appearance remains unchanged throughout. `Sleepwear` and `Core Day Outfit` are presentation intentions only, not applied outfit IDs, wardrobe inventory, Content Pack registrations, persisted settings, or evidence that modular body/outfit compositing works.

| Phase | Required Behavior order | Placeholder presentation | Semantic exit |
|---|---|---|---|
| Preparing | Settle At Wardrobe -> Choose Day Outfit | `IdleReady` 3 loops -> `Fidget` 4 loops; wardrobe vignette visible | 30 simulated seconds, target acquired, both Behaviors complete, full-loop boundary |
| Changing | Step To Changing Spot -> Change Clothes -> Step Out Ready | `IdleReady` 3 loops -> `Fidget` 5 loops -> `IdleReady` 3 loops; same vignette | 90 simulated seconds, all three Behaviors complete, full-loop boundary |
| Finishing | Check Fit -> Fold Sleepwear -> Ready For Breakfast | `Fidget` 4 loops -> `IdleReady` 3 loops -> `IdleReady` 3 loops | 30 simulated seconds, all cleanup/readiness Behaviors complete, full-loop boundary |

Normal semantic Getting Dressed target is 150 seconds (`30 / 90 / 30`). Animation completion may finish its current placeholder block, but never a Phase or Activity by itself. Preview remains `60x`; when semantic progress reaches a Phase target before the required presentation finishes, the preview coordinator pauses simulated time until the complete-loop fence and required Behavior count are satisfied.

Current manifest facts make `IdleReady` 1.125 seconds per loop and `Fidget` 0.9 seconds per loop. Preparing therefore presents for 6.975 seconds, Changing for 11.25 seconds, Finishing for 10.35 seconds, and Getting Dressed for 28.575 seconds. Added to the accepted 40.325-second Morning Brush preview, the full M2-R3 path is 68.9 seconds and the tray promise is `~69s`. These wall values are derived proof, not semantic duration authority.

### Status, badge, and honesty rules

- The accepted seven-row `Now` card remains the sole Core Day authority and updates every Activity/Phase/Behavior revision through `pet:shell-state`.
- `Routine`, `Activity`, `Phase`, `Behavior`, `Animation`, `Timing`, and `Next` must match the visible placeholder beat.
- The pet-side badge keeps the accepted three-line grammar: `Getting Dressed`; `<Phase> · <Behavior>`; `<Animation> · placeholder`.
- Reused clips are labeled as placeholders in both badge and Status. Neither surface may say the unchanged sprite is wearing sleepwear or the Core Day Outfit.
- The vignette itself says `WARDROBE PLACEHOLDER` and `sleepwear -> day outfit`; this is a visible activity cue, not outfit-state authority.
- During Finishing, `Next` names the next Behavior and then `Breakfast not in this run -> Ambient`.
- Natural completion uses outcome `morning_routine_preview_complete`, clears all semantic/vignette fields, and says `outfit change remains placeholder`. It may claim the placeholder Morning Routine path completed, but not a real day outfit, final Morning art, Breakfast entry, or the full Core Day.

### Showcase promise

From one tray action, Mic can watch the accepted wake and brushing sequence continue into a calmly paced, clearly staged Getting Dressed placeholder Activity. The temporary wardrobe context makes the intention readable, body and semantic labels remain synchronized, and the app tells the truth that no real outfit art or persistent wardrobe switch occurred.

### Operator demo script

1. Run `npm start`; wait for the visible pet and `[pet-shell] tray surface ready`.
2. Open tray `Status...`; confirm `Now` is first and no wardrobe vignette is visible.
3. Click `Core Day: Morning Dress Preview (~69s)`.
4. Confirm accepted Sleep/Waking Up and Brushing Teeth occur unchanged.
5. Confirm Getting Dressed enters Preparing, Changing, and Finishing in order; the wardrobe vignette appears only for this Activity; every body block remains visible long enough to read the pet-side badge; `Now` matches each beat.
6. Let it finish; confirm the vignette disappears, Ambient recovers, and the terminal copy says Breakfast is outside this run and the outfit change remains a placeholder.

### Failure / recovery script

1. Start the preview and wait for `Getting Dressed / Changing / Change Clothes`.
2. Click `Stop Core Day: Morning Dress Preview`.
3. Require one immediate cancelled terminal, Ambient body recovery, wardrobe-vignette removal, cleared dressing badge/context, and zero later Step Out/Finishing beat.
4. Restart; require fresh Sleep Block, zero prior loop/Behavior counts, one wardrobe vignette only when Getting Dressed begins, one ordered completion, and no persisted outfit/wardrobe change.

### Quick Mic test card

#### Happy path

1. `npm start` -> tray `Status...` -> `Core Day: Morning Dress Preview (~69s)`.
2. Watch the accepted Sleep/Waking Up and Brushing Teeth path, then compare the body, vignette, pet-side badge, and `Now` through Preparing, Changing, and Finishing.
3. Check that every dressing beat is readable, every clip is labeled placeholder, and the wardrobe vignette appears/disappears with Getting Dressed only.
4. Let it finish; expect `Breakfast not in this run`, `outfit change remains placeholder`, and Ambient.

#### Stop / restart

1. Start again and stop during Changing / Change Clothes.
2. Expect immediate cancellation, no wardrobe-vignette or semantic residue, no late Step Out/Finishing beat, and no wardrobe setting change.
3. Restart and expect a fresh complete sequence exactly once.

#### Pass / fail checklist

- [ ] Accepted M2-R1 Sleep/Waking Up and M2-R2 Brushing Teeth did not regress.
- [ ] Getting Dressed showed Preparing -> Changing -> Finishing in order.
- [ ] Every body beat held long enough to read the matching badge and `Now` row.
- [ ] The wardrobe vignette was unmistakably temporary and did not imply a real outfit asset or interactive prop.
- [ ] Completion claimed only the placeholder Morning Routine path, not a rendered day outfit, final Morning art, Breakfast entry, or the full Core Day.
- [ ] Stop removed vignette/context immediately; restart was fresh and completed once.

### Deterministic acceptance bar

- The internal graph resolves Waking Up -> Brushing Teeth -> Getting Dressed exactly once per preview; it does not reroll or skip accepted predecessors.
- Preparing requires Settle At Wardrobe and Choose Day Outfit; Changing requires all three ordered dressing Behaviors; Finishing requires Check Fit, Fold Sleepwear, and Ready For Breakfast.
- Loop completion alone cannot complete a Phase or Activity. Semantic target, required Behavior counts, and a safe full-loop boundary must all agree.
- The wardrobe vignette is first-party, non-interactive, reversible, idempotent, and absent before Getting Dressed and after completion, cancellation, failure, quit, and fresh restart.
- The dressing config and runtime carry explicit placeholder/outfit-honesty facts; no code path writes `settings.wardrobe`, profile files, Content Pack registry state, or a real active outfit.
- Invalid/unknown Activity, Behavior, Animation, target, or overlay declarations refuse before clocks, counts, semantic revision, target state, or vignette state mutate.
- Every semantic revision is owner-observable event-first in `Now` and the pet-side badge; the slower Status poll is not transition authority.
- Natural completion is `morning_routine_preview_complete`, names Breakfast as unavailable, and clears dressing fields without claiming real outfit, final Morning art, or full-day completion.
- Accepted M2-R1 and M2-R2 happy, terminal, Status, badge, cadence, speech, station, and stop/restart checks remain green.
- Targeted checks, `npm run check`, `npm run check:acceptance`, `git diff --check`, exact dirty-path scope, and isolated startup pass before Mic receives the card.

### Explicit cut / defer

- No Breakfast or later Core Day Activity.
- No real sleepwear/day-outfit assets, visible outfit swap, wardrobe inventory, persisted outfit selection, player outfit control, Content Pack outfit registration, or save migration.
- No dresser/wardrobe Environmental Prop, placement, interaction, occupancy, movement, layout, or Activity Offer authority.
- No 2DFactory purchase/use, production rig work, modular compositing, sockets/occlusion/cache architecture, 16-direction support, or Content Pack schema evolution.
- No preload/IPC expansion, provider/model/save work, commit, push, packaging, publication, or external action.

### Approval boundary

Mic returned the implementation `GO M2-R3` on `2026-08-30`, then returned `GO M2-R3` on the exact happy plus stop/restart checkpoint after Build Gate. The run is terminal accepted. No Breakfast, real outfit, Environmental Prop, art/pipeline, or other next-run scope is admitted.

### M2-R3 Value Receipt - Accepted (`2026-08-30`)

| Item | Result |
|---|---|
| Player capability now real | Start one `~69s` tray preview that preserves the accepted Sleep/Waking Up and Brushing Teeth path, then continues through `Getting Dressed / Preparing -> Changing -> Finishing`; stop during dressing and restart from a clean Sleep Block |
| Risk retired | The third required Morning Routine Activity now has data-defined semantic/Behavior order, loop-fenced preview timing, a reversible first-party wardrobe vignette, explicit unchanged-clothing/no-persistence facts, invalid-config refusal, and cancellation with no late transition |
| Working artifact | `config/core-day/morning-dress-preview.json`; composed Activity/Core Day runtimes; tray lifecycle; held `Dressing` state; renderer vignette; event-first badge/Status honesty; wardrobe SVG; deterministic and acceptance coverage |
| Exact Mic trial | `npm start` -> tray `Status...` -> `Core Day: Morning Dress Preview (~69s)` -> happy completion; start again and stop at `Getting Dressed / Changing / Change Clothes`; restart and complete |
| Expected visible result | Accepted wake/brush behavior remains unchanged; wardrobe placeholder appears only during Getting Dressed; readable body/badge/Now beats agree; completion returns Ambient and says `Breakfast not in this run` plus `outfit change remains placeholder`; stop clears all dressing presentation/context with no late beat |
| Automated proof | Witnessed RED/GREEN tracers; five targeted lanes green; `npm run check` exit `0`; acceptance `33/33`; `git diff --check` exit `0`; exact union scope `30/30`; isolated profile reached tray ready, visible pet, renderer healthy, then Mic closed the smoke window and PID absence was verified |
| Mic observation | `pass` - Mic explicitly returned `GO M2-R3` on the exact happy plus stop/restart card; no screenshot or copied Status transcript was supplied, so the owner ruling remains separately attributed from automated/startup evidence |
| Spend | Gear 1; independent dispatches `0 / 0`; correction `0 / 1`; wall time/tokens not exposed |
| Remaining gap | No M2-R3 acceptance gap remains; real outfit assets/compositing/persistence and later Core Day Activities remain separate, unadmitted work |
| Cut/defer | No Breakfast, Environmental Prop, wardrobe inventory/settings, visible clothing swap, Content Pack evolution, 2DFactory/art pipeline, preload/IPC, provider/save work, commit, or push |
| Recommendation | `GO accepted`; M2-R3 is terminal and no next run is admitted automatically |

## Owner Value Contract - Run 4: Full-Day Skeleton Preview

**Contract state:** `ITERATING / OWNER CORRECTION REQUESTED` (`2026-08-30`; M2-R4-C1 not admitted). The initial Gear-1 build used independent dispatches `0 / 0`; the one bounded correction remains available at `0 / 1` pending an exact correction Spec Gate.

### Direct scope answer

Yes. One M2-R4 run is intended to traverse the complete named sequence:

```text
Morning Routine
  -> Breakfast
  -> Morning Hobby/Work
  -> Lunch
  -> Afternoon Hobby/Rest
  -> Dinner
  -> Evening Leisure
  -> Wind-Down
  -> Sleep
```

The accepted initial Sleep lead-in remains ahead of Morning Routine so the M2-R1/R2/R3 path is preserved. At the other end, M2-R4 must **actually enter** `Sleep Block / Sleeping`, visibly hold its preview confirmation fence, then terminate cleanly as `full_day_skeleton_preview_complete` and restore Ambient. Merely listing Sleep as `Next`, stopping at Wind-Down, or silently looping into another day does not satisfy this contract.

This is a complete **semantic schedule skeleton**, not production completion of every anchor. New meal, hobby, rest, leisure, wind-down, and final-sleep body presentation stays explicitly placeholder. Real food play, Environmental Props, real outfit switching, media-reactive Activities, normal real-time operation, soft interruption handling, Mechanic Lab anchor controls, and the two-hour soak remain separately gated.

### Admission card

- Player-visible outcome or risk retired: from one tray action, the heroine visibly completes the accepted Morning Routine and then reaches every remaining Core Day anchor exactly once through final Sleep, with readable placeholder Activities, truthful live hierarchy, and residue-free stop/restart.
- Where Mic will see/play/inspect it: `npm start` -> tray -> `Status...` -> `Core Day: Full-Day Skeleton Preview (~2m23s)`.
- Consequence tier and named prohibited result: Tier B recoverable correctness; prohibited results are skipping/reordering/repeating an anchor, stalling between anchors, letting Animation completion become Activity or Routine authority, reporting final Sleep without entering it, implying placeholder meals are food gameplay, implying existing book/headphones cues are real media or Environmental Props, claiming an outfit changed, leaving any overlay/timer/semantic state after stop, or changing movement/preload/window authority.
- Delivery gear: Gear 1 Direct.
- Maximum independent agent dispatches: 0.
- Mic checkpoint: after Build Gate, run the happy and stop/restart cards and answer `GO M2-R4`, `CORRECT` with the first mismatch, or `RE-SCOPE / STOP`.
- Stop condition: one runnable source-frozen Full-Day Skeleton preview, required proof, M2-R4 Value Receipt, and exact Mic card exist; stop before any soft-interruption, normal-mode, Mechanic Lab, real outfit, Environmental Prop, food, media-depth, art/pipeline, soak, commit, or push work.

### Owner Value Contract

- Run ID: `M2-R4`.
- Player capability or risk retired: Mic can start one bounded preview and watch the heroine's accepted morning become the first complete semantic One Day With Her spine: all nine named anchors run in order, sustained Activities remain schedule-owned, finite Activities honor semantic and complete-loop fences, final Sleep is visibly entered, and cancellation/restart leaves no stale day state.
- Exact launch path: `npm start`.
- Exact player actions: open `Status...`; click `Core Day: Full-Day Skeleton Preview (~2m23s)`; leave the pet alone through final Sleep and terminal Ambient recovery; start again, stop during `Lunch / Eat Lunch / Eating / Eat Lunch`, confirm immediate cleanup and no later anchor, then restart and let one fresh run complete.
- Expected visible result: accepted Sleep/Waking Up/Brushing Teeth/Getting Dressed remains unchanged; Breakfast, Morning Hobby/Work, Lunch, Afternoon Hobby/Rest, Dinner, Evening Leisure, Wind-Down, and final Sleep follow exactly once; body, reversible context cue, badge, and `Now` agree; terminal copy says `Full-Day Skeleton preview complete -> Ambient`, `final Sleep entered`, and `meal/activity/outfit art remains placeholder`.
- Automated non-human proof: exact agenda and activity order; shared meal-variant behavior; finite semantic targets and complete-loop fences; sustained schedule exits; preview-only anchor-gap advancement; final-Sleep entry fence; invalid-config refusal before mutation; event-first Status/badge revisions; overlay lifecycle; cancellation/no-late-transition; clean restart; M2-R1/R2/R3 regressions; `npm run check`; `npm run check:acceptance`; `git diff --check`; exact dirty-path union; isolated startup and clean teardown.
- Allowed edit surface: new `config/core-day/full-day-skeleton-preview.json`; new `assets/overlays/meal-activity-placeholder.svg`; new `core-day-full-day-policy.js`; new `scripts/check-core-day-full-day-policy.js`; `core-day-activity-runtime.js`; `core-day-runtime.js`; `main.js`; `config/state-catalog.json`; `renderer.js`; `shell-observability.js`; `inventory-shell-renderer.js`; `scripts/check-core-day-activity-runtime.js`; `scripts/check-core-day-runtime.js`; `scripts/check-state-runtime.js`; `scripts/check-shell-observability.js`; `scripts/check-assets.js`; `scripts/run-acceptance-matrix.js`; `package.json`; this deliverable; `docs/plan/00-progress-tracker.md`; repo-root `STATUS.md`.
- Selected gear and dispatch budget: Gear 1 Direct; independent dispatches `0 / 0`; one bounded correction available at `0 / 1` after Mic's `GO M2-R4`.
- Stop condition: Build Gate passes and the isolated app is prepared for Mic; no M2-R5 or milestone-source-freeze work starts automatically.

### Exact fixture schedule and authority

M2-R4 uses a deterministic preview fixture agenda. The clock labels below are local-day offsets for this fixture, not a new locked player schedule, locale setting, save value, or claim that normal mode is integrated.

| Preview anchor | Fixture window | Activity authority | Preview transition policy |
|---|---:|---|---|
| Accepted Sleep lead-in | 06:55-07:00 | `Sleep Block / Sleeping` | Preserve accepted M2-R1/R2/R3 lead-in and presentation |
| Morning Routine | 07:00-07:30 | accepted Waking Up -> Brushing Teeth -> Getting Dressed | Preserve accepted graphs and `68.9s` presentation; after Activity completion, advance semantic time to the next anchor |
| Breakfast | 07:30-08:00 | Prepare Breakfast -> Eat Breakfast -> Clean Up | Complete all finite Activities, then advance to the next anchor |
| Morning Hobby/Work | 08:00-12:00 | Reading | Sustained until Routine boundary; preview shows its confirmation fence, then advances to the exact boundary |
| Lunch | 12:00-13:00 | Prepare Lunch -> Eat Lunch -> Clean Up | Same shared meal system with `mealVariant=lunch` |
| Afternoon Hobby/Rest | 13:00-17:30 | Resting | Sustained until Routine boundary; preview confirmation then exact boundary advance |
| Dinner | 17:30-18:30 | Prepare Dinner -> Eat Dinner -> Clean Up | Same shared meal system with `mealVariant=dinner` |
| Evening Leisure | 18:30-21:30 | Listening | Sustained local placeholder; preview confirmation then exact boundary advance |
| Wind-Down | 21:30-22:00 | Getting Ready For Sleep | Complete the finite wind-down Activity, then advance to final Sleep |
| Sleep | begins 22:00 | `Sleep Block / Sleeping` | Enter the Routine, show seven complete `Sleep` loops, complete the preview, and recover Ambient; do not simulate the overnight duration or start another day |

Rules:

- `SimulationClock` and `LifeScheduler` remain the only simulated-time and Routine-window authority. M2-R4 must not become a direct animation macro.
- The fixed agenda is validated before the clock, scheduler, Activity counts, target state, or presentation changes.
- Finite Activities may complete before their fixture window ends. The preview emits an observable `routine_complete_hold`, then advances simulated time directly to the next anchor start; it does not burn wall time on empty schedule gaps.
- Sustained Behaviors do not receive fake semantic durations. Their preview loop minimum confirms the visible presentation, after which the coordinator advances simulated time to their real fixture boundary and the scheduler exits them.
- Every preview-only time advance emits one event-first semantic revision. Status must show `preview anchor advance`; a hidden jump, backward time, duplicate activation, or skipped scheduler transition fails the run.
- Normal mode, user-configurable times, timezone/DST behavior, cross-midnight recurrence, next-day rollover, and the real-time soak are explicitly not proven by this fixture.

### Exact Routine -> Activity -> Phase -> Behavior -> Animation graph

Internal FSM states remain subordinate legal/presentation support and are not inserted into the product hierarchy.

| Anchor / Routine | Activity | Phase | Behavior | Animation / context | Class and exit authority |
|---|---|---|---|---|---|
| Accepted Sleep lead-in | Sleeping | Sustained | Sleep | `Sleep` + `sleepZ`; accepted placeholder | Sustained; accepted scheduler boundary |
| Morning Routine | Waking Up | Stirring -> Rising -> Settling | accepted M2-R1 Behaviors | `Fidget` -> `GetUp` -> `IdleReady` | Accepted semantic targets/counts/full-loop fences unchanged |
| Morning Routine | Brushing Teeth | Preparing -> Engaged -> Finishing | accepted M2-R2 eight-Behavior graph | accepted `IdleReady`/`Fidget` + hygiene placeholder | Accepted 90-second semantic target and readable cadence unchanged |
| Morning Routine | Getting Dressed | Preparing -> Changing -> Finishing | accepted M2-R3 eight-Behavior graph | accepted `IdleReady`/`Fidget` + wardrobe placeholder | Accepted 150-second semantic target and readable cadence unchanged |
| Breakfast | Prepare Breakfast | Preparing | Prepare Breakfast | `Fidget` 4 loops + `MEAL PLACEHOLDER` | Finite repeated; 120 simulated seconds + required loops + legal boundary |
| Breakfast | Eat Breakfast | Eating | Eat Breakfast | `Sit` 5 loops + same meal cue | Finite repeated; 300 simulated seconds + required loops + legal boundary |
| Breakfast | Clean Up | Finishing | Clean Breakfast Place | `Fidget` 4 loops + same meal cue | Finite repeated; 120 simulated seconds + required loops + legal boundary |
| Morning Hobby/Work | Reading | Engaged | Read Quietly | `Sit` 6-loop preview fence + existing `book` cue | Sustained; Routine boundary exits; loop count is preview confirmation only |
| Lunch | Prepare Lunch | Preparing | Prepare Lunch | `Fidget` 4 loops + `MEAL PLACEHOLDER` | Finite repeated; 120 simulated seconds + required loops + legal boundary |
| Lunch | Eat Lunch | Eating | Eat Lunch | `Sit` 5 loops + same meal cue | Finite repeated; 300 simulated seconds + required loops + legal boundary |
| Lunch | Clean Up | Finishing | Clean Lunch Place | `Fidget` 4 loops + same meal cue | Finite repeated; 120 simulated seconds + required loops + legal boundary |
| Afternoon Hobby/Rest | Resting | Engaged | Afternoon Rest | `SitAlt` 6-loop preview fence; no overlay | Sustained; Routine boundary exits; loop count is preview confirmation only |
| Dinner | Prepare Dinner | Preparing | Prepare Dinner | `Fidget` 4 loops + `MEAL PLACEHOLDER` | Finite repeated; 120 simulated seconds + required loops + legal boundary |
| Dinner | Eat Dinner | Eating | Eat Dinner | `Sit` 5 loops + same meal cue | Finite repeated; 300 simulated seconds + required loops + legal boundary |
| Dinner | Clean Up | Finishing | Clean Dinner Place | `Fidget` 4 loops + same meal cue | Finite repeated; 120 simulated seconds + required loops + legal boundary |
| Evening Leisure | Listening | Engaged | Listen Quietly | `IdleReady` 6-loop preview fence + existing `headphones` cue | Sustained; Routine boundary exits; no media/provider completion authority |
| Wind-Down | Getting Ready For Sleep | Putting Day Away | Put Day Away | `Fidget` 4 loops | Finite repeated; 120 simulated seconds + required loops + legal boundary |
| Wind-Down | Getting Ready For Sleep | Settling | Settle Down | `SitDown` 4 loops | Finite repeated placeholder; 120 simulated seconds + required loops + legal boundary |
| Wind-Down | Getting Ready For Sleep | Ready | Ready For Sleep | `IdleReady` 3 loops | Finite repeated placeholder; 60 simulated seconds + required loops + legal boundary |
| Sleep | Sleeping | Sustained | Sleep | `Sleep` 7-loop preview fence + `sleepZ` | Sustained; actual Routine entry is mandatory; preview terminal fence then Ambient recovery |

The three meal Routines share one validated meal Activity recipe with explicit `breakfast`, `lunch`, and `dinner` variants. Variant labels may change semantic text only; they may not branch into three engines, create consumables, inventory, nutrition, hunger, care pressure, table occupancy, or food interaction.

Presentation stays narrow: meals, Afternoon Rest, and Wind-Down use held `Idle` with Behavior-level clip/overlay overrides; Reading uses existing `Reading`; Listening uses existing `MusicChill`; Sleep uses existing `Sleep`. Each is reactivated only from a semantic Behavior revision. Internal state or clip completion cannot advance the graph, and M2-R4 adds no competing state-phase timer.

### Semantic, presentation, and Animation timing

The three time domains remain independent:

1. **Simulated/game time:** fixture agenda plus finite Activity targets; preview rate remains `60x` while a finite semantic target is advancing.
2. **Wall presentation time:** admitted readable loop minima plus preview-only anchor advances; this is the tray estimate.
3. **Animation-loop time:** current manifest `frameCount / fps`; it fences presentation but never owns Activity or Routine completion.

Finite meal targets are `120s Prepare + 300s Eat + 120s Clean = 540 simulated seconds` per meal. Wind-Down is `120s + 120s + 60s = 300 simulated seconds`. Sustained Reading, Resting, Listening, and Sleep remain schedule/context owned rather than receiving invented finite targets.

Current manifest facts and derived wall budget:

| Presentation block | Derivation | Wall time |
|---|---:|---:|
| Accepted Sleep -> complete Morning Routine | accepted M2-R3 source-freeze value | 68.9 s |
| One meal Routine | `Fidget` 4 x 0.9 + `Sit` 5 x 1.125 + `Fidget` 4 x 0.9 | 12.825 s |
| Three meals | 3 x 12.825 | 38.475 s |
| Reading | `Sit` 6 x 1.125 | 6.75 s |
| Afternoon Rest | `SitAlt` 6 x 1.125 | 6.75 s |
| Evening Listening | `IdleReady` 6 x 1.125 | 6.75 s |
| Wind-Down | `Fidget` 4 x 0.9 + `SitDown` 4 x 0.9 + `IdleReady` 3 x 1.125 | 10.575 s |
| Final Sleep confirmation | `Sleep` 7 x (10 / 14) | 5.0 s |
| **Full presentation budget** | 68.9 + 38.475 + 20.25 + 10.575 + 5.0 | **143.2 s = 2m 23.2s** |

The tray label is therefore `Core Day: Full-Day Skeleton Preview (~2m23s)`. These values exclude app startup and owner click time. If a semantic target has not elapsed when its visible loop minimum finishes, presentation continues to the next legal full-loop boundary. If the semantic target finishes first, simulated time pauses until the required loop/count fence passes.

### Placeholder and presentation truth

- Accepted hygiene and wardrobe placeholders remain unchanged. Clothing/body pixels stay unchanged for the whole M2-R4 preview.
- One first-party, non-interactive, session-owned `MEAL PLACEHOLDER` cue with overlay ID `mealActivityPlaceholder` appears only during Prepare/Eat/Clean meal Activities. The badge and Status identify Breakfast, Lunch, or Dinner; the generic cue itself does not pretend to be food, a table, kitchen, inventory item, consumable, or Environmental Prop.
- The existing `book` cue during Reading and `headphones` cue during Listening are temporary presentation bindings. They do not prove persistent objects, Prop Pack instances, a work system, a library/catalog, active audio, media transport, provider integration, title awareness, or the separately gated Media Companionship Activity lifecycle.
- Afternoon Rest and Wind-Down use existing body clips without a new environmental cue. `Sit`, `SitAlt`, `SitDown`, `Fidget`, `IdleReady`, and `Sleep` remain labeled `placeholder` wherever the manifest or contract does not claim authored final motion.
- Wind-Down does not switch to sleepwear. Status must say `sleepwear switch not in this run; clothing pixels unchanged` before final Sleep.
- Every session-owned cue is removed idempotently on Activity exit, Routine exit, completion, stop, failure, quit, and fresh restart. No cue may become placeable, interactive, persistent, or schedule-deployed.

### Status, badge, and terminal truth

- The accepted seven-row `Now` card remains the sole Core Day semantic authority: `Routine`, `Activity`, `Phase`, `Behavior`, `Animation`, `Timing`, and `Next`.
- `Timing` includes the fixture anchor position as `Anchor N/9`, the `60x` semantic rate or sustained/held condition, and `preview anchor advance` when the coordinator compresses a schedule gap. The initial accepted Sleep lead-in is labeled `Prelude`, not a tenth day anchor.
- `Next` names the next Behavior, then Activity, then Routine. No routine may be reported as current before scheduler authority activates it.
- The pet-side badge keeps the three-line grammar: `<Activity>`; `<Phase> · <Behavior>`; `<Animation> · placeholder`. Meal variant labels and final Sleep must fit the existing bounded badge.
- During Reading and Listening, Status says `local schedule placeholder`; it must not display a fabricated title, source, playback state, or provider.
- Final Sleep must show `Routine: Sleep Block`, `Activity: Sleeping`, `Behavior: Sleep`, and `Animation: Sleep · placeholder` for seven complete loops. Only then may the runtime emit `full_day_skeleton_preview_complete`.
- Natural completion removes every cue and semantic session field, restores Ambient, and says `Full-Day Skeleton preview complete -> Ambient`, `final Sleep entered`, and `meal/activity/outfit art remains placeholder`. It must not claim normal mode, a completed overnight duration, next-day rollover, real outfit switching, final art, food gameplay, Environmental Props, soft interruptions, or milestone M2 acceptance.

### Showcase promise

From one tray action, Mic can watch the accepted Morning Routine stop being an isolated vignette and become the head of a complete day: three meals, a morning reading block, afternoon rest, evening listening, wind-down, and actual entry into final Sleep. Every anchor is readable and truthful, the scheduler remains in charge, and the app makes placeholder debt obvious instead of dressing scaffolding up as production depth. Tiny semantic dragon: slain, not taxidermied.

### Operator demo script

1. Run `npm start`; wait for the visible pet and `[pet-shell] tray surface ready`.
2. Open `Status...`; confirm `Now` is first and no meal/book/headphones/wardrobe/hygiene cue is stale.
3. Click `Core Day: Full-Day Skeleton Preview (~2m23s)`.
4. Confirm the accepted initial Sleep and Morning Routine sequence is unchanged.
5. Leave the pet alone and read the badge/`Now` chain through Breakfast -> Morning Hobby/Work -> Lunch -> Afternoon Hobby/Rest -> Dinner -> Evening Leisure -> Wind-Down -> Sleep.
6. Confirm every meal uses the same honest meal cue with the correct variant label, each flexible anchor uses its contracted sustained Activity, and no routine repeats or stalls.
7. At final Sleep, require visible `Sleep` + `sleepZ` for seven complete loops; then require one clean Ambient recovery and truthful `full_day_skeleton_preview_complete` terminal copy.

### Failure / recovery script

1. Start the full-day preview and wait for `Lunch / Eat Lunch / Eating / Eat Lunch`.
2. Click `Stop Core Day: Full-Day Skeleton Preview`.
3. Require one immediate cancelled terminal, Ambient recovery, removal of the meal cue and all other session-owned overlays, cleared badge/semantic context, and zero later Afternoon/Dinner/Evening/Wind-Down/Sleep transition.
4. Restart. Require the accepted initial Sleep lead-in, `Anchor 1/9` Morning Routine, zero prior counts/targets, and one complete ordered day ending in final Sleep exactly once.

This manual path proves explicit preview cancellation/restart only. Dialog, drag, prop placement, connected-agent work, media context, and safety-hold resume/adapt/skip behavior remain M2-R5-or-later scope and are not silently claimed by R4.

### Quick Mic test card

#### Happy path

1. `npm start` -> tray `Status...` -> `Core Day: Full-Day Skeleton Preview (~2m23s)`.
2. Leave it alone through all nine named anchors; compare body/cue, badge, and `Now` at each transition.
3. Confirm final Sleep is visibly entered, not merely named as next.
4. Expect one Ambient recovery with `full_day_skeleton_preview_complete` and explicit placeholder/fidelity debt.

#### Stop / restart

1. Start again; stop during `Lunch / Eat Lunch`.
2. Expect immediate cancellation, no overlay/semantic residue, and no later day transition.
3. Restart; expect a fresh Prelude -> Anchor 1/9 path and one complete ordered day through final Sleep.

#### Pass / fail checklist

- [ ] Accepted M2-R1/R2/R3 morning behavior and cadence did not regress.
- [ ] The exact sequence was Morning Routine -> Breakfast -> Morning Hobby/Work -> Lunch -> Afternoon Hobby/Rest -> Dinner -> Evening Leisure -> Wind-Down -> Sleep.
- [ ] Every anchor was readable in body/cue, badge, and `Now`; no anchor repeated, skipped, stalled, or activated early.
- [ ] Meals, book/headphones, wind-down, sleep, and outfit truth remained unmistakably placeholder and non-persistent.
- [ ] Final Sleep was actually current for seven complete loops before terminal Ambient recovery.
- [ ] Stop during Lunch removed all M2-R4 state immediately; restart began fresh and completed exactly once.

### Deterministic acceptance bar

- The fixture agenda validates all ten scheduler items (accepted Sleep prelude plus nine named day anchors), unique anchor IDs, exact order/windows, no overlap, fixed meal variants, and one final Sleep entry before any mutation.
- The accepted Waking Up -> Brushing Teeth -> Getting Dressed graphs and `68.9s` presentation remain behaviorally equivalent in their existing preview modes and semantically equivalent inside M2-R4.
- Breakfast, Lunch, and Dinner share one normalized meal recipe. Each variant requires Prepare -> Eat -> Clean exactly once; no variant creates separate transition code or persistent state.
- Finite Activity/Phase exit requires semantic target, required Behavior/count completion, and legal full-loop boundary. Animation completion alone is insufficient.
- Reading, Resting, Listening, and final Sleep are sustained. The preview confirmation loop count cannot become normal semantic duration authority; only Routine/context authority exits them.
- Preview anchor advances are forward-only, event-first, and occur only after the current Routine's finite completion or sustained confirmation fence. Every scheduled anchor becomes active exactly once and no hidden idle gap creates wall-time dead air.
- Final Sleep becomes the actual current Routine/Activity and completes seven `Sleep` loops before `full_day_skeleton_preview_complete`; Wind-Down completion or a `Next: Sleep` label alone fails.
- The meal cue and reused overlays resolve through real state/renderer authority with no fallback and are absent before their Activity and after exit, cancel, failure, quit, and restart.
- Stop at Lunch emits one cancelled terminal, prevents all late callbacks/anchor advances, restores Ambient, and permits a clean restart with zero prior clocks/counts/targets/cues.
- Invalid/unknown Routine, Activity, meal variant, Phase, Behavior, Animation, target, overlay, schedule window, or loop declaration refuses before clock/scheduler/activity/revision/presentation mutation.
- `Now` and the pet-side badge receive every semantic revision event-first. Status polling cannot be the only observation path for a short meal or transition.
- No code path writes profile/save/settings, wardrobe/outfit, inventory/food, Content/Prop Pack, media/provider, Environmental Prop, or player-memory state.
- Accepted M2-R1/R2/R3 happy, terminal, Status, badge, cadence, speech, overlay, invalid-config, cancellation, and restart checks remain green.
- Targeted full-day policy/runtime/state/observability/asset checks, `npm run check`, `npm run check:acceptance`, `git diff --check`, exact dirty-path union, isolated startup, and clean teardown pass before Mic receives the card.

### Planned TDD tracers after approval

1. **Agenda and shared meal policy:** RED on missing full-day config/policy; GREEN on exact anchor validation, meal variants, finite targets, sustained declarations, timing derivation, and reject-before-mutation.
2. **Routine and Activity progression:** RED on missing post-Morning handoff; GREEN on all nine anchors, finite/sustained authority, preview anchor advances, mandatory final Sleep entry, cancellation, and clean restart.
3. **Real app presentation and truth:** RED on missing tray/state/overlay/Status bindings; GREEN on the `~2m23s` tray path, meal cue, reused book/headphones/sleep cues, event-first badge/`Now`, terminal honesty, acceptance row, and M2-R1/R2/R3 regressions.

### Explicit cut / defer

- No real meal art, food item, plate, table, kitchen, consumable, inventory, hunger/nutrition, feeding, player participation, care pressure, or M4 interaction mechanic.
- No persistent Environmental Prop, Prop Instance, use anchor, placement/rotation/return, occupancy, Activity Offer, saved layout, Prop Pack evolution, or schedule-driven deployment.
- No real day/sleep outfit asset, visible clothing swap, sleepwear transition, wardrobe inventory/settings, persistence, compositing, outfit-family coverage, Content Pack registration, save migration, or art-pipeline purchase/use.
- No real work system, hobby choice pool, media title/source/playback, Spotify/provider control, approved Watching/Listening session lifecycle, or Media Companionship implementation expansion.
- No user-configurable normal schedule, real-time normal-mode integration, soft interruption resume/adapt/skip, Mechanic Lab anchor jump UI, cross-midnight/next-day recurrence, two-hour soak, or M2 milestone acceptance.
- No new movement/locomotion/monitor authority, preload/IPC expansion, broad `main.js` refactor, provider/model/memory work, executable content, public mod support, commit, push, packaging, publication, or external action.

### Approval boundary

Mic returned `CORRECT` on `2026-08-31`: Breakfast, Lunch, and Dinner do not hold the heroine at one location; the meal cue can remain visible while the pet slides across the desktop, animation presence varies by Phase/Behavior, and the first hitch/flash begins immediately after Morning Routine before Breakfast stabilizes. This is an M2-R4 Acceptance NO-GO. Primea may investigate and draft M2-R4-C1, but no correction source is admitted until Mic approves the exact bounded correction contract. No later M2 run is admitted automatically.

Mic returned `GO M2-R4-C1` on `2026-08-31` after the corrected meal/handoff plus Lunch stop/restart card. M2-R4-C1 and the owning M2-R4 run are terminal accepted. The ruling is owner evidence; no screenshot or copied Status transcript was supplied. No later M2 run, transition-wandering slice, milestone closure, commit, or push is admitted automatically.

## Owner Value Contract - Run 4 Correction 1: Behavior-Scoped Movement Ownership

**Contract state:** `ACCEPTED` (`2026-08-31`; Mic ruling: `GO M2-R4-C1`)

**Revision note:** the first C1 draft proposed holding autonomous movement for the entire running Core Day session. Mic correctly rejected that premise before admission because normal Core Day spans the day and must leave room for self-directed wandering between scheduled Activities. That draft was withdrawn at `0 / 1`; this revised contract replaced it rather than stacking another scope layer, and Mic's approval below spent the correction as `1 / 1`.

- Correction ID: `M2-R4-C1`.
- Root-cause probe: `node C:/Users/micma/AppData/Local/Temp/m2r4-meal-authority-probe.js` returned `[m2r4-meal-authority-probe] CONFIRMED hold=Idle meal=Idle ambient=true autonomousRoamConsultsAmbientState=true` without production edits.
- Root cause: meal presentation and the inter-Routine hold both activate `Idle`; `Idle` is an ambient state; `shouldRoamAutonomously()` therefore permits the roam controller to call `beginRoamLeg()`, which overwrites the held meal presentation with `Roam` plus `Walk`/`Pace`/`Run` and moves the Electron window. The next Core Day semantic revision reasserts the meal `Idle` presentation, producing the observed meal -> unrelated state -> meal flash/churn. Sink and wardrobe do not exhibit the defect because `Hygiene` and `Dressing` are non-ambient states.
- Player-visible outcome or risk retired: throughout Breakfast, Lunch, and Dinner, the heroine remains at one desktop position from the first Prepare cue until Clean Up exits; `Fidget -> Sit -> Fidget` placeholder clips may change by Behavior, but autonomous roam cannot move the window or overwrite the meal presentation. Movement ownership is scoped to the current Behavior, not the whole Core Day: inter-Activity holds release the stationary claim so future normal scheduling can wander, choose a spot, or travel to an Activity/Prop anchor before the next stationary Behavior begins.
- Where Mic will see/play/inspect it: `npm start` -> tray -> `Status...` -> `Core Day: Full-Day Skeleton Preview (~2m23s)`; observe all three meals and the Morning-to-Breakfast handoff, then stop a second run during `Lunch / Eat Lunch`.
- Consequence tier: `Tier B` recoverable correctness.
- Named prohibited result: hiding the SVG while movement continues; treating `Core Day running` as a day-long movement lock; disabling autonomy between Activities or after Core Day ends; adding a kitchen/table/Prop Instance/saved location; changing the accepted nine-anchor graph, meal timing, loop fences, outfit truth, or final-Sleep terminal; allowing a stationary Behavior that reuses `Idle`/`MusicChill` to grant autonomous movement authority.
- Delivery gear: `Gear 1 - Direct`.
- Maximum independent agent dispatches: `0`.
- Correction budget: `1 / 1`; Mic approved this exact revised contract and spent the single bounded M2-R4 correction.
- Mic checkpoint: after corrected Build Gate, run the full happy path plus Lunch stop/restart and answer `GO M2-R4-C1`, `CORRECT` with the first remaining mismatch, or `RE-SCOPE / STOP`.
- Stop condition: corrected movement/handoff authority is RED/GREEN proven, targeted/full/acceptance/hygiene/scope lanes pass, an isolated app starts and tears down cleanly, the corrected Value Receipt and exact owner card are synchronized, and no later M2 work begins. A second failure of this same checkpoint stops for Mic; there is no second correction cycle.

### Exact correction behavior

1. Add a pure Core Day movement-mode policy over the coordinator snapshot. Current vocabulary is `stationary` or `ambient`; it is shaped so a later admitted Activity may add an explicit `travel_to_target`/locomotion Behavior without changing Routine-level authority.
2. An active non-locomotion Activity Behavior owns `stationary` placement even when its visual presentation deliberately reuses ambient `Idle` or `MusicChill`. For M2-R4 that includes every Prepare/Eat/Clean Up meal Behavior and the current seated/resting/listening/Sleep placeholder Behaviors.
3. `routine_complete_hold`, no-session, `completed`, `cancelled`, and failure-cleanup states do not own stationary placement. They release the Behavior claim so Ambient autonomy is available between Activities and after terminal cleanup.
4. Entering any stationary Behavior immediately calls the existing movement cancellation path before StateRuntime presentation activation. While that Behavior remains current, autonomous roam cannot call `beginRoamLeg()`, overwrite it with `Roam`, or move the Electron window through `applyWindowBounds()`.
5. Entering a later stationary Behavior cancels any in-progress autonomous transition movement before its body/cue presentation begins. Exiting it releases only that Behavior claim; it does not disable normal roaming for the rest of Core Day.
6. Resolve `routine_complete_hold` as a truthful no-overlay transition presentation: retain Routine/Activity/Phase/Behavior completion context, clear the departing overlay/target, and expose Ambient movement availability rather than empty or falsely stationary context.
7. On natural completion, manual stop, cancellation, failure, or quit, clear the movement mode and session cues/context idempotently, restore Ambient `Idle`, and permit normal roam scheduling.
8. The accelerated fixture advances from one anchor to the next too quickly to promise a visible autonomous wander in this correction. C1 preserves the authority seam but does not add transition duration, destination choice, travel Animation, Prop lookup, or a new anchor to the accepted `143.2s` graph.
9. Future normal-mode shape is explicitly compatible: `inter-Activity Ambient -> choose spot or resolve Prop use anchor -> travel Behavior -> stationary Activity Behavior -> release to Ambient`. Existing Prop authority already reserves `move_to_anchor`, persisted last-valid transforms, opt-in schedule deployment, and adapt/skip when no usable instance exists.
10. “Like sink/wardrobe” means stationary Activity ownership only. M2-R4-C1 does not navigate to or persist a kitchen/table location and does not add Environmental Prop, occupancy, placement, Activity Offer, save, or Content Pack authority.

### Strict TDD and proof

1. First production RED: extend `scripts/check-core-day-runtime.js` so current source fails because Behavior-scoped movement mode does not exist/is not consulted, meal snapshots remain roam-eligible, and `routine_complete_hold` loses semantic context.
2. Minimal GREEN only in `core-day-runtime.js` and `main.js`; no timing/config/asset/renderer change unless the RED proves one is necessary.
3. Deterministically traverse Breakfast, Lunch, and Dinner through Prepare/Eat/Clean Up and prove `stationary` for every meal semantic revision; prove current Reading, Resting, Listening, Wind-Down, and final Sleep stationary Behaviors also reject ambient roam.
4. Prove every `routine_complete_hold` returns `ambient`, that entering the next stationary Behavior cancels transition movement, and that completion/cancellation remain `ambient` with clean recovery.
5. Prove main refuses autonomous roam only while movement mode is `stationary`; it must not use `snapshot.status === "running"` or equivalent whole-session gating.
6. Prove the truthful no-overlay transition context remains visible and no accepted timing, anchor, target, clip-loop, or placeholder truth changes.
7. Rerun `node scripts/check-core-day-runtime.js`, all six M2-R4 targeted lanes, `npm run check`, `npm run check:acceptance`, `git diff --check`, the exact dirty-path union, isolated startup/teardown, and the corrected owner card.

### Allowed edit surface

- `core-day-runtime.js`
- `main.js`
- `scripts/check-core-day-runtime.js`
- this active deliverable
- `docs/plan/00-progress-tracker.md`
- repo-root `STATUS.md`

Everything else is prohibited unless a witnessed RED proves the named correction cannot be completed inside this surface and Mic explicitly re-scopes it.

### M2-R4-C1 Value Receipt - Corrected Build Gate (`2026-08-31`)

| Item | Result |
|---|---|
| Player capability now real | During every Breakfast/Lunch/Dinner Prepare, Eat, and Clean Up Behavior, autonomous roam cannot replace the meal presentation or move the heroine's window; inter-Activity holds and terminal cleanup remain Ambient so Core Day does not become a day-long movement lock |
| Risk retired | Movement authority is now Behavior-scoped rather than inferred from visual State ID: stationary Activities may safely reuse `Idle`/`MusicChill`, while `routine_complete_hold`, completion, cancellation, and no-session states release autonomy |
| Working artifact | Pure `stationary`/`ambient` Core Day movement policy; main-process movement-mode tracking; immediate `cancelRoamMotion()` on stationary entry; roam-gate refusal only for `stationary`; truthful no-overlay handoff presentation retaining Routine/Activity/Phase/Behavior context |
| Exact Mic trial | `npm start` -> `Status...` -> `Core Day: Full-Day Skeleton Preview (~2m23s)` -> observe Morning-to-Breakfast plus all three meals; second run stop during `Lunch / Eat Lunch`; restart and complete |
| Expected visible result | Meal cue and `Fidget -> Sit -> Fidget` placeholder body remain at one desktop position for each complete meal; no unrelated Roam/Walk/Pace/Run flash or slide; handoffs remain truthful; stop clears the cue and releases Ambient movement; no persistent kitchen/table/Prop location is claimed |
| Automated proof | Required REDs witnessed; six targeted lanes green; real 143.2-second coordinator traversal proves all nine meal steps stationary and holds/terminal Ambient; `npm run check` exit `0`; acceptance `34/34`; `git diff --check` exit `0`; exact dirty scope `34/34` |
| Isolated smoke | Profile `run-mthm9xby-00b12eadc8bfb1d52e58a32c` reached tray ready, visible heroine, healthy renderer, and ready Prop World; launcher exit left Electron PID `63052`, Mic closed the isolated app, and exact PID/window absence was then verified |
| Mic observation | `pass`; Mic explicitly returned `GO M2-R4-C1` on the corrected owner card. No screenshot or copied Status transcript was supplied, so the owner ruling remains separately attributed from automated/startup evidence |
| Spend | Gear 1 Direct; dispatches `0 / 0`; correction `1 / 1`; wall time/tokens not exposed |
| Remaining gap | No M2-R4/C1 acceptance gap remains. Authored transition wandering, normal-mode schedule, real props/food/outfits/media, later Core Day work, and M2 milestone closure remain separate and unadmitted |
| Cut/defer | No authored transition wandering, choose-spot/travel Behavior, normal-mode schedule, kitchen/table/Prop Instance, persisted position, real food, outfit, media, or later M2 work |
| Recommendation | `GO accepted`; M2-R4/C1 is terminal, and no later run begins automatically |

## Repository Checkpoint (`2026-09-01`)

- Mic explicitly authorized committing and pushing the current M2 stopping point after fresh verification.
- Exact boundary: 34 changed paths containing accepted M2-R1 through M2-R4/C1 runtime, config, placeholder assets, deterministic checks, and synchronized design/status records, plus this documentation-only M2-R5 proposal.
- Fresh pre-staging proof: `npm run check` exit `0`; `npm run check:acceptance` exit `0` with `34/34` automated checks passed.
- `core-day-activity-transition-policy.js` and `scripts/check-core-day-activity-transition-policy.js` are absent. No M2-R5 implementation, normal-mode, outfit, interruption, Prop World, Mechanic Lab, soak, packaging, or publication work is included or admitted.
- Visible outcome for this closure session: `no visible app/runtime change`; the checkpoint preserves the previously accepted runnable app rather than starting another development run. No new Value Receipt is due.

## Proposed Owner Value Contract - Run 5: Autonomous Activity Transitions

**Contract state:** `DRAFT / NOT ADMITTED` (`2026-08-31`). This section authorizes discussion and documentation only. The M2-R5 Spec Gate is not passed, independent dispatches remain `0 / 0`, correction spend is `0 / 1`, and no source work may begin until Mic explicitly returns `GO M2-R5` on this exact contract.

### Candidate decision

Primea recommends Autonomous Activity Transitions as the next M2 run.

| Candidate | Value now | Why not first |
|---|---|---|
| **Autonomous Activity Transitions** | Converts the accepted R4/C1 movement seam into visible life: she deliberately walks to a new session-local spot before the next Activity instead of popping in place or relying on unrelated Ambient roam | **Recommended now**; bounded, art-independent, owner-visible, and directly prepares normal scheduling plus future Prop use anchors |
| Normal real-time schedule | Closes a central M2 gate and makes the day continuous outside preview | Broader startup/mid-Routine, local-time, recurrence, cross-midnight, recovery, and soak surface; first make handoffs visibly honest so normal mode does not soak placeholder pops |
| Day/sleep outfit switching | Highly visible and explicitly required by the M2 gate | Real rig/outfit/compositing prerequisites are still absent; another honesty-only placeholder would not buy the gate |
| Soft interruptions | Required for dialog, drag, prop placement, agent work, media, and safety holds | Best layered over a coherent travel/stationary/ambient movement model and a normal schedule, not used to define those authorities simultaneously |
| Mechanic Lab anchor jumps | Useful owner/developer leverage for later tuning | Developer convenience rather than the strongest next player-visible capability |
| Two-hour soak | Required terminal evidence | Validation last; do not spend two hours proving a day that still teleports between Activities |

### Admission card

- Player-visible outcome or risk retired: during the accepted Full-Day preview, the heroine visibly chooses and walks to a new safe session-local Activity spot before ten meaningful Activity entries; arrival, not clip completion or a random roam timer, unlocks the next stationary Behavior.
- Where Mic will see/play/inspect it: `npm start` -> tray -> `Status...` -> `Core Day: Autonomous Activity Transitions Preview (~2m43s)`.
- Consequence tier and named prohibited result: Tier B recoverable correctness; prohibited results are an Activity cue appearing before arrival, unrelated Ambient `Run`/`Pace`/window-inspect movement substituting for the authored walk, scheduler time outrunning the body, a stale destination moving the pet after stop/drag/restart, illegal or cross-display placement, Animation completion advancing the Activity, loss of fixed window/clamp authority, or silently creating a persistent Prop/use anchor.
- Delivery gear: Gear 1 Direct.
- Maximum independent agent dispatches: 0.
- Mic checkpoint: after Build Gate, run the happy path plus stop-during-travel/restart card and answer `GO M2-R5`, `CORRECT` with the first mismatch, or `RE-SCOPE / STOP`.
- Stop condition: one runnable source-frozen transitions preview, targeted/full/acceptance/hygiene/scope proof, Value Receipt, and exact owner card exist; stop before normal mode, generalized soft holds, Environmental Props, real outfits/food/media, Mechanic Lab, soak, milestone closure, commit, or push.

### Owner Value Contract

- Run ID: `M2-R5`.
- Player capability or risk retired: Mic can leave the heroine alone and watch scheduled Activities connect through deliberate body movement. The next Routine/Activity becomes current truthfully, enters a `Traveling` Phase, walks to one validated nearby spot, then begins its existing stationary presentation only after a token-correlated arrival or explicit bounded fallback.
- Exact launch path: `npm start`.
- Exact player actions: open `Status...`; click `Core Day: Autonomous Activity Transitions Preview (~2m43s)`; leave the pet untouched through final Sleep; compare each transition walk with the badge and `Now`; start a second run, stop during `Brushing Teeth / Traveling / Walk To Hygiene Spot`, confirm immediate cleanup, restart through that first transition, then stop the recovery run.
- Expected visible result: the accepted Prelude and full-day order remain unchanged. Ten transitions visibly use `Walk` only; the prior Activity cue clears before travel, the next Activity's station/context cue appears only after arrival, the badge and `Now` say exactly where she is going, and every arrived Activity holds its new location under accepted stationary authority. Stop cancels the walk and destination immediately; restart begins at a fresh Prelude with no snap toward the old target.
- Automated non-human proof: validated transition declarations; deterministic same-display destination planning; exact Activity/transition order; simulated-clock pause during travel; token/session/revision-correlated arrival; Animation-loop non-authority; no ambient roam or window-inspect takeover; arrival-before-stationary ordering; clamp/fixed-window invariants; no-target/blocked/drag/cancel/failure/quit cleanup; no late arrival; clean restart; accepted M2-R1 through M2-R4/C1 regressions; targeted lanes; `npm run check`; `npm run check:acceptance`; `git diff --check`; exact dirty-path union; isolated startup and teardown.
- Allowed edit surface: new `core-day-activity-transition-policy.js`; new `scripts/check-core-day-activity-transition-policy.js`; `config/core-day/full-day-skeleton-preview.json`; `core-day-full-day-policy.js`; `core-day-activity-runtime.js`; `core-day-runtime.js`; `main.js`; `shell-observability.js`; `inventory-shell-renderer.js`; `scripts/check-core-day-full-day-policy.js`; `scripts/check-core-day-activity-runtime.js`; `scripts/check-core-day-runtime.js`; `scripts/check-shell-observability.js`; `scripts/run-acceptance-matrix.js`; `package.json`; this deliverable; `docs/plan/00-progress-tracker.md`; repo-root `STATUS.md`.
- Selected gear and dispatch budget: proposed Gear 1 Direct; dispatches `0 / 0`; correction `0 / 1`. These budgets remain unspent until Mic approves.
- Stop condition: Build Gate passes and the isolated app is prepared for Mic; no adjacent M2 capability begins automatically.

### Exact transition graph

The accepted semantic day remains ordered exactly as M2-R4. M2-R5 adds one `Traveling` ingress Phase to these ten Activity entries only:

| # | Routine / Activity entered | Added Phase / Behavior | Animation | Arrival then unlocks |
|---:|---|---|---|---|
| 1 | Morning Routine / Brushing Teeth | Traveling / Walk To Hygiene Spot | `Walk` | existing Preparing / Settle At Sink |
| 2 | Morning Routine / Getting Dressed | Traveling / Walk To Wardrobe Spot | `Walk` | existing Preparing / Settle At Wardrobe |
| 3 | Breakfast / Prepare Breakfast | Traveling / Walk To Breakfast Spot | `Walk` | existing Preparing / Prepare Breakfast |
| 4 | Morning Hobby/Work / Reading | Traveling / Walk To Quiet Spot | `Walk` | existing Engaged / Read Quietly |
| 5 | Lunch / Prepare Lunch | Traveling / Walk To Lunch Spot | `Walk` | existing Preparing / Prepare Lunch |
| 6 | Afternoon Hobby/Rest / Resting | Traveling / Walk To Rest Spot | `Walk` | existing Engaged / Afternoon Rest |
| 7 | Dinner / Prepare Dinner | Traveling / Walk To Dinner Spot | `Walk` | existing Preparing / Prepare Dinner |
| 8 | Evening Leisure / Listening | Traveling / Walk To Leisure Spot | `Walk` | existing Engaged / Listen Quietly |
| 9 | Wind-Down / Getting Ready For Sleep | Traveling / Walk To Wind-Down Spot | `Walk` | existing Putting Day Away / Put Day Away |
| 10 | Sleep Block / Sleeping | Traveling / Walk To Sleep Spot | `Walk` | existing Sustained / Sleep |

No transition is inserted between Prepare/Eat/Clean Up inside one meal; those three Activities share the arrived meal spot and remain stationary through the complete Routine. Waking Up begins at the Prelude sleep location and keeps its accepted rise behavior. Transitioning is a movement bridge with zero invented semantic budget: the preview clock pauses until actual arrival or a declared fallback, and `Walk` loop completion alone cannot exit it.

At cross-Routine boundaries, `LifeScheduler` first activates the next Routine at its validated boundary. Only then may Status report that Routine as current and start its first Activity's Traveling Phase. The transition cannot pre-announce a Routine that the scheduler has not activated.

### Session-local destination and movement authority

1. A pure policy receives current window position, pet visual bounds, current-display/roam-zone bounds, transition index, daily seed, and a preferred distance of `176 px`.
2. It tries the deterministic preferred horizontal side, then the opposite side, then the furthest contained same-display candidate at least `120 px` away. It never selects a point outside the legal pet-anchor range and never crosses a monitor seam in this run.
3. If no legal candidate at least `120 px` exists, the transition emits `settle_in_place` with a visible reason and starts the Activity at the current legal point. It never retries forever or silently chooses a Prop location.
4. M2-R5 adds a third Core Day movement mode, `traveling`, beside accepted `ambient` and `stationary`. `traveling` suppresses unrelated Ambient roam and owns one exact destination; `stationary` begins only after the correlated arrival/fallback; `ambient` remains available between sessions and after terminal cleanup.
5. Main remains the sole movement, delta, clamping, monitor, and window-size authority. The lane reuses the existing `Walk` clip and current `88 px/s` walk speed, never `Run` or `Pace`, and carries source/reason context identifying the Core Day transition.
6. Arrival acknowledgment is bound to the current Core Day session ID, semantic revision, and transition token. A late callback from a stopped, dragged, failed, or previous run is ignored and cannot unlock an Activity or move the window.
7. Existing drag remains immediate player authority. Drag cancels the transition destination; on release the bounded transition resolves `player_repositioned` at the player's legal location and enters the stationary Activity without resuming toward the stale target. This is recovery for one movement bridge, not the separately gated general soft-interruption system.
8. A `3s` travel deadline prevents deadlock. If geometry changes, movement becomes blocked, or arrival does not occur, the lane settles at the last legal point with an explicit fallback reason, clears velocity/destination, and continues once. No teleport to the intended destination is allowed.

### Timing and tray promise

- The accepted M2-R4 presentation budget is `143.2s`.
- Ten full-distance transitions at `176 px / 88 px/s` add `20.0s`.
- The nominal owner path is therefore `163.2s = 2m43.2s`, labeled `~2m43s`; app startup and owner click time remain excluded.
- Shorter contained fallbacks may reduce wall time. The deterministic full-distance lane proves the declared ledger; the live owner path must still make all ten walks visible on Mic's normal desktop to pass Acceptance.
- Simulated time pauses during each travel. Normal real-time behavior is not claimed by this accelerated preview and will require its own contract.

### Status, badge, and presentation truth

- The existing seven-row `Now` card remains sole Core Day authority. During travel it shows the scheduler-current Routine, destination Activity, `Phase: Traveling`, `Behavior: Walk To <Spot>`, `Animation: Walk · placeholder`, `Timing: awaiting arrival; preview time paused`, and the exact next stationary Behavior.
- The pet-side badge uses the same Activity / Phase + Behavior / Animation grammar. It must not collapse travel to internal `Roam` or claim a persistent sink, wardrobe, table, bed, room, or Prop use anchor.
- The departing overlay and target clear before movement. The arriving Activity overlay/context appears only after arrival/fallback and is then held by the accepted Behavior-scoped stationary authority.
- Natural completion remains `full_day_skeleton_preview_complete`; terminal copy adds that transition walking is a session-local placeholder and still does not claim normal mode, persistent places, real props, real outfits, food gameplay, or final art.

### Failure / recovery card

1. Start the M2-R5 preview and wait for `Brushing Teeth / Traveling / Walk To Hygiene Spot`.
2. Click `Stop Core Day: Autonomous Activity Transitions Preview` while the window is moving.
3. Require immediate zero velocity, cleared destination/token, Ambient recovery, no hygiene cue, no later Brushing Teeth Behavior, and no delayed snap.
4. Restart. Require a fresh Prelude, a newly planned first destination, one visible Walk To Hygiene Spot, and the hygiene cue only after arrival.
5. Stop the recovery run. Require the same clean Ambient result.

### Deterministic acceptance bar

- Transition config validates all ten exact ingress points, labels, distance, speed, deadline, and `Walk` binding before clock, scheduler, activity, target, or movement mutation.
- The pure planner is deterministic from injected geometry/seed/index, returns only contained same-display targets, uses the documented fallback order, and leaves refused input byte-equivalent.
- The full-day traversal exposes exactly ten Traveling revisions in the approved order. Every one pauses preview time, blocks Ambient roam/window inspect, starts no station cue early, and advances only after a matching arrival/fallback event.
- Main's fixed-size movement/clamp path remains authoritative. No transition writes window position directly from the semantic runtime, crosses a display in this run, or changes drag/fling ownership.
- A full-distance transition uses `Walk` at `88 px/s`, covers `176 px`, and arrives without `Run`, `Pace`, teleport, or unrelated state flash. The full nominal ledger is `163.2s`.
- Stop, drag, geometry failure, timeout, natural completion, failure, quit, and fresh restart clear velocity, destination, token, callback, and transition presentation idempotently. Draining a stale callback produces zero movement or semantic revision.
- Meal Prepare/Eat/Clean remain at one arrived location under accepted stationary authority; no travel occurs inside the meal Routine.
- Status and badge receive each transition event-first and agree with body movement; polling is not the first reveal.
- Accepted M2-R1 through M2-R4/C1 schedule order, semantic targets, cadence, overlays, stationary/ambient ownership, cancellation, final Sleep, terminal truth, and existing preview modes remain green.
- Targeted checks, `npm run check`, `npm run check:acceptance`, `git diff --check`, exact dirty-path scope, isolated startup, visible owner path, and teardown pass before Mic receives the card.

### Explicit cut / defer

- No persistent destination, room, station, Prop Definition/Instance, use anchor, occupancy, layout, saved transform, schedule deployment, Environmental Prop, or Content/Prop Pack schema evolution.
- No pathfinding graph, obstacle navigation, foreground-window destination, cross-monitor transition, jump/run variation, new movement art, or general locomotion rewrite.
- No normal local-time schedule, startup-at-current-Routine, timezone/DST, recurrence, next-day rollover, generalized dialog/drag/prop/agent/media interruption resume/adapt/skip, Mechanic Lab, or two-hour soak.
- No real outfit switch, compositing/rig pipeline, food interaction, media session depth, M3/M4/M5 work, commit, push, packaging, publication, or external action.

### Approval boundary

Mic may approve with `GO M2-R5`, request one exact contract change, choose another M2 candidate, or stop. Until `GO M2-R5`, Active M2 Run remains `none`, the M2-R5 Spec Gate remains `not passed`, all implementation/correction budgets remain unspent, and no planned source/config/check file may be created or modified for this run.

## M2-R4 Value Receipt - Build Gate (`2026-08-30`)

| Item | Result |
|---|---|
| Player capability now real | Start `Core Day: Full-Day Skeleton Preview (~2m23s)` from the real tray and watch the accepted Morning Routine continue through Breakfast, Morning Hobby/Work, Lunch, Afternoon Hobby/Rest, Dinner, Evening Leisure, Wind-Down, and actual final Sleep entry; stop at Lunch and restart fresh |
| Risk retired | All nine day anchors are scheduler-reachable exactly once without wall-time dead air; meals share one validated recipe; finite/sustained authority stays separate from Animation; final Sleep is mandatory; invalid input, cancellation, and restart fail closed without stale cue or semantic state |
| Working artifact | Validated full-day fixture/config and pure policy; composed Activity/Core Day coordination; one shared three-variant meal recipe; tray lifecycle; honest meal SVG cue; state/renderer registration; event-first seven-row `Now` and pet badge; deterministic and acceptance coverage |
| Exact Mic trial | `npm start` -> `Status...` -> `Core Day: Full-Day Skeleton Preview (~2m23s)` -> happy completion; second run stop at `Lunch / Eat Lunch`; restart and complete |
| Expected visible result | Accepted Morning behavior remains unchanged; every named anchor becomes current once; meal/book/headphones/rest/wind-down/Sleep presentation remains explicit placeholder; final Sleep is current for seven loops; natural completion and cancellation clear every cue and return Ambient |
| Automated proof | Six targeted lanes green; `npm run check` exit `0`; acceptance `34/34`; `git diff --check` exit `0`; exact union scope `34/34`; isolated profile reached tray ready, visible pet, healthy renderer, and ready Prop World; Mic closed the smoke app and exact launcher/PID/window absence was verified |
| Mic observation | `CORRECT / NO-GO` - meals visibly fail station authority: the meal cue can remain visible while the pet slides; Phase/Behavior presentation is inconsistent; the Morning-to-Breakfast handoff visibly hitches/flashes before returning to Breakfast |
| Spend | Gear 1 Direct; dispatches `0 / 0`; correction `0 / 1`; wall time/tokens not exposed |
| Remaining gap | Root-cause the autonomous-movement and handoff presentation leak, lock an exact M2-R4-C1 contract, spend the one bounded correction only after Mic approval, then rerun the full owner card; M2 milestone remains open |
| Cut/defer | All production food/prop/outfit/media/normal-mode/interruption/soak depth listed above |
| Recommendation | `NO-GO`; keep R4 iterating and admit only a bounded meal-station/handoff correction after root cause and exact Mic approval |

## Owner Value Contract - Run 1: Wake-Up Preview (Mandatory)

- Run ID: `M2-R1`.
- Player capability or risk retired: the real heroine can be placed into a scheduled sleep block and visibly transition through wake/get-ready without roam churn or a dead end.
- Exact launch path: `npm start`.
- Exact player actions: wait for the pet and tray; open the tray; click `Core Day: Wake Preview (11s)`; optionally open `Status...` during the preview; use the dynamic `Stop Core Day: Wake Preview` command to test cancellation, then start it again.
- Expected visible result: the badge and body move through `Sleep` -> `WakeUp/stir` -> `WakeUp/rise` -> `WakeUp/ready` -> `Idle`; the sleep visual uses the authored `Sleep` placeholder clip and `sleepZ`, rise uses `GetUp`, no autonomous roam interrupts the sequence, Status reports preview mode/current/next, and stop returns cleanly to ambient behavior.
- Automated non-human proof: witnessed RED/GREEN `node scripts/check-core-day-runtime.js`; expanded state-runtime and shell-observability checks; `npm run check`; `npm run check:acceptance`; `git diff --check`; exact changed-path allowlist.
- Allowed edit surface: `core-day-runtime.js`; `scripts/check-core-day-runtime.js`; `main.js`; `config/state-catalog.json`; `shell-observability.js`; `inventory-shell-renderer.js`; `scripts/check-state-runtime.js`; `scripts/check-shell-observability.js`; `scripts/run-acceptance-matrix.js`; `package.json`; this deliverable; `docs/plan/00-progress-tracker.md`; repo-root `STATUS.md`.
- Selected gear and dispatch budget: Gear 1 Direct; 0 dispatches.
- Stop condition: the app preview and stop/restart path are runnable, deterministic checks and full lanes are green, the Value Receipt is recorded, and Mic receives the exact card; no M2-R2 source work starts.

## Showcase Promise (Mandatory)

From the tray, Mic can start a short Core Day wake-up preview and watch the actual desktop heroine sleep, stir, rise, and become ready. The sequence is driven by the accepted M1 simulation clock and Life scheduler rather than a loose animation timer. The same tray command becomes an explicit stop action while the preview is running, and Status names what is current and next.

Run 1 does **not** promise the full day or visible day/sleep outfit switching. Those remain milestone requirements for later owner-gated runs.

## Operator Demo Script (Mandatory)

1. Run `npm start` and wait for `[pet-shell] tray surface ready` plus the visible pet.
2. Open the tray and click `Core Day: Wake Preview (11s)`.
3. Watch the pet badge/body show `Sleep`, then the three `WakeUp` phases (`stir`, `rise`, `ready`), then return to `Idle`.
4. During the sequence, open tray `Status...` and inspect `Behavior Runtime`: Core Day is running and current/next routines match the visible moment.
5. Confirm the tray item returns to `Core Day: Wake Preview (11s)` after completion and ordinary ambient behavior resumes.

## Failure / Recovery Script (Mandatory)

1. Start `Core Day: Wake Preview (11s)`.
2. Before it completes, reopen the tray and click `Stop Core Day: Wake Preview`.
3. Confirm the pet leaves the scheduled sequence, returns to `Idle`/normal ambient behavior, and Status reports `cancelled` rather than a stuck active routine.
4. Start `Core Day: Wake Preview (11s)` again.
5. Confirm it begins from `Sleep`, completes once, and does not replay stale phases or leave a timer running.

## Quick Operator Test Card (Mandatory)

### Preflight (2 min max)

1. Run: `npm start`.
2. Open: system tray -> Virtual Pet.
3. Confirm start signal: visible pet and tray item `Core Day: Wake Preview (11s)`.

### Happy Path (5 min max)

1. Action: click `Core Day: Wake Preview (11s)`.
   - Expect: pet enters `Sleep` with the sleep clip and `Z` overlay; tray item changes to `Stop Core Day: Wake Preview`.
2. Action: watch without touching the pet.
   - Expect: `WakeUp/stir` -> `WakeUp/rise` -> `WakeUp/ready`; rise visibly uses `GetUp`; roam does not interrupt.
3. Action: open `Status...` while the preview is active.
   - Expect: `Behavior Runtime` shows Core Day `running`, mode `wake_preview`, and sensible current/next routine labels.
4. Action: let the preview finish.
   - Expect: pet returns to `Idle`, Core Day shows `completed`, and the tray item returns to `Core Day: Wake Preview (11s)`.

### Failure + Recovery (5 min max)

1. Break it: start the preview, then click `Stop Core Day: Wake Preview` before wake-up completes.
   - Expect degraded signal: the scheduled sequence stops explicitly, pet returns to ambient `Idle`, Status says Core Day `cancelled`, and no later stale wake phase appears.
2. Recover it: click `Core Day: Wake Preview (11s)` again and let it finish.
   - Expect recovered signal: a fresh sequence begins at `Sleep`, completes once, and returns to `Idle`.

### Pass / Fail Checklist

- [ ] Sleep, stir, rise, ready, and return-to-ambient were visible in order.
- [ ] Scheduled preview was not interrupted by autonomous roam.
- [ ] Status current/next matched the visible sequence.
- [ ] Manual stop cancelled cleanly with no stale phase.
- [ ] Restart began fresh and completed once.

## Acceptance Evidence Checklist (Mandatory)

- [x] Mic reports the ordered visible phases or the exact mismatch.
- [ ] Status capture/text names Core Day status, mode, current routine, and next routine.
- [x] Stop/restart recovery result is reported.
- [x] `node scripts/check-core-day-runtime.js` passes.
- [x] `npm run check` passes.
- [x] `npm run check:acceptance` passes with the M2-R1 row.
- [x] `git diff --check` and changed-path allowlist pass.

## Development Run Log / Value Receipts (Mandatory)

### Run 1 - Wake-Up Preview

| Item | Result |
|---|---|
| Player capability now real | Start an 11-second scheduled wake preview from the real app tray; the heroine holds `Sleep`, advances through authored `WakeUp/stir`, `WakeUp/rise`, and `WakeUp/ready` phases, then returns to ambient `Idle`; the same tray item cancels/restarts it |
| Risk retired | M2's first production bridge uses the accepted injected `SimulationClock` and `LifeScheduler`; Sleep parks without roam churn, WakeUp phases own their timed clips, terminal/cancel paths clear the preview timer, and movement/preload/window authority remains unchanged |
| Working artifact | `core-day-runtime.js`; tray lifecycle and cleanup in `main.js`; phased `WakeUp` plus corrected `Sleep` clip in `config/state-catalog.json`; Core Day Status row/detail; deterministic checks and M2 acceptance row |
| Exact Mic trial | `npm start` -> tray `Core Day: Wake Preview (11s)`; stop/restart from the same dynamic tray item |
| Expected visible result | `Sleep -> WakeUp/stir -> WakeUp/rise -> WakeUp/ready -> Idle`, with Core Day current/next in Status |
| Automated proof | Witnessed vertical RED/GREEN tracers for start, ordered completion, cancel/no-late-transition, routine presentation, phased WakeUp, tray/Status wiring, and mode visibility; targeted checks green; `npm run check` exit `0`; acceptance `31/31`; `git diff --check` green; changed-path allowlist `13/13`; isolated `npm start` reached visible pet and `[pet-shell] tray surface ready` |
| Mic observation | `partial pass / correction requested` - the visible happy path and stop/restart behaved as expected; Status showed two `Behavior Runtime` surfaces, did not visibly track the sequence as expected, and felt redundant/inaccurate |
| Spend | Gear 1; dispatches `0 / 0`; correction `0 / 1` |
| Remaining gap | Full Core Day anchors, holds, outfits, accelerated full-day proof, and real-time soak |
| Cut/defer | No full-day implementation, outfit switching, M3/M4/M5 work, new final art, save/provider/plugin work, commit, or push in Run 1 |
| Recommendation | `CORRECT / re-spec before source`; preserve the passing wake preview, redesign truthful hierarchy/timing observability, and keep M2-R2 unadmitted |

### Run 1 Correction - Semantic Timing And Truthful Status

| Item | Result |
|---|---|
| Player capability now real | The real wake preview now has first-class Sleep Block/Sleeping and Morning Routine/Waking Up semantics; its three Behavior beats are loop-fenced, and the live `Now` card explains each visible transition immediately |
| Risk retired | Animation completion cannot complete Waking Up; accelerated semantic time pauses behind presentation fences; the partial checkpoint ends `preview_scope_complete`; cancel/restart clears semantic identity and ignores late ticks |
| Working artifact | `core-day-activity-runtime.js`; composed `core-day-runtime.js`; held `WakeUp` presentation state; event-carried Core Day shell snapshot; seven-row `Now`; separated Developer Behavior diagnostics |
| Exact Mic trial | Use the running isolated app, or `npm start` -> tray `Status...` -> `Core Day: Wake Preview (~11s)` -> happy completion -> stop during a second run -> restart |
| Expected visible result | Sleep Block -> Stirring -> Rising -> Settling -> Ambient; matching Sleep/Fidget/GetUp/IdleReady body presentation; immediate Status transitions; explicit preview-time fence; truthful terminal copy |
| Automated proof | Five witnessed RED/GREEN semantic tracers; four targeted lanes green; `npm run check` exit `0`; acceptance `31/31`; `git diff --check` exit `0`; exact dirty scope `16/16`; isolated app reached tray ready and renderer healthy |
| Mic observation | `pass` - Mic explicitly returned `GO` on the corrected happy + stop/restart card; no screenshot or copied Status transcript was supplied, so the owner ruling remains separate from automated evidence |
| Spend | Gear 1; dispatches `0 / 0`; correction `1 / 1`; wall time/tokens not exposed |
| Remaining gap | Mic acceptance of corrected cadence, Status truth, and stop/restart; later Morning Activities and all later M2 runs remain blocked |
| Cut/defer | No Brushing Teeth/Dressing implementation, new art, renderer/preload IPC, 2DFactory, compositing, Content Pack schema work, M2-R2, provider/save work, commit, or push |
| Recommendation | `GO accepted`; M2-R1 and M2-R1-C1 are terminal, and no M2-R2 source work begins before a new bounded contract |

## Public Interfaces / Touchpoints

- `core-day-runtime.js`: pure M1 clock/scheduler bridge and bounded Core Day preview snapshot.
- `main.js`: tray action, preview lifecycle/timer ownership, narrow routine-to-state activation, and cleanup.
- `config/state-catalog.json`: authored wake/get-ready phase presentation.
- `shell-observability.js` and `inventory-shell-renderer.js`: Core Day developer Status fields.
- `scripts/check-core-day-runtime.js`: deterministic preview lifecycle/cancellation proof.
- Existing renderer state badge and clip resolution are reused; `preload.js`, IPC surface, movement authority, and window geometry remain unchanged.

## Acceptance Bar

- Run 1 uses `SimulationClock` and `LifeScheduler`; it is not a direct sleep/wake animation macro.
- The visible order is deterministic and readable without logs.
- Existing roam/media controllers do not churn or override the scheduled Sleep/WakeUp block.
- Stop is explicit, timer cleanup is idempotent, and restart begins from a clean Sleep block.
- Status exposes Core Day status/mode/current/next without claiming the full day is implemented.
- Targeted checks, full `npm run check`, acceptance matrix, diff hygiene, and scope audit pass.
- Mic gives `GO` before another player-facing M2 run is admitted.

## Implementation Slice (Mandatory)

- `core-day-runtime.js` builds one deterministic two-anchor agenda (`sleep`, `wake_get_ready`) over the accepted preview clock at `60x`; it owns ordered snapshots, completion history, and terminal cancellation.
- `main.js` owns the bounded 100 ms preview tick, maps routine revisions into existing state authority, exposes the dynamic tray start/stop item, restores ambient state on completion/cancel/failure, and clears the timer on quit.
- `Sleep` now uses the authored `Sleep` placeholder clip. `WakeUp` is an authored phase state: `stir` (`Fidget` + `sleepZ`, 1.5 s), `rise` (`GetUp`, 2.5 s), and `ready` (`IdleReady`, 2 s).
- Behavior Status exposes Core Day status, `wake_preview` mode, rate, current routine, and next routine in the summary/detail path.
- No full-day, outfit, hold, or soak code was admitted or added in this run.

## Visible App Outcome

- Visible app/runtime change delivered: the tray now offers `Core Day: Wake Preview (11s)`, changing to `Stop Core Day: Wake Preview` while active; the existing state badge/body can show scheduled Sleep and the three WakeUp phases; Status now names the preview mode/current/next routine.
- Primea launched the isolated app successfully and verified the visible pet plus ready tray surface. Ordered phase appearance and stop/restart remain Mic's Acceptance checkpoint rather than being inferred from automation.

## Acceptance Notes

- Mic authorized beginning M2 on `2026-08-29`.
- M1 remains terminal accepted and is an input boundary, not reopened scope.
- The current sprite art includes authored placeholders (`Sleep`, `GetUp`) suitable for proving timing/authority; final animation quality remains separately owner-gated.
- Mic's owner trial passed the visible wake and recovery paths but rejected the current Status experience as acceptance evidence. The summary card and selected detail pane both render the heading `Behavior Runtime`; the detail is a second expansion of the same subject, not a second runtime, but the layout does not communicate that distinction.
- The original Run 1 tracer proved only `Routine -> internal FSM State/phase -> Animation` and coupled accelerated scheduler windows to wall-clock `StateRuntime` phase durations. M2-R1-C1 replaced that shortcut with the accepted first-class Activity/Behavior and loop-fence model; the historical tracer design must not be copied across the full day.
- The feedback record itself admitted no source. The later bounded contract, Mic approval, implementation, Build Gate, and owner `GO` now close that correction sequence.
- Mic approved the Morning Routine and modular art Gate 0 decisions on `2026-08-29`. That approval resolves the product/art direction but does not itself approve M2-R1-C1 or authorize source changes.
- Mic returned `GO` on the exact corrected happy + stop/restart card on `2026-08-29`. No screenshot or copied Status text was supplied; acceptance records Mic's ruling separately from the automated `31/31`, full-check, hygiene, scope, and startup evidence.

## Iteration Log

- `2026-08-29`: M2-R1 selected as the smallest honest player-visible integration: scheduled sleep -> wake/get-ready with tray start/stop and Status current/next.
- `2026-08-29`: M2-R1 Build Gate passed after the pure clock/scheduler bridge, dynamic tray lifecycle, phased WakeUp state, Status observability, deterministic recovery proof, full `npm run check`, acceptance `31/31`, diff hygiene, `13/13` scope audit, and isolated app startup all passed. Mic observation remains pending.
- `2026-08-29`: Mic reported that the visible wake preview and recovery performed as expected, but Status presented two confusing `Behavior Runtime` sections and did not visibly update with concise, accurate hierarchy data. Mic also challenged clip-length-driven timing. Audit confirmed the approved hierarchy already says `Routine -> Activity -> Phase -> Behavior -> Animation`, while Run 1 skips the Activity/Behavior layers and mixes simulated routine time with wall-clock phase timing. Run 1 moved to `iterating`; no M2-R2 or correction source work is admitted yet.
- `2026-08-29`: Mic approved the detailed Morning Routine and modular sprite-production Gate 0 direction: separate Breakfast Routine, initial Wake/Brush-in-sleepwear/Dress order, behavior-owned semantic timing, canonical standing hygiene, five-clip first art wave, 8-direction pipeline proof before 16 directions, and modular-runtime compositing with precompose fallback. No runtime source changed and the correction contract remains to be specified.

## Gate Status

- `Spec Gate`: `passed` (`2026-08-29`; exact Run 1 outcome, surface, tests, recovery, and stop locked)
- `Build Gate`: `passed` (`2026-08-29`; runnable isolated app, targeted/full/acceptance/scope evidence green, Value Receipt and Mic card ready)
- `M2-R1 Acceptance Gate`: `accepted` (`2026-08-29`; Mic returned `GO` on the corrected card)
- `M2 Milestone Acceptance Gate`: `open` (later Core Day runs remain unadmitted/unimplemented)
- `M2-R1 Correction Spec Gate`: `passed` (`2026-08-29`; Mic approved exact M2-R1-C1 semantic-time, event-driven Status, scope, recovery, and proof contract)
- `M2-R1 Correction Build Gate`: `passed` (`2026-08-29`; runnable isolated app, targeted/full/acceptance/hygiene/scope proof green, corrected Mic card ready)
- `M2-R2 Spec Gate`: `passed` (`2026-08-29`; Mic approved exact Morning Brush placeholder outcome, timing, Status, recovery, surface, and proof)
- `M2-R2 Build Gate`: `passed` (`2026-08-29`; runnable isolated app and targeted/full/acceptance/hygiene/scope proof green)
- `M2-R2 Acceptance Gate`: `accepted` (`2026-08-30`; Mic returned `GO M2-R2-C1` on the corrected card)
- `M2-R2-C1 Correction Spec Gate`: `passed` (`2026-08-30`; Mic approved exact cadence, semantic badge, speech expiry, scope, and proof contract)
- `M2-R2-C1 Correction Build Gate`: `passed` (`2026-08-30`; full/acceptance/hygiene/scope and live bubble-expiry proof green)
- `M2-R2-C1 Correction Acceptance Gate`: `accepted` (`2026-08-30`; Mic returned `GO`)
- `M2-R3 Spec Gate`: `passed` (`2026-08-30`; Mic approved exact Getting Dressed placeholder outcome, timing, honesty, recovery, scope, and proof)
- `M2-R3 Build Gate`: `passed` (`2026-08-30`; runnable isolated app and targeted/full/acceptance/hygiene/scope/startup proof green)
- `M2-R3 Acceptance Gate`: `accepted` (`2026-08-30`; Mic returned `GO M2-R3` on the exact card)
- `M2-R4 Spec Gate`: `passed` (`2026-08-30`; Mic approved exact Full-Day Skeleton contract)
- `M2-R4 Build Gate`: `passed` (`2026-08-30`; full-day source freeze and proof green)
- `M2-R4 Acceptance Gate`: `accepted` (`2026-08-31`; Mic returned `GO M2-R4-C1`)
- `M2-R4-C1 Correction Gates`: Spec `passed`, Build `passed`, Acceptance `accepted` (`2026-08-31`; Behavior-scoped movement ownership terminal)
- `M2-R5 Spec Gate`: `not passed` (Autonomous Activity Transitions Owner Value Contract is `DRAFT / NOT ADMITTED`; Mic approval pending)
- `M2 Milestone Acceptance Gate`: `open` (transitions, normal mode, outfits, interruptions, Mechanic Lab, soak, and final source freeze remain separately gated)
- `Overall`: `specifying` (M2-R1 through M2-R4/C1 terminal accepted; Active M2 Run `none`; M2-R5 draft awaiting Mic)

## Change Log

- `2026-09-01`: Mic requested a good stopping point and explicitly authorized commit/push. The repository checkpoint is bounded to all 34 current paths for accepted M2-R1 through M2-R4/C1 plus synchronized design/status records and the documentation-only M2-R5 draft. No M2-R5 implementation exists or is admitted; the milestone remains open and Active Run remains `none`.
- `2026-08-31`: Compared remaining M2 candidates and drafted M2-R5 Autonomous Activity Transitions as the recommended next run: ten arrival-gated same-display `Walk` bridges, nominal `~2m43s` preview, token-correlated movement completion, exact failure/recovery, Gear 1 surface, and explicit Prop/normal-mode/interruption/outfit/soak cuts. Documentation only; M2-R5 remains `DRAFT / NOT ADMITTED`, Spec Gate is not passed, and no implementation source or budget was spent.
- `2026-08-30`: Mic returned `GO M2-R3` on the exact happy plus stop/restart card. M2-R3 is terminal accepted; no screenshot or copied Status transcript was supplied, automated/startup evidence remains separately attributed, correction spend closed at `0 / 1`, and no next run is admitted.
- `2026-08-30`: M2-R3 Build Gate passed. The accepted wake/brush path now continues through the data-defined Getting Dressed placeholder Activity, reversible wardrobe vignette, honest unchanged-clothing/no-persistence facts, event-first Status/badge, tray stop/restart lifecycle, and truthful Morning Routine placeholder completion. Targeted lanes, full checks, acceptance `33/33`, diff hygiene, exact union scope `30/30`, isolated startup, renderer health, and zero post-close PID residue passed; Mic checkpoint pending.
- `2026-08-30`: Mic returned `GO M2-R3`. The exact Getting Dressed placeholder contract passed Spec Gate and Gear-1 implementation began with dispatches `0 / 0`, correction `0 / 1`, and Breakfast/Environmental Prop/real outfit/art work blocked.
- `2026-08-30`: Drafted the bounded M2-R3 Getting Dressed placeholder Owner Value Contract: accepted wake/brush predecessors, a 150-second semantic Activity, 28.575-second readable dressing presentation, approximately 68.9-second full preview, reversible wardrobe vignette, explicit no-real-outfit honesty, stop/restart cleanup, exact Gear-1 surface, and full proof. Mic approval is pending; no source, asset, test, art, purchase, commit, or push work began.
- `2026-08-29`: File created from the deliverable template; Gear 1 M2-R1 admitted with zero independent dispatches and one bounded correction maximum.
- `2026-08-29`: M2-R1 implemented and Build Gate passed; visible owner checkpoint is open, with no later M2 run admitted.
- `2026-08-29`: Recorded Mic's partial owner pass and exact Status/timing-model mismatch; returned M2-R1 to `iterating` without admitting correction source work.
- `2026-08-29`: Recorded Mic's approval of the Morning Routine and modular sprite-production Gate 0 contract; no visible app/runtime source change, purchase, correction implementation, or later M2 run was admitted.
- `2026-08-29`: Drafted the exact M2-R1-C1 semantic timing and truthful Status correction contract. It is ready for Mic approval; no source work or correction spend began.
- `2026-08-29`: Mic gave `GO M2-R1-C1`; correction implementation admitted at Gear 1 with dispatches `0 / 0` and the sole correction cycle spent at `1 / 1`.
- `2026-08-29`: M2-R1-C1 Build Gate passed. Semantic Activity/Behavior timing, preview fences, event-driven `Now`, terminal truth, and Developer Behavior separation landed; full checks, acceptance `31/31`, diff hygiene, scope `16/16`, and isolated startup passed. Mic retest pending.
- `2026-08-29`: Mic returned `GO` on the corrected M2-R1-C1 card. M2-R1 is terminal accepted; automated evidence remains separately attributed, and M2-R2 is not admitted or started.
- `2026-08-29`: Drafted the bounded M2-R2 Morning Brushing placeholder Owner Value Contract. It is ready for Mic approval; no source, art, plugin purchase, or correction spend began.
- `2026-08-29`: Mic gave `GO M2-R2`; Gear-1 implementation admitted with dispatches `0 / 0`, correction `0 / 1`, and every later Morning/art/pipeline run still blocked.
- `2026-08-29`: M2-R2 Build Gate passed. Data-defined Brushing Teeth, loop-fenced placeholder presentation, reversible station, truthful Status, tray lifecycle, cleanup, and invalid-input proof landed; full checks, acceptance `32/32`, scope `20/20`, and isolated startup passed. Mic test pending.
- `2026-08-30`: Recorded Mic's M2-R2 NO-GO: deterministic sequence may work, but placeholder beats are too short, the pet-side badge collapses them to Hygiene, and the startup speech stays pinned. Drafted M2-R2-C1; no source correction or correction spend began.
- `2026-08-30`: Mic gave `GO M2-R2-C1`; the sole correction cycle is implementing at Gear 1 with dispatches `0 / 0`, correction `1 / 1`, and Environmental Props/later M2/art work still blocked.
- `2026-08-30`: M2-R2-C1 Build Gate passed. Readable ~40-second cadence, three-line semantic badge, default six-second speech expiry, and explicit Pin preservation landed; full checks, acceptance `32/32`, scope `28/28`, isolated startup, and live bubble disappearance passed. Mic retest pending.
- `2026-08-30`: Mic returned `GO M2-R2-C1`; M2-R2 and its sole correction are terminal accepted. No screenshot/copied Status transcript was supplied, automated/live Primea evidence remains separately attributed, and no later run started.
