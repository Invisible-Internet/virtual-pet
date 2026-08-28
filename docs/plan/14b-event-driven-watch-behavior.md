# Deliverable 14b: Event-Driven Watch Behavior

**Deliverable ID:** `14b-event-driven-watch-behavior`
**Status:** `blocked` (`parked` after the M0B owner trial)
**Owner:** `Mic + Primea`
**Last Updated:** `2026-08-27`
**Depends On:** `14ab-active-window-avoidance`
**Blocks:** `none` (prior `14c` dependency superseded by the approved Steam-demo roadmap)

## Objective
Promote playful window inspection into a deterministic media-aware watch system so the pet can watch active playback windows from a bottom-edge lane (back-turned screen-facing illusion), alternate watch-side behaviors, and roam less mechanically while preserving movement authority and guardrails.

## Steam Demo Roadmap Disposition (`2026-08-25`)

Mic approved the [`One Day With Her` Steam-demo roadmap](./00-steam-demo-roadmap.md). This deliverable is blocked from further broad iteration and receives exactly one isolated, timeboxed M0 close-or-park attempt:

- reconcile the documented 12% -> 50% stand-chance contract with code/tests
- update stale acceptance wording that names retired lanes
- run one isolated operator field test
- pass -> close and freeze
- fail -> record the player-visible defect and park unless it is a crash, destructive behavior, or major ambient obstruction

`14b` no longer blocks touch, food, Life, Mind, or Toybox work.

## M0B Owner Value Contract (`2026-08-27`)

- Player-visible outcome or risk retired: calm media-watch behavior is either accepted/frozen or parked with one exact visible mismatch; the written 12% -> 50% stand ramp becomes true in code/tests.
- Where Mic will see/play/inspect it: default isolated `npm start`, focused video playback, pet posture/animation, and tray Status -> Behavior Runtime.
- Consequence tier and prohibited result: recoverable player-facing behavior; prohibited result is a fifth broad repair loop or reopening accepted movement authority.
- Delivery gear: Gear 1 Direct.
- Maximum independent agent dispatches: 0.
- Mic checkpoint: one timeboxed isolated watch/Bored field test, then `accept/freeze` or `park`.
- Allowed edit surface: `watch-behavior-policy.js`, `scripts/check-watch-behavior-policy.js`, this deliverable, M0/status/tracker handoff documents, and no other runtime source unless a crash/destructive/major-obstruction defect proves it necessary.
- Automated proof: exact 0.12 start / 0.50 saturation assertions, posture/lane checks, syntax/contracts/acceptance lane.
- Stop condition: first field-test disposition recorded; no additional repair without a new Mic ruling.

## In Scope
- Event-driven watch trigger from existing local media session telemetry (`isPlaying`, `sourceAppLabel`, provider).
- Coupling playback signal with foreground-window bounds from `14ab` to pick one active watch target.
- Deterministic watch anchor policy:
  - bottom-edge anchors only (to preserve back-turned facing-screen animation illusion)
  - selection reuses `14ab` corner-preferred weighted bottom-edge selection (corners strongly favored, `bottom_center` kept as bounded variation)
  - deterministic fallback order when preferred candidates are blocked: `bottom_center` -> `bottom_right_quarter` -> `bottom_left_quarter`
  - bounded on-window placement allowed only in bottom-edge band inherited from `14ab`
  - if no bottom-edge anchor is valid, suppress watch anchor with explicit fallback reason (no top/side fallback anchors in first slice)
- Calm sit-dominant watch behavior lanes:
  - `window_sit_perch` (dominant seated watch posture)
  - `window_stand_perch` (bounded standing watch posture)
  - `window_walk_nudges` (minor short walk garnish, never a run lane)
  - `window_get_up_transition` / `window_sit_down_transition` (one-loop posture bridges)
- Utility/FSM/BT planning for watch-vs-roam arbitration using deterministic `events + time` inputs.
- Observability fields for target window, playback source, selected watch behavior, and suppression/fallback reasons.

## Out of Scope
- Deep video-content introspection (frame/scene understanding).
- Browser extension hooks or per-site APIs.
- Multi-window watch orchestration beyond one active target.
- AI-driven direct movement/state writes.
- Any changes to main-process drag/clamp authority invariants.

## Environment / Prerequisites
- `14ab` implementation complete and accepted (foreground-window runtime + inspect/avoid policy).
- Windows local media sensor enabled and healthy.
- `Roam: Desktop` enabled.
- Sprite/animation contract checks available.

## Showcase Promise (Mandatory)
When media playback is active on a focused window, the pet moves to a deterministic bottom-edge watch anchor and settles into calm, sit-dominant viewing. Standing chance rises from exactly 12% to 50% over eight continuous minutes, walk nudges remain minor, and the runtime exposes explicit reason/fallback visibility.

