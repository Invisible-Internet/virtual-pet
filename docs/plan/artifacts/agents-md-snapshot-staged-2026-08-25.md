# AGENTS.md Snapshot Staged Block (third slice, 2026-08-25)

Staged for the AGENTS.md `### Current Workflow Snapshot` section. The previous
attempt was blocked by a protected-file approval-prompt timeout (silence is not
consent — apply only after an approved consent card).

Replace the section from `### Current Workflow Snapshot` down through the
`- Current Session Shipped Outcome:` block with:

```
### Current Workflow Snapshot
- Current Deliverable: `14b-event-driven-watch-behavior`
- Workflow State: `implementing`
- Current Status: `implementing`
- Last Completed Deliverable: `14ab-active-window-avoidance`
- Next Detailed Target: `14c-touch-and-gaze-reactions` (roadmap sequence; rough only)
- Next Queued Target: `none`
- Current Gate State:
  - `Spec Gate`: `passed` (`2026-08-24`; operator reviewed drafted deliverable as-is; field-test iteration spec deltas locked 2026-08-24 + 2026-08-25)
  - `Build Gate`: `passed` (`2026-08-25`; three slices implemented, checks green: syntax/contracts/acceptance -> `29/29`)
  - `Acceptance Gate`: `pending` (third operator field-test pass required after Bored churn fix + sheet restructure)
- Current Session Shipped Outcome:
  - `visible app/runtime change delivered` (`14b` third slice: Bored churn fix, loop-cadence lanes, row-stacked sprites + 5 hue-tinted placeholder states; operator field-test pass pending)
- Closed `14b` third-slice implementation outcome:
  - Bored churn fix: lane-owned state activations now pass `holdUntilReactivated` (new state-runtime flag; state timer parks, lane/session logic owns exit) — root cause was beat-dwell `durationMs` self-expiring Bored to default `Idle` every ~3s while the lane machine re-activated it; frozen per-beat Bored visual (`watchSessionRuntime.laneVisual`) stops mid-beat clip swaps; regression test `testBoredLaneHoldUntilReactivated` in `scripts/check-state-runtime.js`
  - Lane cadence: dwell = integer loop counts per lane (deterministic draw) x clip loop duration (`CLIP_LOOP_PROFILE` synced with manifest) for WatchMode (perch 1-3 / patrol 2-5 / run-bounce 3-8) and Bored (fidget 2-4 / glance 2-5 / rewatch 1-3 / pace 2-5 / sleep 4-10)
  - Sprite sheet restructure (manifest v2 `sheetLayout: "row_per_direction"`): all 7 core states now ONE file each (`Girl_{State}.png`) with 8 direction rows (standard S-first clockwise sprite-sheet order); loader math in `renderer-sprite-runtime.js`; `check-assets.js` layout-aware (PNG IHDR dimension validation) and requires the 5 placeholder states; builder `scripts/build-stacked-sheets.py` (PIL+numpy, `--keep-old` dry compare)
  - Five hue-tinted placeholder states (HSV hue-rotate + saturation lift; drop-in until bespoke art lands): `Pace` <- Walk (+160), `Sleep` <- Roll (+250, keeps `sleepZ`), `Fidget` <- Walk (+35), `Sit` <- IdleReady (+100), `Stand` <- IdleReady (+190)
  - Wiring: Bored beats map to dedicated clips; rewatch alternates Sit/Stand on beat parity; ~15% ambient walk legs use `Pace`; renderer per-frame Bored desaturation retired (tints baked)
  - 16-direction system explicitly deferred (operator decision) to a future gated deliverable; current row order is the extension base
- Closed `14b` second-slice implementation outcome:
  - sticky watch session (indefinite hold while playback + focus hold; Bored gate before roam exit)
  - `Bored` state: catalog entry (priority 22), `behavior.boredomIntervalMs` setting (default 150000, 30s-1h, env `PET_BOREDNESS_INTERVAL_MS`), micro-BT lanes (`bored_fidget` / `bored_glance` / `bored_rewatch` / `bored_pace` / `bored_sleep`)
  - own-surface focus neutrality (`isFocusedWindowMatchingInspectAnchor` own-process exemption: Status/Inventory/prop/zone windows no longer read as focus loss)
  - cross-monitor seam walk (`beginRoamLeg` union clamp across both displays; `getDisplayIdForPoint`)
  - always-on-top: `setAlwaysOnTop(true, 'screen-saver')` on all pet windows + 5s re-assert watchdog
  - Status shell: 2.5s silent auto-refresh while visible; humanized `Avoided Displays` copy (`resolveDisplayLabelById`); bounded watch-session event ring in `Behavior Runtime` detail
- Closed `14b` first-slice implementation outcome:
  - `watch-behavior-policy.js`: `resolveWatchTarget` (playback + foreground candidate -> target or explicit suppression reason), lane cycling (`window_perch_watch` / `window_edge_patrol` / `window_run_bounce`), bounded patrol/run-bounce moves, per-lane visual bindings (clip + direction only)
  - `main.js`: watch lane wiring on the inspect dwell (advance/step/cancel), lane-driven visual overrides on WatchMode activations, session diagnostics
  - `shell-observability.js` + `inventory-shell-renderer.js`: `Watch Behavior` detail rows (active/lane/reason/window/lane remaining)
  - coverage: `scripts/check-watch-behavior-policy.js`, acceptance row `D14b-event-driven-watch-behavior`
```
