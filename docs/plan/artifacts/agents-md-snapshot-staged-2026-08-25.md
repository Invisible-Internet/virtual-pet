# AGENTS.md Snapshot Staged Block (fifth slice set, 2026-08-25)

Staged for the AGENTS.md `### Current Workflow Snapshot` section (replaces the
block starting at that heading through the end of the
"`14b` first implementation slice shipped" item). The 2026-08-25 writes to
AGENTS.md were blocked three times by protected-file approval-prompt timeouts;
do NOT retry until the user approves a consent card. Apply as-is.

---
### Current Workflow Snapshot
- Current Deliverable: `14b-event-driven-watch-behavior`
- Workflow State: `implementing`
- Current Status: `implementing`
- Last Completed Deliverable: `14ab-active-window-avoidance`
- Next Detailed Target: `14c-touch-and-gaze-reactions` (roadmap sequence; rough only)
- Next Queued Target: `none`
- Current Gate State:
  - `Spec Gate`: `passed` (`2026-08-24`; operator reviewed draft as-is; field-review spec deltas #2/3/4 locked on top)
  - `Build Gate`: `passed` (`2026-08-25`; four slices implemented; checks green: syntax/contracts/acceptance -> `29/29`)
  - `Acceptance Gate`: `pending` (fifth operator field-test pass; evidence must include a `pet-debug.log` Bored beat trail)
- Current Session Shipped Outcome:
  - `visible app/runtime change delivered` (`14b` fourth slice: calm sit-dominant WatchMode posture machine + Bored clip-availability fix + always-on `pet-debug.log` forensics)
- Closed `14b` implementation outcome:
  - spec lock remains active in `docs/plan/14b-event-driven-watch-behavior.md` (four field-review deltas locked 2026-08-24/25: sticky watch + Bored; churn fix + row-stacked sheets + 5 hue-tinted placeholders; calm sit-dominant WatchMode + log trust + Bored clip-availability fix)
  - first + second implementation slices: media watchdog (`MEDIA_WATCHMODE_DWELL_MS`, focused-window hold), sticky watch session (`watchSessionRuntime`), `Bored` state (catalog priority 22) + Bored beat machine, `screen-saver`-level always-on-top watchdog, cross-monitor seam walk, seam/focus fixes, `holdUntilReactivated` state-runtime hold (Bored churn fix + `testBoredLaneHoldUntilReactivated` regression)
  - third implementation slice (2026-08-25): row-stacked sheets (`manifest.json` v2 `sheetLayout: "row_per_direction"`, one PNG per state, 8 rows S-first CW; `renderer-sprite-runtime.js` row math; `scripts/check-assets.js` IHDR dimension validation; `scripts/build-stacked-sheets.py` PIL builder), five hue-tinted dev placeholder states (`Pace`/`Sleep`/`Fidget`/`Sit`/`Stand`), loop-count cadence for watch + Bored lanes, rewatch Sit/Stand beat parity, ~15% `Pace` roam legs, renderer per-frame desaturation retired
  - fourth implementation slice (2026-08-25):
    - Bored "same animation the whole time" CONFIRMED root cause: state-runtime clip-availability gate silently stripped placeholder clips to `IdleReady` when built from a stale 7-state allowlist; fix = `REQUIRED_SPRITE_STATES`/`getAvailableSpriteStateIds` now carry all 8 placeholder states, fallback is visible (`clip=` / `requestedClip=` / `visualFallback=` in log + console warning), regression `testBoredClipAvailabilityGate`
    - WatchMode calm redesign: posture state machine (`window_sit_perch` dominant, `window_stand_perch`, `window_walk_nudges` ~18%, `window_get_up_transition` / `window_sit_down_transition` one-loop transition beats), age-rising stand chance `12% -> 50%` over 8 min (`standChanceForAge`), posture is the authority, first standing beat never sits back down
    - new dev placeholders `SitAlt` (hue +280) + `GetUp`/`SitDown` (coral, 9-frame palindromic loops from Run frames); manifest now 15 states
    - watch boredom interval default `300000ms` (`config` + `settings-runtime`)
    - `pet-debug.log` is ALWAYS-ON (no longer gated by `DIAGNOSTICS_ENABLED`): `[pet-state] stateChanged state=... clip=... reason=... source=...` on every activation incl. same-state re-activation with new clip + `[pet-watch] <event> <detail>` session-beat lines, ISO-UTC timestamps, 250-line rotation
- `14b` first implementation slice shipped:
  - new pure policy module `watch-behavior-policy.js`:
---

(End of staged block; the remainder of the original `first implementation slice`
bullets stays unchanged.)