## Operator Demo Script (Mandatory)
1. Start app on Windows with `Roam: Desktop` active.
2. Open `Status...` -> `Behavior Runtime` detail.
3. Start a video in a detectable media app (for example YouTube in browser, VLC, or Windows Media Player) and focus the playback window.
4. Wait one behavior decision cycle.
5. Confirm pet moves to a bottom-edge watch anchor (corner-preferred per `14ab` weighting, or a deterministic fallback-order anchor if preferred candidates are blocked).
6. Keep playback active and confirm the current lane stays within `window_sit_perch`, `window_stand_perch`, `window_walk_nudges`, or the two posture transitions; no retired run-bounce lane appears.
7. Continue through the five-minute boredom threshold and confirm Bored changes are visible rather than one repeated neutral idle fallback.
8. Pause/stop playback.
9. Confirm pet exits watch behavior and returns to normal roam arbitration.

## Failure / Recovery Script (Mandatory)
1. Pause/stop the focused playback while the pet is watching or Bored.
2. Confirm the pet exits watch/Bored without freezing and returns to normal roam arbitration.
3. Resume/focus playback.
4. Confirm watch target and calm watch behavior re-activate.

## Quick Operator Test Card (Mandatory)
### Preflight (2 min max)
1. Run: `npm start`
2. Open: tray `Status...` -> `Behavior Runtime` detail
3. Confirm start signal: `Watch Behavior: idle` and no active watch target before playback.

### Happy Path (7 min max)
1. Action: start/focus active video playback window.
   - Expect: `Watch Target` populated with source app + bounds.
2. Action: wait one decision cycle.
   - Expect: pet settles at bottom-edge watch anchor (or explicit bottom-edge anchor unavailable reason) and enters a current calm lane.
3. Action: keep playback focused through the five-minute boredom threshold.
   - Expect: watch remains predominantly Sit/Stand with only minor walk nudges; no run-bounce lane; Bored uses visible non-neutral clip changes rather than one repeated idle fallback.

### Failure + Recovery (2 min max)
1. Break it: pause/stop playback.
   - Expect: watch/Bored exits cleanly and the pet returns to normal roam.
2. Recover it: resume and focus playback.
   - Expect: watch target and calm watch behavior re-activate.

### Pass / Fail Checklist
- [ ] Playback-triggered watch target selection is visible.
- [ ] Bottom-edge-only watch anchor behavior is visible.
- [ ] Watch is calm and sit-dominant; current lanes only, with no run-bounce behavior.
- [ ] Bored changes are visibly varied rather than a repeated neutral idle fallback.
- [ ] Playback stop/resume exits and recovers watch behavior cleanly.

## Acceptance Evidence Checklist (Mandatory)
- [ ] Status capture with active watch target + anchor reason.
- [ ] Status capture/report showing a current calm watch lane and no retired lane.
- [ ] Owner report on Bored clip variety and playback stop/resume recovery.
- [ ] Automated row `D14b-event-driven-watch-behavior` passed.

## Public Interfaces / Touchpoints
- `main.js` behavior arbitration + roam/watch decision integration.
- `windows-media-sensor.js` playback signal consumption and normalization.
- `foreground-window-runtime.js` output from `14ab` for watch target window.
- `state-runtime.js` / `config/state-catalog.json` behavior-state integration.
- `shell-observability.js` + `inventory-shell-renderer.js` behavior/watch diagnostics.
- Planned checks:
  - `scripts/check-watch-behavior-policy.js`
  - `scripts/check-state-runtime.js` expansion for watch transitions
  - acceptance row `D14b-event-driven-watch-behavior` in `scripts/run-acceptance-matrix.js`.

## Acceptance Bar
- Active playback can deterministically trigger a focused-window watch behavior.
- Bottom-edge-only anchor contract works with explicit suppression/fallback reason when blocked.
- Calm sit-dominant watch lanes are visible and bounded; exact stand chance rises 12% -> 50% over eight minutes.
- Bored clip changes remain visible without quiet neutral fallback.
- Playback stop/resume recovery is explicit and non-stalling.
- Main-process movement authority and clamp invariants remain intact.

## Operator Feedback Spec Delta (2026-08-24, second review)

Operator field-test feedback on the first slice drove a scoped iteration,
approved as part of this deliverable (not a new deliverable). Locked
defaults ("Let's go with those defaults"):

- **Sticky watch** — the media watch session persists for as long as playback
  + focus hold. No fixed dwell cap; the 12s extension loop re-arms the state
  indefinitely. Exit only on explicit user action (drag / open dialog), real
  focus loss, or playback stop.
