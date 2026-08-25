# Deliverable 14b: Event-Driven Watch Behavior

**Deliverable ID:** `14b-event-driven-watch-behavior`  
**Status:** `implementing`  
**Owner:** `Mic + Primea`  
**Last Updated:** `2026-08-24`  
**Depends On:** `14ab-active-window-avoidance`  
**Blocks:** `14c-touch-and-gaze-reactions`

## Objective
Promote playful window inspection into a deterministic media-aware watch system so the pet can watch active playback windows from a bottom-edge lane (back-turned screen-facing illusion), alternate watch-side behaviors, and roam less mechanically while preserving movement authority and guardrails.

## In Scope
- Event-driven watch trigger from existing local media session telemetry (`isPlaying`, `sourceAppLabel`, provider).
- Coupling playback signal with foreground-window bounds from `14ab` to pick one active watch target.
- Deterministic watch anchor policy:
  - bottom-edge anchors only (to preserve back-turned facing-screen animation illusion)
  - selection reuses `14ab` corner-preferred weighted bottom-edge selection (corners strongly favored, `bottom_center` kept as bounded variation)
  - deterministic fallback order when preferred candidates are blocked: `bottom_center` -> `bottom_right_quarter` -> `bottom_left_quarter`
  - bounded on-window placement allowed only in bottom-edge band inherited from `14ab`
  - if no bottom-edge anchor is valid, suppress watch anchor with explicit fallback reason (no top/side fallback anchors in first slice)
- Playful watch behavior lanes:
  - `window_perch_watch` (sit/stare at contents)
  - `window_edge_patrol` (walk edge while peering in)
  - `window_run_bounce` (bounded run to edge + bounce-off reaction)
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
When media playback is active on a focused window, the pet moves to a deterministic bottom-edge watch anchor for a back-turned viewing illusion and cycles playful watch behaviors instead of constant generic roaming, while exposing explicit reason/fallback visibility.

## Operator Demo Script (Mandatory)
1. Start app on Windows with `Roam: Desktop` active.
2. Open `Status...` -> `Behavior Runtime` detail.
3. Start a video in a detectable media app (for example YouTube in browser, VLC, or Windows Media Player) and focus the playback window.
4. Wait one behavior decision cycle.
5. Confirm pet moves to a bottom-edge watch anchor (corner-preferred per `14ab` weighting, or a deterministic fallback-order anchor if preferred candidates are blocked).
6. Keep playback active and observe at least two watch behavior transitions (`window_perch_watch`, `window_edge_patrol`, or `window_run_bounce`).
7. Pause/stop playback.
8. Confirm pet exits watch behavior and returns to normal roam arbitration.

## Failure / Recovery Script (Mandatory)
1. Simulate media-sensor degraded/unavailable while a playback window is focused.
2. Confirm watch behavior is suppressed with explicit reason and pet falls back safely (no freeze).
3. Restore media sensor and playback.
4. Confirm watch behavior resumes with deterministic target/anchor selection.

## Quick Operator Test Card (Mandatory)
### Preflight (2 min max)
1. Run: `npm start`
2. Open: tray `Status...` -> `Behavior Runtime` detail
3. Confirm start signal: `Watch Behavior: idle` and media sensor healthy.

### Happy Path (5 min max)
1. Action: start/focus active video playback window.
   - Expect: `Watch Target` populated with source app + bounds.
2. Action: wait one decision cycle.
   - Expect: pet settles at bottom-edge watch anchor (or explicit bottom-edge anchor unavailable reason).
3. Action: continue playback for another cycle.
   - Expect: playful watch behavior transition visible without motion instability.

### Failure + Recovery (5 min max)
1. Break it: disable/degrade media sensor during playback.
   - Expect degraded signal: explicit watch suppression reason.
2. Recover it: re-enable sensor and resume playback.
   - Expect recovered signal: watch target and watch behavior re-activate.

### Pass / Fail Checklist
- [ ] Playback-triggered watch target selection is visible.
- [ ] Bottom-edge-only watch anchor behavior is visible.
- [ ] Playful watch behaviors occur without drag/clamp regressions.
- [ ] Degraded media path is explicit and recoverable.

