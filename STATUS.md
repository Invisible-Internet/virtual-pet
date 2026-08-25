# STATUS.md — virtual-pet

> Since `2026-08-25` (Mic's directive): AI session status updates go to THIS
> file, not `AGENTS.md`. Do not write status updates to `AGENTS.md`. Its
> `Post-v1 Workflow` section still governs process (gates, status schema, sync
> discipline) — but the "sync AGENTS.md" step of the Session-End Sync Rule is
> replaced by updating this file.

## Current Deliverable
- `14b-event-driven-watch-behavior`
- Workflow State: `implementing`
- Last Completed Deliverable: `14ab-active-window-avoidance` (closed 2026-03-09)
- Next Detailed Target: `14c-touch-and-gaze-reactions` (roadmap sequence; rough only)

## Gate Status (`14b`)
- `Spec Gate`: `passed` (`2026-08-24`; operator review pass 2 spec delta locked
  same day; passes 3 and 4 spec deltas locked `2026-08-25`)
- `Build Gate`: `passed` (`2026-08-25`; four implementation slices)
- `Acceptance Gate`: `pending` — awaiting operator field-test pass 5 (focus:
  calm watch behavior + Bored beat cycling + `pet-debug.log` trail)

## Current Shipped Outcome (session of `2026-08-25`, pass 4)
**Visible app/runtime change delivered** — `14b` slice 4 committed
(`e7b16ff`), all checks green:

- `Bored` clip-availability bug fixed: placeholder clips were silently degraded
  to `IdleReady` against a stale 7-clip allowlist (why Bored looked stuck on one
  idle animation). Allowlist now carries all placeholder states; every visual
  fallback is now explicit (`visualFallback=clip:...`, console warning) with a
  deterministic regression test.
- Log confidence work (operator reported logs could not be trusted):
  `pet-debug.log` writes unconditionally — timestamped `[pet-state]
  stateChanged ... state=X clip=Y reason=Z source=S` on every activation
  including same-state lane re-activations, plus `[pet-watch]` session/lane
  beat lines and `[pet-watch]` boredom markers. Readable in Notepad.
- WatchMode calm redesign (operator spec): posture state machine —
  sit-perch dominant (7–13s beats), stand chance rises 12% → 50% over ~8 min of
  continuous watch, `GetUp`/`SitDown` transition beats between postures,
  walk-nudge as minor garnish, run-bounce lane retired, boredom default
  doubled 2.5 min → 5 min.
- Three new placeholder states: `SitAlt` (magenta), `GetUp` / `SitDown`
  (coral palindromic transition loops) — manifest now 15 states; all are
  drop-in swaps when 3D-art originals land.

Verification: `check:syntax`, `check:contracts` (27 modules),
`check:acceptance` 29/29, `check-state-runtime` (incl. availability-gate
regression), `check-watch-behavior-policy` (posture/ramp tests),
`check-assets` (15 states), live boot clean with clip fields landing in
`pet-debug.log`.

## Next 3 Actions
1. Operator field-test pass 5: watch a video for 3–5 min (watch should be mostly
   sitting, stand occasionally, never frantic), trigger Bored (boredom interval
   can be lowered in Advanced Settings), read the `pet-debug.log` Bored beat
   trail (fidget → glance → rewatch → pace → sleep with distinct clips).
2. On pass: mark `Acceptance Gate: passed`, close `14b`, queue `14c` spec.
3. Draft `14c-touch-and-gaze-reactions` from the `11-15` rough-in before the
   next implementation slice.

## Open Items / Deferred
- `16` direction sheets — deferred until the 3D art pipeline is settled
  (documented in `docs/plan/14b-event-driven-watch-behavior.md`).
- Bespoke 3D art for: Pace, Sleep, Fidget, Sit, SitAlt, Stand, GetUp, SitDown
  (current set is hue-rotated placeholders from core sheets).
- Watch-mode "laying down" poses — need bespoke art; until then `SitAlt`
  carries the second sit variant.

## Changelog
- `2026-08-25`: file created per Mic's directive (replaces AGENTS.md as the
  status-update location).