- **Bored state** — after the boredom interval (default `150000ms`, Settings
  range `30000`–`3600000ms`, `behavior.boredomIntervalMs` /
  `PET_BOREDNESS_INTERVAL_MS`), a continuous watch session flips into a new
  `Bored` state (catalog `priority 22`, sub-mode of media watch — no new art;
  desaturation is the renderer's procedural stopgap until real boredom
  sheets exist). Micro-BT cycles four boring sub-lanes:
  - `bored_fidget` — Walk clip, restless in-place beat
  - `bored_glance` — Walk clip + one small bounded step along the window edge
  - `bored_sleep` — Roll clip + existing `sleepZ` overlay
  - `bored_rewatch` — IdleReady, looks back at the screen
  Roam remains reachable only after Bored; playback stopping always exits
  watch to ambient rest.
- **Own-surface focus neutrality** — the pet's own windows (pet body, shared
  shell / Status, zone selector, prop windows) no longer count as "focus left
  the video" in the focus-hold check (probe `processId` + native window
  handle matching).
- **Always-on-top** — pet windows pin at `setAlwaysOnTop(true,
  "screen-saver")` with a 5s re-assert watchdog; above windowed apps AND
  browser-fullscreen video (accepted: exclusive-fullscreen D3D games stay
  above by OS policy).
- **Cross-monitor seam walk** — a roam leg whose destination sits on another
  display now clamps against the union of the two displays' clamp areas
  instead of the destination display alone. Fixes the single-tick clamp snap
  (the "pop") that aborted cross-monitor watch legs at the seam.
- **Status shell** — the Status tab auto-refreshes its observability
  snapshot while visible (2.5s silent pump); `Avoided Displays` copy is
  humanized (`Staying off primary display (31s)` via display-name
  resolution).
- **Diagnostics** — bounded watch-session event ring
  (`WATCH_SESSION_EVENT_RING_SIZE` 8 / TTL `120000ms`) surfaces
  `session_start` / `engaged_enter` / `bored_enter` / `bored_lane_start` /
  `session_end` in `Behavior Runtime` detail (closes the
  "slides left/right with no words" blind spot).

## Operator Feedback Spec Delta (2026-08-25, third review — Bored churn + sheet restructure)

A second field-test pass surfaced one runtime bug and raised a set of
asset-pipeline changes; all were approved into this deliverable's iteration
(not new deliverables):

Runtime bug (regression from slice 2):
- "Bored played the same animation the whole time" with log
  `Bored -> Idle -> Bored -> Idle -> Bored ...`
- Root cause: lane-owned `Bored` re-activations carried a
  `durationMs` (~3s beat dwell) which the state-runtime turned into a
  self-expiry timer; the Bored catalog entry has no duration and no
  `onCompleteStateId`, so each expiry fell to the default state (`Idle`),
  and the lane machine then re-activated Bored — a ~3s flicker loop.
  WatchMode had the same structural hazard (less visible because the 12s
  extension also re-asserted the state).
- Fix contract: new `holdUntilReactivated` activation flag in the state
  runtime — when set, the state timer parks (no next transition) and exit
  is owned exclusively by the lane machine / session logic. All
  lane-owned activations (WatchMode dwell + extensions, Bored beats) now
  pass it. Non-hold activations keep duration semantics (verified by
  regression test: held Bored survives past its dwell; bare Bored still
  expires to Idle).
- Second half of the symptom: the 12s extension pass RE-RESOLVED the bored
  visual from `laneId` each tick, so beats swapped clips mid-dwell and
  rewatch always showed the same initial clip. Fix: freeze the chosen
  per-beat visual in `watchSessionRuntime.laneVisual` at beat start; the
  extension path reads the frozen value.

Lane cadence (both WatchMode and Bored):
- Dwell is no longer a fixed ms window. The cadence engine draws an integer
  loop count per lane (`loopsMin`..`loopsMax`, deterministic from a
  decorrelated unit) and dwell = loops × clip-loop-duration (frameCount/fps
  table kept in sync with the manifest). Watch: perch 1–3, patrol 2–5,
  run-bounce 3–8 loops. Bored: fidget 2–4, glance 2–5, rewatch 1–3,
  pace 2–5, sleep 4–10 loops.

Sprite sheet restructure (14b slice 3, operator-requested):
- All 7 core states converted from 8 per-direction files to ONE
  row-stacked sheet each: `Girl_{State}.png`, 8 rows (one per direction,
  standard sprite-sheet order — South first / clockwise, matching the
  manifest `directions`), frames left-to-right within the row.