## Acceptance Evidence Checklist (Mandatory)
- [ ] Status capture with active watch target + anchor reason.
- [ ] Status capture showing at least one playful watch behavior transition.
- [ ] Status capture for degraded media sensor suppression and recovery.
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
- Playful watch behavior lanes are visible and bounded.
- Failure/recovery paths are explicit, deterministic, and non-stalling.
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
- Visible app/runtime change delivered: media watch dwell now runs playful watch
  behavior lanes (perch/patrol/run-bounce) with Status visibility; second slice
  delivers sticky watch + the Bored state (fidget/glance/sleep/rewatch with
  desaturated stopgap visuals), own-surface focus neutrality, `screen-saver`
  always-on-top, cross-monitor seam walk, Status auto-refresh + humanized
  avoid-monitor copy, and the watch-session event ring. Deterministic checks
  green (`check:syntax`, `check:contracts`, `check:acceptance` -> `29/29`).
  Operator demo pending for the Acceptance Gate.

## Acceptance Notes
- Operator demo + failure/recovery script pending (post Build Gate).
- Field-test feedback items (premature roam exit, monitor "pop", Status
  focus-steal, short watch duration, unclear avoid labels, on-top under
  fullscreen, "slides with no words") are addressed by the second slice;
  the second operator pass is the Acceptance Gate evidence.

## Iteration Log
- `2026-03-08`: Queued draft created to capture post-`14ab` playful watch behavior contract.
- `2026-03-09`: Anchor policy aligned with `14ab` bottom-edge WatchMode contract (no side/top fallback anchors in first slice).
- `2026-08-22`: Activated as current deliverable after green post-dormancy sanity run (all check lanes green; acceptance `28/28`); status `queued` -> `specifying`.
- `2026-08-24`: Anchor policy wording aligned with `14ab` final tuning: initial watch-anchor selection uses corner-preferred weighted bottom-edge selection; deterministic `bottom_center`-first order retained only as blocked-candidate fallback traversal. No visible app change (spec alignment).
- `2026-08-24`: Spec Gate passed - operator reviewed the drafted deliverable as-is and authorized the first implementation slice. Status `specifying` -> `implementing`.
- `2026-08-24`: First implementation slice shipped (policy module + main.js lane wiring + observability + checks + acceptance row). Build Gate passed: `npm run check:syntax`, `npm run check:contracts`, `npm run check:acceptance` -> `29/29` all green.
- `2026-08-24`: Operator field-test review returned: premature roam exit, cross-monitor "pop", Status focus-steal, short watch duration, erratic avoid copy, on-top under fullscreen, "slides left/right with no words". Root causes identified (fixed 30s dwell cap; `roam_bounds_clamped` seam snap; probe sees own shell window; default `screen-saver`-level gap).
- `2026-08-24`: Operator approved iteration defaults: sticky watch, Bored sub-mode (~2.5 min, Settings field), on-top incl. browser fullscreen, seam walk, own-surface focus neutrality. Spec delta locked (no new deliverable).
- `2026-08-24`: Second implementation slice shipped (sticky session + Bored state + own-surface focus hold + seam walk + always-on-top watchdog + Status auto-refresh/humanized copies + event ring). Checks green: `check:syntax`, `check:contracts`, `check:acceptance` -> `29/29`.
- `2026-08-24`: AGENTS.md session-snapshot write was blocked by an approval-prompt timeout (protected-file guard); tracker + this deliverable doc are synced — defer the AGENTS.md `Current Workflow Snapshot` update to the next session start and apply it from this deliverable doc.

## Gate Status
- `Spec Gate`: `passed` (`2026-08-24`; operator reviewed drafted deliverable as-is; second-review spec delta locked same day)
- `Build Gate`: `passed` (`2026-08-24`; both slices implemented, checks green, demoable via media playback + `Status -> Behavior Runtime`)
- `Acceptance Gate`: `pending` (second operator field-test pass required after feedback iteration)
- `Overall`: `implementing` (iteration slice shipped; awaiting operator acceptance)

## Change Log
- `2026-03-08`: File created from post-`14ab` handoff planning.
- `2026-03-09`: Replaced lower-right-first anchor language with bottom-edge-only watch anchor contract.
- `2026-08-22`: Activated as current deliverable; status -> `specifying` (tracker + AGENTS.md synced).
- `2026-08-24`: Aligned watch-anchor policy with `14ab` corner-preferred weighting (spec alignment before operator Spec Gate review); no visible app change.
- `2026-08-24`: Spec Gate passed; status -> `implementing`; tracker + AGENTS.md synced.
- `2026-08-24`: First implementation slice shipped; Build Gate passed (`29/29`); tracker + AGENTS.md synced.
- `2026-08-24`: Operator field-test feedback received; root-cause analysis complete; iteration spec delta approved and locked as part of 14b.
- `2026-08-24`: Second implementation slice shipped (sticky watch + Bored state + focus/on-top/seam/Status fixes); checks green (`29/29`); operator acceptance pass pending.