- Manifest v2: top-level `sheetLayout: "row_per_direction"`; per-state
  `columns` replaced with actual frame counts; loader
  (`renderer-sprite-runtime.js`) resolves `frameY` with the direction-row
  offset when the marker is present; legacy per-direction layout still
  parses for other characters.
- Five placeholder states created from existing clips with a hue-rotate +
  saturation lift (duotone tinting rejected — the character's orange
  jacket swallows orange tints): `Pace` ← Walk (+160, cyan), `Sleep` ←
  Roll (+250, purple, keeps `sleepZ`), `Fidget` ← Walk (+35, yellow),
  `Sit` ← IdleReady (+100, green), `Stand` ← IdleReady (+190, teal).
  Builder: `scripts/build-stacked-sheets.py` (PIL+numpy, `--keep-old` for
  dry comparison). These are drop-in dev art until bespoke sheets land.
- Bored beats now map to dedicated clips (fidget/glance/rewatch/pace/
  sleep); rewatch alternates Sit/Stand on deterministic beat parity.
  Per-frame `ctx.filter` desaturation retired (tints baked into the
  sheets). ~15% of ambient walk legs use `Pace` for variety.
- `check-assets.js` now layout-aware (PNG IHDR dimension validation per
  stacked sheet) and requires the 5 placeholder states.

Deferred (explicitly agreed): 16-direction system — deferred until the
bespoke-art pipeline is settled (2D art makes the 8 new 2D.5 views awkward
to author; 3D export makes it natural). Documented for a future gated
deliverable; the direction order adopted here is already the extension
base for it.

## Operator Feedback Spec Delta (2026-08-25, fourth review — watch calm + log trust)

Fourth field pass, operator report: (1) Bored still played the same idle
animation the whole time; (2) WatchMode cycled idle/walk/run far too often
and too energetically — should mostly SIT, with standing as a slow
rising chance; (3) "I think you are reading the logs wrong or looking at
the wrong logs" — log reliability is an explicit requirement now.

Locked decisions (operator, 2026-08-25):

1. **WatchMode is calm and sit-dominant.** The watch session is a resting
   posture, not a playground. Lanes redesign:
   - `window_sit_perch` — **Sit** clip, dominant (6–12 loops ≈ 6.7–13s).
   - `window_stand_perch` — **Stand** clip, reached only via the stand-up
     draw (4–10 loops ≈ 5–10s).
   - `window_walk_nudges` — **Walk**, short bounded step away and back
     (2–5 loops ≈ 2–5s), minor garnish (~18%).
   - `window_get_up_transition` / `window_sit_down_transition` — **GetUp**
     / **SitDown** 9-frame palindrome placeholder loops (one 1.08s loop
     each) that bridge pose changes so nothing snaps mid-motion.
   - The old `window_perch_watch` / `window_edge_patrol` /
     `window_run_bounce` lanes are retired.
2. **Age-rising stand chance (operator idea, implemented as-is).**
   `standChance = base(12%) + ramp(→50%)` linear over 8 minutes of
   continuous watch. Low at session start, climbing while the session
   holds. Deterministic per (posture, age, randomUnit).
3. **Posture is the authority.** The next lane is derived from the
   current posture (sit/stand) + the draws above, not from last-lane
   cycling. First beat after standing up is guaranteed a full perch or
   walk beat — no instant sit-down flip.
4. **Bored default doubled to 300s** (watch boredom interval, settings
   default + `settings-runtime` constant), per "WatchMode could go longer
   before entering Bored".
5. **Logs are evidence (requirement, not debug).** `pet-debug.log` now
   writes UNCONDITIONALLY (no longer gated by `DIAGNOSTICS_ENABLED`):
   - `[pet-state] stateChanged state=X clip=Y [requestedClip=Z]
     [visualFallback=...] reason=... source=...` on EVERY activation —
     including same-state re-activations with new clips (the beat trail)
   - `[pet-watch] <event> <detail>` for session beats (lane starts,
     boredom, session start/end)
   ISO-UTC timestamps. Console `[pet-state]` lines remain (abbreviated).
6. **Bored "same animation" = confirmed BUG + fixed.** Root cause: the
   running app's sprite-manifest allowlist (7 core states) silently
   stripped every placeholder clip (Fidget/Pace/Sleep/Sit/Stand) down to
   IdleReady via the state-runtime availability fallback — beats cycled
   fine behind the scenes but every beat LOOKED like IdleReady. Fixes:
   - `main.js` `getAvailableSpriteStateIds` fallback list now includes the
     placeholder states (`REQUIRED_SPRITE_STATES` + 8 placeholders), so a
     manifest-read failure can no longer silently drop lane clips
   - clip-availability fallbacks are now VISIBLE: the state log carries
     `clip=` / `requestedClip=` / `visualFallback=...` and a console
     warning fires on every fallback — no more quiet "nothing changed"
   - regression test `testBoredClipAvailabilityGate` (stale 7-clip
     allowlist must flag `clip:Fidget` fallback; full allowlist must
     preserve the clip)

## Implementation Slice (Mandatory)
- First slice shipped (Spec Gate passed `2026-08-24`; Build Gate passed `2026-08-24`):
  - new pure policy module `watch-behavior-policy.js`:
    - `resolveWatchTarget`: media telemetry + foreground candidate -> active watch target
      or explicit suppression reason (`watch_target_suppressed_not_playing`,
      `watch_target_suppressed_no_foreground`, `watch_target_suppressed_sensor_degraded`)
    - three playful lanes: `window_perch_watch` (IdleReady, screen-facing),
      `window_edge_patrol` (Walk, bounded left/right nudge),
      `window_run_bounce` (Run, bounded toward window center)
    - deterministic `pickNextWatchLane` cycling (no immediate repeats when >=2 lanes
      eligible; anchor-width eligibility; explicit `watch_lane_fallback_perch` reason
      when only perch fits)
    - anchor-relative move resolution (pet stays bounded near its bottom-edge anchor;
      roam/clamp authority untouched)
  - `main.js` lane wiring:
    - `watchBehaviorRuntime` state + `startWatchLane` / `advanceWatchBehaviorLanes` /
      `stepWatchLaneMovement` on the media-watch `inspect_dwell` lane
    - lane visuals applied through `WatchMode` re-activation with `visualOverrides`
      (clip/direction only; no new states, no state writes beyond the existing
      media-watch contract)
    - focus-hold extension carries the active lane clip into re-activation (no
      mid-lane clip reset to IdleReady)
    - lane movement integrated into the existing `roamState` stepper with the same
      clamp authority as roam legs
    - `cancelRoamMotion` now resets watch-lane runtime (dialog open / drag / fling /
      conversation hold), preventing stale lane-step snap on next dwell entry
    - dwell exit (`finishWindowInspectDwell`) always clears lane state with an
      explicit reason
  - observability:
    - `buildCurrentBehaviorRuntimeSnapshot` 14b fields (watch target active/id, source
      app, lane id, lane remaining ms, lane clip, moving, reason)
    - `shell-observability.js` behavior row + `Watch Target Active` / `Watch Behavior`
      detail rows
    - `inventory-shell-renderer.js` `Watch Behavior` summary card row
  - deterministic coverage:
    - new `scripts/check-watch-behavior-policy.js` (target resolution, lane cycling
      determinism, eligibility + fallback, patrol/bounce geometry bounds, visual
      bindings, reasons/remaining)
    - `scripts/check-state-runtime.js` expansion: `testMediaWatchModeLaneVisualOverrides`
      (WatchMode re-activation carries lane clips; perch settle returns IdleReady)
    - acceptance row `D14b-event-driven-watch-behavior`
    - `package.json` lanes: `check:syntax` + `check:contracts` include the new module
      and check script
- Second slice shipped (operator field-test feedback iteration, 2026-08-24):
  - `watch-behavior-policy.js` Bored sub-mode policy:
    - four boring lanes (`bored_fidget`, `bored_glance`, `bored_sleep`,
      `bored_rewatch`) with `BORED_LANE_VISUAL_BINDINGS` (existing directional
      clips only; `sleepZ` overlay for sleep)
    - deterministic `pickBoredLane` forward cycling over `BORED_LANE_ORDER`
      with clamped duration window (`DEFAULT_BORED_LANE_MIN_MS` 2600 /
      `MAX_MS` 4600, fidget window 900–1500)
    - `resolveBoredGlanceMove` bounded one-beat edge step
      (`DEFAULT_BORED_GLANCE_MAX_DELTA_PX` 80)
    - `resolveBoredLaneVisual` clip/direction/overlay binding with fidget
      fallback for unknown lanes
  - `main.js` sticky session + Bored runtime:
    - `watchSessionRuntime` (session start / boredom-due / bored flag / bored
      lane memory / glance movement / fidget pause)
    - `extendMediaWatchInspectDwell` now owns the full engaged + bored visual
      loop: boredom gate flips into Bored; engaged lanes and bored lanes are
      suspended/replaced at the flip; state re-activation carries lane visuals
    - `ensureWatchSessionStarted` / `startBoredWatchMode` /
      `resetWatchSessionRuntime` session lifecycle + bounded event ring
      (`recordWatchSessionEvent` / `listWatchSessionEvents`)
    - `advanceBoredWatchLanes` + `stepBoredWatchMovement` (glance beats move
      through the same `clampWindowPosition` / `applyWindowBounds` authority
      as roam)
    - `isOwnProcessWindowFocused` + `collectOwnWindowHandles` (probe
      `processId` parity + native window handle fallback) folded into
      `shouldHoldMediaWatchInspectByFocus`
    - `finishWindowInspectDwell` resets the watch session with the exit
      reason; `cancelRoamMotion` releases it on explicit user action
    - `isAmbientStateId` now includes `Bored`
    - cross-monitor seam walk: `beginRoamLeg` widens `roamBounds` to the
      union of pet-display + destination-display clamp areas when the
      destination sits on another display (`getDisplayIdForPoint`)
    - `reassertPetAlwaysOnTop` + `startPetAlwaysOnTopWatchdog`
      (`screen-saver` level, immediate + 5s cadence)
  - `config/state-catalog.json` new `Bored` state (`priority 22`, `IdleReady`
    baseline visual, `label: bored`)
  - `settings-runtime.js` + `config/settings.json` + `shell-settings-editor.js`
    new `behavior.boredomIntervalMs` setting (default 150000, clamped
    30000–3600000, env override `PET_BOREDNESS_INTERVAL_MS`)
  - `renderer.js` Bored procedural stopgap: per-frame `ctx.filter`
    desaturation over the character only (`BORED_CHAR_FILTER`) +
    `bored_behavior` badge subtext in the diagnostics overlay
  - observability: `Build Watch Behavior Observability` gains
    `watchSessionActive` / `watchSessionBored` / `watchSessionStartedAtMs` /
    `watchSessionBoredSinceMs` / `watchSessionBoredLane` /
    `watchSessionEvents`; `activeAvoidedDisplays` humanized via
    `buildHumanizedAvoidedDisplays` / `resolveDisplayLabelById`;
    `shell-observability.js` `Watch Session` + `Watch Session Events` detail
    rows + display-name labels; `inventory-shell-renderer.js` humanized
    `Avoided Displays` summary + 2.5s silent Status auto-refresh pump
  - deterministic coverage:
    - `scripts/check-watch-behavior-policy.js` bored-lane suite
      (`testBoredLaneCatalogIntegrity`, `testBoredLaneSelection`,
      `testBoredGlanceGeometry`, `testBoredLaneVisuals`)
    - live sanity: Bored activation through the real `state-runtime` catalog
      path verified (baseline clip + sleep-lane override clip/direction/overlay)

## Visible App Outcome
- **PARKED:** the default isolated owner trial cannot reach media-aware watch
  behavior. While focused YouTube playback was visibly active, Status reported
  `Watch Behavior: none` and the pet continued ordinary Roam behavior. The
  corrected stand ramp and calm lanes remain in source, but they are not
  player-reachable through the required `npm start` trial path.

## Acceptance Notes
- Mic's first visible mismatch is terminal for this bounded attempt: the pet no
  longer notices Spotify or YouTube playback and keeps roaming.
- Screenshot evidence shows focused, playing YouTube beside a healthy Behavior
  Runtime whose `Watch Behavior` value is `none`.
- The preserved isolated-run log contains 856 state lines, zero `[pet-watch]`
  events, zero `media_playing` reasons, and 35 short generic foreground-inspect
  entries. Those six-second inspect visits are not sticky media-watch sessions.
- Root cause is confirmed at the launch boundary introduced by checkpoint
  `637a00e`: isolated mode sets `buildStartupLanePolicy(...).localMedia` to
  `false` and overlays `sensors.media.enabled = false`; the isolation contract
  check explicitly asserts that local media is disabled.
- Per the M0B close-or-park contract, this is recorded as `PARK`. No product
  repair or fifth 14b iteration is authorized by this disposition.

## Iteration Log
- `2026-08-27`: M0B owner trial returned `PARK`: focused YouTube playback did not populate a watch target and the pet continued Roam. Screenshot, preserved runtime log, source trace, and isolation-policy contract agree that default `npm start` disables the local-media startup lane and sensor. No repair attempted; 14b is terminally parked.
- `2026-08-27`: M0B Gear-1 correction completed with strict RED/GREEN proof: exact saturation test failed at 0.38, root formula corrected to base 0.12 + ramp 0.38 = 0.50, current acceptance wording replaced retired lanes. Full check green; acceptance `30/30`; canonical evidence unchanged. The later owner trial returned `PARK`.
- `2026-08-25`: Product-roadmap pivot approved. Status `implementing` -> `blocked`; broad iteration stopped. One isolated M0 close-or-park attempt remains.
- `2026-03-08`: Queued draft created to capture post-`14ab` playful watch behavior contract.
- `2026-03-09`: Anchor policy aligned with `14ab` bottom-edge WatchMode contract (no side/top fallback anchors in first slice).
- `2026-08-22`: Activated as current deliverable after green post-dormancy sanity run (all check lanes green; acceptance `28/28`); status `queued` -> `specifying`.
- `2026-08-24`: Anchor policy wording aligned with `14ab` final tuning: initial watch-anchor selection uses corner-preferred weighted bottom-edge selection; deterministic `bottom_center`-first order retained only as blocked-candidate fallback traversal. No visible app change (spec alignment).
- `2026-08-24`: Spec Gate passed - operator reviewed the drafted deliverable as-is and authorized the first implementation slice. Status `specifying` -> `implementing`.
- `2026-08-24`: First implementation slice shipped (policy module + main.js lane wiring + observability + checks + acceptance row). Build Gate passed: `npm run check:syntax`, `npm run check:contracts`, `npm run check:acceptance` -> `29/29` all green.
- `2026-08-24`: Operator field-test review returned: premature roam exit, cross-monitor "pop", Status focus-steal, short watch duration, erratic avoid copy, on-top under fullscreen, "slides left/right with no words". Root causes identified (fixed 30s dwell cap; `roam_bounds_clamped` seam snap; probe sees own shell window; default `screen-saver`-level gap).
- `2026-08-24`: Operator approved iteration defaults: sticky watch, Bored sub-mode (~2.5 min, Settings field), on-top incl. browser fullscreen, seam walk, own-surface focus neutrality. Spec delta locked (no new deliverable).
- `2026-08-25`: Operator third-review feedback: Bored churn bug (same animation the whole time; `Bored -> Idle -> Bored` log) + sheet-restructure request (row-stacked direction stacks, standard S-first CW convention, 16-dir consideration, hue-shifted placeholder states for fidget/sleep/sit/stand/pace). Third spec delta locked.
- `2026-08-25`: Third implementation slice shipped: `holdUntilReactivated` state-runtime hold (churn fix + regression test), frozen per-beat Bored visuals (no mid-beat clip swaps), loop-count cadence for both watch lane families, all sheets converted to row-stacked single files (manifest v2 `row_per_direction`; loader + `check-assets.js` layout-aware), five hue-tinted placeholder states via `scripts/build-stacked-sheets.py`, rewatch Sit/Stand parity alternation, ~15% Pace roam legs, renderer desat retired. 16-direction system explicitly deferred to a future gated deliverable. Checks green: `check:syntax`, `check:contracts` (27), `check:acceptance` -> `29/29`, live runtime hold regression ✓.
- `2026-08-25`: The `14b` workflow-snapshot sync that was pending against the project guidance document is now obsolete: Mic has directed that status updates go to repo-root `STATUS.md` instead (see STATUS.md header). No further writes of status text to the protected project guidance file.

## M0B Build Value Receipt (`2026-08-27`)

| Item | Result |
|---|---|
| Player capability now real | None through the required isolated launch path; the corrected 12% -> 50% policy is unreachable because isolated mode disables local media sensing |
| Exact trial | `npm start` -> focus detectable video -> observe calm watch through Bored -> stop/resume playback -> tray Quit |
| Expected visible result | Predominantly Sit/Stand, minor short Walk only, no run-bounce, visibly varied Bored clips, clean stop/resume recovery |
| Actual visible result | Focused YouTube playback produced no watch target; Status remained `Watch Behavior: none`; pet continued Roam |
| Automated proof | Policy RED at `0.38`, GREEN at exact `0.50`; current `npm run check` passes; isolated startup-policy probe returns `localMedia: false`; preserved owner-run log has `0` media-watch events |
| Mic observation | `PARK` - "The pet no longer notices when I play media such as Spotify or YouTube" |
| Spend | Gear 1 Direct; `0 / 0` independent dispatches; `0 / 1` correction cycles consumed |
| Remaining gap | A future admitted deliverable must decide whether and how read-only local media sensing may run safely in an isolated profile |
| Cut/defer | No broad watch redesign, movement-authority changes, new art, isolation-policy repair, or another 14b loop |
| Recommendation | `PARK/CLOSE` - remove 14b from the critical path and preserve the evidence |

## Gate Status
- `Spec Gate`: `passed` (`2026-08-24`; operator reviewed drafted deliverable as-is; second-review spec delta locked same day; third + fourth review deltas locked `2026-08-25`)
- `Build Gate`: `passed` (`2026-08-27`; exact ramp correction, current card, full checks + acceptance `30/30`)
- `Acceptance Gate`: `parked` (`2026-08-27`; required isolated trial cannot detect active media)
- `Overall`: `blocked` (`parked`; terminal M0B disposition, no further broad iteration)

## Change Log
- `2026-08-27`: M0B owner trial failed at entry: default isolated mode suppresses the local-media lane and forces the media sensor disabled, so active YouTube/Spotify cannot populate a watch target. Mic's exact mismatch is recorded and 14b is parked without another repair loop.
- `2026-08-27`: M0B Build Gate passed. Exact stand ramp corrected from accidental 38% ceiling to promised 50%; current acceptance card names calm lanes and simple playback recovery; full regression + acceptance `30/30` green. The subsequent owner trial parked the deliverable.
- `2026-08-25`: Approved Steam-demo roadmap superseded the prior execution order; `14b` blocked for one M0 close-or-park attempt and no longer blocks `14c` or future demo milestones.
- `2026-03-08`: File created from post-`14ab` handoff planning.
- `2026-03-09`: Replaced lower-right-first anchor language with bottom-edge-only watch anchor contract.
- `2026-08-22`: Activated as current deliverable; status -> `specifying` (tracker + AGENTS.md synced).
- `2026-08-24`: Aligned watch-anchor policy with `14ab` corner-preferred weighting (spec alignment before operator Spec Gate review); no visible app change.
- `2026-08-24`: Spec Gate passed; status -> `implementing`; tracker + AGENTS.md synced.
- `2026-08-24`: First implementation slice shipped; Build Gate passed (`29/29`); tracker + AGENTS.md synced.
- `2026-08-24`: Operator field-test feedback received; root-cause analysis complete; iteration spec delta approved and locked as part of 14b.
- `2026-08-24`: Second implementation slice shipped (sticky watch + Bored state + focus/on-top/seam/Status fixes); checks green (`29/29`); operator acceptance pass pending.
- `2026-08-24`: AGENTS.md `Current Workflow Snapshot` synced after operator consent (spec delta + both slice outcomes + gate state); tracker + deliverable + AGENTS.md aligned for the second operator field-test pass.
- `2026-08-25`: Operator third review: Bored churn bug (`Bored -> Idle -> Bored` flicker; same animation the whole time) + sprite-sheet restructure request (row-stacked direction stacks, S-first CW convention, 16-dir discussion, five hue-shifted placeholder states). Third spec delta locked (iteration scope; 16-dir explicitly deferred).
- `2026-08-25`: Third implementation slice shipped: `holdUntilReactivated` state-runtime hold (churn fix + deterministic regression test), frozen per-beat Bored visuals (no mid-beat clip swaps), loop-count cadence for WatchMode + Bored lane families, all sheets converted to row-stacked single files (manifest v2 `row_per_direction`; loader + `check-assets.js` layout-aware), five hue-tinted placeholder states (`Pace`/`Sleep`/`Fidget`/`Sit`/`Stand`) via `scripts/build-stacked-sheets.py`, rewatch Sit/Stand parity alternation, ~15% Pace roam legs, renderer per-frame desaturation retired. Checks green: `check:syntax`, `check:contracts` (27), `check:acceptance` -> `29/29`; live runtime regression verified (held Bored survives dwell; bare Bored still expires to Idle).
- `2026-08-25`: Operator fourth field review: (a) Bored STILL same-animation-the-whole-time — traced to the state-runtime clip-availability gate silently stripping placeholder clips when a session started before the manifest update (stale 7-state allowlist); fixed (availability list + `visualFallback=` visibility in the state log + `testBoredClipAvailabilityGate` regression). (b) WatchMode too energetic / too fast — four-review spec delta locked and implemented as the calm posture state machine (`window_sit_perch` dominant, `window_stand_perch` + `window_walk_nudges`, `window_get_up/sit_down_transition` one-loop GetUp/SitDown placeholder beats, age-rising stand chance 12% -> 50% over 8 min, watch boredom interval default 150s -> 300s). (c) Log reliability: `pet-debug.log` now always-on with ISO timestamps + `clip=`/`reason`/`source` + `[pet-watch]` beat lines (no longer gated by `DIAGNOSTICS_ENABLED`); Bored lane start/end logged via `recordWatchSessionEvent`. New placeholder assets (`SitAlt` magenta, `GetUp`/`SitDown` coral palindromic 9-frame transitions) + manifest v2 `sheetLayout: row_per_direction` (15 states); `check-assets.js` + `REQUIRED_SPRITE_STATES` extended. Deterministic coverage rewritten for the calm cadence + posture state machine. Checks green: `check:syntax`, `check:contracts` (27), `check:acceptance` -> `29/29`; live boot verified (renderer healthy, no `visualFallback` warnings, `clip=` present in `pet-debug.log`). Build Gate re-passed pending; Acceptance Gate pending on the fifth operator field-pass.
