# AGENTS.md

This file defines project-specific guidance for AI agents working in `virtual-pet`.

## Project Summary

- Runtime: Electron desktop app (single transparent frameless window).
- Entry points:
  - `main.js`: window lifecycle, drag movement, monitor clamping, diagnostics pipeline.
  - `preload.js`: safe IPC bridge (`contextIsolation: true`, `nodeIntegration: false`).
  - `renderer.js`: canvas rendering and pointer input forwarding.
  - `index.html`: minimal renderer host.

## Current Behavior (Source of Truth)

- Drag authority is in the main process:
  - Renderer sends `pet:beginDrag`, `pet:drag`, `pet:endDrag`.
  - Main reads cursor via `screen.getCursorScreenPoint()`.
- Window size is intentionally fixed:
  - `WINDOW_SIZE = { width: 320, height: 320 }`.
  - Main enforces size via `setContentBounds(...)` while dragging.
- Visible pet is smaller than window:
  - `PET_VISUAL_BOUNDS = { x: 50, y: 50, width: 220, height: 220 }`.
  - This is used for edge clamping and drawing anchor.
- Multi-monitor behavior:
  - Active display is selected from cursor location with sticky fallback.
  - Clamping uses either `display.workArea` or `display.bounds` based on config.

## Configuration Flags

Update these in `main.js`:

- `DIAGNOSTICS_ENABLED`
  - `true`: console logs + `pet-debug.log` + renderer debug overlay.
  - `false`: no diagnostics output and no overlay.
- `CLAMP_TO_WORK_AREA`
  - `true`: pet stops at taskbar/menu-bar edges (recommended default).
  - `false`: pet can overlap taskbar regions.

## Critical Invariants

When changing drag/movement code, preserve these unless explicitly requested:

1. Main process remains the source of truth for drag deltas and clamping.
2. Window content size remains fixed during drag.
3. `PET_VISUAL_BOUNDS` in `main.js` and `renderer.js` stay in sync.
4. `preload.js` remains minimal and secure:
   - keep `contextIsolation: true`
   - keep `nodeIntegration: false`
   - expose only required IPC APIs

## Editing Guidance

- Prefer small, targeted edits.
- Do not introduce new dependencies unless requested.
- Keep code ASCII unless file already requires otherwise.
- Avoid reintroducing `window.setPointerCapture(...)` on `window`; pointer capture should stay on the canvas element.

## How To Run

- Install: `npm install`
- Start app: `npm start`

## Manual Verification Checklist

After movement/monitor changes, verify:

1. Slow drag across monitor seams in both directions is smooth.
2. Pet visual bounds (not transparent margin) stop at left/right/top/bottom edges.
3. Taskbar behavior matches `CLAMP_TO_WORK_AREA`.
4. Repeated grab/release does not cause drift or shrinking drag range.
5. Window does not grow during drag.

If diagnostics are enabled, also verify:

1. `pet-debug.log` is written in repo root.
2. Overlay values update while dragging.
3. `size corrected` is not constantly true without real content-size drift.

## Notes For Future Refactors

- If you change pet/window dimensions, update both:
  - Clamp math in `main.js`
  - Draw anchor/bounds in `renderer.js`
- If you centralize shared constants, prefer one source exported through preload-safe config or static JSON to avoid mismatch.

## Post-v1 Workflow

This section defines the mandatory startup and handoff protocol for all work after the v1 roadmap closeout.

### Mandatory Startup Sequence
1. Read `AGENTS.md` first.
2. Read `docs/plan/00-progress-tracker.md`.
3. If `Current Deliverable` is not `none`, open that deliverable and follow its current status and gates.
4. If `Current Deliverable` is `none`, read `docs/plan/00-development-workflow.md`, then consult `docs/plan/11-15-post-v1-roadmap-rough-in.md` before creating/specifying the next deliverable.

### Post-v1 Status Schema
- `queued`
- `specifying`
- `implementing`
- `iterating`
- `blocked`
- `accepted`

Historical v1 deliverables keep their original status wording and are not retrofitted.

### Post-v1 Gate Model
- `Spec Gate`
  - Must pass before implementation starts.
- `Build Gate`
  - First slice is implemented, checks are green, and the feature is demoable.
- `Acceptance Gate`
  - Operator-visible demo and failure/recovery script both pass with evidence logged.

### Post-v1 Workflow Rules
- Use showcase-first slices rather than broad feature bundles.
- Write the demo contract before implementation:
  - `Showcase Promise (Mandatory)`
  - `Operator Demo Script (Mandatory)`
  - `Failure / Recovery Script (Mandatory)`
- Every new deliverable must include an operator-simple test card:
  - exact click path and exact visible signals
  - short pass/fail checklist with evidence capture items
- If a slice touches multiple systems, the deliverable is owned by the surface that best demonstrates the outcome.
- Do not start implementation before `Spec Gate=passed`.
- Failed operator feedback moves the slice to `iterating`, not `accepted`.
- `accepted` is the only terminal state for future post-v1 deliverables.

### Current Workflow Snapshot
- Current Deliverable: `14b-event-driven-watch-behavior`
- Workflow State: `specifying`
- Current Status: `specifying`
- Last Completed Deliverable: `14ab-active-window-avoidance`
- Next Detailed Target: `14c-touch-and-gaze-reactions` (roadmap sequence; rough only)
- Next Queued Target: `none`
- Current Gate State:
  - `Spec Gate`: `not_started` (artifacts drafted in `14b` deliverable; operator review pending)
  - `Build Gate`: `not_started`
  - `Acceptance Gate`: `not_started`
- Current Session Shipped Outcome:
  - `visible app/runtime change delivered and accepted` (`14ab` active-window avoidance closed)
- Closed `14ab` implementation outcome:
  - spec lock remains active in `docs/plan/14ab-active-window-avoidance.md`:
    - activation boundary (`Windows + desktop roam` only)
    - bottom-edge-only `WatchMode` inspect anchoring with bounded near-bottom overlap
    - hard avoid gated by manual drag-off correction only
    - focused-window resize/move recalculation + strict clipping fallback (`foreground_window_no_free_area_fallback`)
  - first implementation slice shipped:
    - new foreground-window runtime:
      - `foreground-window-runtime.js`
      - `scripts/foreground-window-probe.ps1`
    - runtime integration + policy extension:
      - `main.js` foreground poll/revision lane, inspect dwell lane, manual window avoid recording
      - `roam-policy.js` window avoid memory, strict clipping planner, bottom-edge inspect anchor selection
    - observability and shell summary updates:
      - `shell-observability.js`
      - `inventory-shell-renderer.js`
    - deterministic coverage + acceptance wiring:
      - `scripts/check-foreground-window-runtime.js`
      - expanded `scripts/check-roam-policy.js`
      - expanded `scripts/check-shell-observability.js`
      - acceptance row `D14ab-active-window-avoidance`
  - implementation iteration from operator runtime feedback:
    - desktop ambient rest now defaults to `Idle` in desktop roam (no random `WatchMode` churn outside inspect flow)
    - active-window inspect now uses cadence gates to reduce repetitive re-entry:
      - focus stability minimum
      - global cooldown
      - per-window cooldown
      - bounded trigger probability
    - bottom-edge inspect anchor selection now uses closer-biased bounded randomness (not always center-first)
    - fullscreen/lower-edge watch placement now uses bottom-edge grace allowance to avoid inspect/avoid thrash loops
    - inspect dwell duration increased to `6000ms` for less erratic watch pacing
    - manual window-avoid cooldown increased to `300000ms` and runtime wiring now uses the tuned cooldown value
    - bottom-edge anchor weighting now prefers right/left corners while still mixing center/right/left outcomes
    - media behavior arbitration tuned:
      - `MusicChill` is ambient-eligible so roam/idle and other higher-priority states can still occur while music is active
      - music playback now chooses `MusicDance` more often
      - likely video playback now routes to `WatchMode` using provider/title/browser-window heuristics
      - browser/video classification hardened so browser playback defaults to `WatchMode` unless explicit music hints are present; strong music hints (`music.youtube.com` / `YouTube Music`) still route to music states
      - media-triggered `MusicDance` now has bounded short dwell (`5200ms`) and deterministic return to `Idle` to avoid long unvaried dance lock-in
      - media-triggered `WatchMode` now routes through a bottom-edge anchor destination before watch dwell, preventing visual slide while idle/watch clips are active
      - media watch no longer falls back to in-place `WatchMode`; when a bottom-edge anchor is unavailable the activation is skipped for that cycle
      - media watch dwell is now longer (`30000ms`) so playback watch sessions stay stable instead of quickly bouncing back to roam
      - unchanged local-media playback chatter is now suppressed via stable media-signature de-duplication and probe-key jitter hardening (`Playing`/`Changing`, volatile source-app id churn, and output-device-name noise no longer retrigger repeated responses)
      - local-media stop handling now uses debounce (`8000ms`) so brief playback probe dropouts do not reset media signature / retrigger repeated media announcements
      - media watch anchor recovery now retries anchor resolution across active-display clamp area, then full display bounds, then desktop sampling fallback before skipping activation
      - media watch now holds by focused-window continuity:
        - watch dwell extends in bounded chunks (`12000ms`) while focused-window id still matches the active media watch target
        - focus-loss release guard (`1200ms`) exits watch quickly when focus shifts away
        - stable local-media stop no longer forces immediate watch exit while focused-window hold is active
      - media watch bottom-edge anchor selection now uses a corner-preferred profile (right/left strongly favored; center retained as occasional bounded variation/fallback)
      - fixed startup-playing-media duplicate speech loop:
        - removed forced `idle-resume` local-media contract routing during ambient Idle re-entry while media is already playing
        - unchanged media payloads now stay de-duplicated through Idle/Roam cycling unless explicitly manual-probed
  - operator validation status update:
    - happy-path `14ab` checks passed (bottom-edge inspect, resize/move recalculation, manual window avoid cooldown, no-free-area fallback)
    - failure/recovery evidence passed:
      - in `Roam: zone`, behavior-runtime correctly reports `Window Avoidance State: disabled` with reason `roam_mode_not_desktop`
      - in `Roam: desktop`, provider disable/restore yields expected `degraded` -> `healthy` recovery
    - roam-direction stability tuned:
      - immediate reverse-direction roam legs are suppressed for a short idle window after completing a roam leg
      - manual drag/fling resets direction memory so post-correction heading remains unconstrained
    - ambient pacing tuned:
      - autonomous desktop roam now enforces an Idle-only minimum dwell gate (`5000ms` target) before starting the next roam leg
      - ambient same-state short-circuit continues for non-Idle states, while Idle reassertion is allowed so Idle remains the most common ambient state
    - roam locomotion tuned:
      - `Run` selection now requires destination distance to meet run-threshold criteria
      - short-distance roam legs always use `Walk` to prevent abrupt sprint-stop visuals
      - run-threshold check now evaluates live leg-start distance instead of cached candidate distance
  - verification run passed:
    - `npm run check:syntax`
    - `npm run check:contracts`
    - `npm run check:acceptance` -> `28/28`
  - gate outcome:
    - `Spec Gate` passed on `2026-03-08`
    - `Build Gate` passed on `2026-03-09`
    - `Acceptance Gate` passed on `2026-03-09` (operator-accepted closure)
- Queued `14b` planning outcome:
  - created `docs/plan/14b-event-driven-watch-behavior.md` draft
  - locked queued rough contract for:
    - playback-triggered focused-window watch target
    - bottom-edge-only watch anchors with deterministic order
    - playful watch behaviors (`window_perch_watch`, `window_edge_patrol`, `window_run_bounce`)
  - gate state remains queued (`Spec/Build/Acceptance` not started)
- Closed `14a` implementation outcome:
  - implemented deterministic roam policy helper:
    - `roam-policy.js` with pacing windows (`initial`, `rest`, `retry`)
    - bounded monitor-avoidance memory keyed by display id with expiry
    - deterministic fallback (`avoidance_exhausted_fallback`) and re-entry (`avoidance_expired_reentry`) reasoning
  - wired `main.js` roam flow:
    - pacing-aware roam scheduling via policy helper
    - desktop roam destination sampling filtered by active avoided displays
    - deterministic exhausted fallback so roam never stalls when all displays are avoided
    - manual drag/fling cross-monitor corrections now record avoid entries in desktop roam mode
  - added status/diagnostics visibility:
    - new `Behavior Runtime` row/detail in `shell-observability.js` + `inventory-shell-renderer.js`
    - exposes decision/pacing/fallback/re-entry reasons, avoided displays with remaining time, and last manual correction provenance
  - deterministic coverage and acceptance wiring:
    - new `scripts/check-roam-policy.js`
    - `package.json` check lanes include roam-policy syntax/contract checks
    - acceptance row `D14a-deliberate-roam-monitor-avoidance`
  - verification run passed:
    - `npm run check:syntax`
    - `npm run check:contracts`
    - `npm run check:acceptance` -> `27/27`
  - gate outcome:
    - `Spec Gate` passed on `2026-03-08`
    - `Build Gate` passed on `2026-03-08`
    - `Acceptance Gate` passed on `2026-03-08` (operator-confirmed happy/failure/recovery checks)
- Historical Note:
  - D01-D10 are complete historical v1 records.
  - Detailed v1 session history lives in `docs/plan/archive/00-progress-tracker-v1-history.md`.
- Closed `13d` implementation outcome:
  - Spec lock finalized in `docs/plan/13d-online-reflection-and-runtime-sync.md`:
    - guarded apply only
    - bridge-route transport only (`memory_reflection_heartbeat`, `memory_reflection_digest`)
    - fixed cadence (`hourly`, `2:00 AM local`) with startup overdue catch-up
    - overlap suppression (`suppressed_in_flight`)
    - one bounded retry (`+10m` heartbeat, `+30m` digest)
    - reflection-only memory-intent gate
    - log-first persistence and startup rehydrate from logs
    - Status-only visibility and no new Settings fields
  - First implementation slice shipped:
    - new scheduler/runtime helper: `online-reflection-runtime.js`
    - `main.js` reflection scheduler tick + guarded apply lane + caps + observability action wiring
    - `openclaw-bridge.js` reflection route stubs for bridge parity
    - `shell-observability.js` + `inventory-shell-renderer.js` reflection detail/action visibility
  - Guarded memory-intent contract:
    - accepts only reflection-origin context tokens
    - strict cadence-to-intent mapping:
      - heartbeat -> `memory_reflection_request`
      - digest -> `memory_summary_request`
    - per-cycle caps:
      - max `3` accepted intents
      - max `900` accepted summary chars
    - local guard conflicts rejected with explicit reason
  - Deterministic coverage added/wired:
    - `scripts/check-online-reflection-runtime.js`
    - `package.json` check lanes include 13d runtime check
    - acceptance row `D13d-online-reflection-runtime-sync`
  - Verification run passed:
    - `npm run check:syntax`
    - `npm run check:contracts`
    - `npm run check:acceptance` -> `26/26`
  - Gate outcome:
    - `Spec Gate` passed on `2026-03-08`
    - `Build Gate` passed on `2026-03-08`
    - `Acceptance Gate` passed on `2026-03-08` (operator-accepted closure)
  - Shipped outcome: visible app/runtime change delivered and accepted; bounded reflection scheduler/runtime sync is closed.
- Active `13c` implementation outcome:
  - Created `docs/plan/13c-persona-aware-offline-dialog-and-proactive-behavior.md` from template and passed `Spec Gate`.
  - Implemented first runtime slice:
    - `offline-persona-style.js` for deterministic offline persona-style shaping (`styleProfile` normalization, fixed-order intent routing, frame/token composition, hash-stable variant selection, bounded output enforcement)
    - `proactive-policy.js` for deterministic proactive suppression ordering, cooldown tiers/backoff, repeat guard, and engagement reset
    - `main.js` integration for persona-aware offline fallback replies and persona-aware proactive openers
  - Observability + contract wiring:
    - `pet-contract-router.js` now carries bounded offline persona metadata for bridge dialog context
    - `shell-observability.js` memory detail now reports offline persona/proactive metadata (`Last Offline Persona Intent/Mode/State/Reason`, `Last Proactive Reason`, `Last Suppression Reason`, `Backoff Tier`, `Next Proactive Eligible At`, `Proactive Repeat Window`)
  - Deterministic coverage added/extended:
    - new:
      - `scripts/check-offline-persona-style.js`
      - `scripts/check-proactive-policy.js`
      - `scripts/check-persona-offline-proactive.js`
    - extended:
      - `scripts/check-contract-router.js`
      - `scripts/check-chat-shell-presence.js`
      - `scripts/check-shell-observability.js`
    - acceptance row:
      - `D13c-persona-aware-offline-proactive`
  - Verification run passed:
    - `npm run check:syntax`
    - `npm run check:contracts`
    - `npm run check:acceptance` -> `25/25`
  - Iteration slice from operator feedback:
    - offline fallback now uses deterministic repeat-aware variation keying for repeated user prompts
    - opening `Open Chat...` now clears stale announcement bubbles so chat does not auto-show the same canned line
    - opening `Open Chat...` now also clears stale pet reply bubbles on reopen (not just announcements)
    - offline fallback now supports bounded persona-fact answers from snapshot fields (including `USER.md`-derived companion fields like timezone)
    - `Status -> Memory Runtime` proactive timing now includes:
      - readable UTC context for `Next Proactive Eligible At`
      - `Next Proactive Eligible In` countdown that updates on refresh
    - deterministic coverage extended in `scripts/check-offline-persona-style.js`:
      - variation-key influence checks
      - persona-fact lookup checks
    - deterministic coverage extended in `scripts/check-shell-observability.js` for proactive countdown visibility
    - verification rerun remained green:
      - `npm run check:contracts`
      - `npm run check:acceptance` -> `25/25`
  - Iteration expansion from operator feedback + implementation request:
    - setup now captures/persists offline interest facts in managed `IDENTITY.md`:
      - fixed favorites: `petFavoriteColor`, `petFavoriteMovie`, `petFavoriteSong`, `petFavoriteBook`
      - `petHobby`
      - repeatable `extraInterestPairs[]` (`question` + `answer`) rendered via add/remove rows in Setup
      - explicit `Persona Profile` id persistence for stable offline/online continuity
    - starter archetypes now load from validated JSON profile files:
      - `config/persona-profiles/gentle_companion.json`
      - `config/persona-profiles/playful_friend.json`
      - `config/persona-profiles/bookish_helper.json`
      - `config/persona-profiles/bright_sidekick.json`
      - loader/validator + deterministic safe fallback: `persona-profiles.js`
    - `persona-snapshot.js` now synthesizes/exports bounded profile+interest fields:
      - `persona_profile_id`
      - `pet_favorite_*`
      - `pet_hobby`
      - `extra_offline_facts`
      - prioritized export ordering keeps core identity/interests ahead of lower-priority facts
    - `offline-persona-style.js` expanded deterministic coverage/behavior:
      - clearer four-profile offline wording lanes
      - broader phrasing/synonym routing (`what's up`, `how you feeling`, etc.)
      - explicit social intents (`play_invite`, `friendship`)
      - local OS clock/timezone-aware `time_context` replies
      - proactive opener mix alternates deterministically between `checkin` and `interest` prompts when interest data exists
    - notification integration research captured for follow-on implementation:
      - `docs/plan/13c-windows-notification-research-notes.md`
      - no notification-commentary runtime behavior shipped in this `13c` patch
    - deterministic coverage extended/aligned:
      - `scripts/check-offline-persona-style.js`
      - `scripts/check-persona-snapshot.js`
      - `scripts/check-setup-bootstrap.js`
      - `scripts/check-contract-router.js`
      - `scripts/check-shell-observability.js`
    - verification rerun remained green:
      - `npm run check:syntax`
      - `npm run check:contracts`
      - `npm run check:acceptance` -> `25/25`
  - Iteration patch from operator-run happy-path/failure feedback:
    - setup UX/runtime fixes:
      - fixed `+ Add Fact` appearing to do nothing by preserving empty draft rows in setup extra-fact rendering
      - setup fields now trigger debounced automatic preview refresh; manual `Preview` button is optional instead of required before save
      - `Save Setup` now auto-runs preview when stale/missing before apply, preventing blocked save flow when user forgets manual preview
      - setup preview/status copy updated to reflect auto-preview semantics
    - offline time/date intent robustness:
      - expanded `offline-persona-style.js` `time_context` phrase coverage (`today's date`, `current time`, `day of week`, `date/time` variants)
    - deterministic coverage updates:
      - `scripts/check-offline-persona-style.js` now asserts expanded date/time phrasing classification and reply path
    - verification rerun remained green:
      - `npm run check:syntax`
      - `npm run check:contracts`
      - `npm run check:acceptance` -> `25/25`
  - Iteration patch from additional operator runtime feedback:
    - setup preview UX:
      - removed explicit Setup `Preview` button from UI flow
      - preview panel now remains visible from latest generated preview while editing
      - `Save Setup` auto-generates/validates preview before apply when needed
    - setup editing reliability:
      - preserved preview state when setup form is dirty (no blank preview pane while editing)
      - prevented extra-fact input focus loss by avoiding full extra-fact list rerender during general render cycles
    - offline time/date response precision:
      - `offline-persona-style.js` now classifies `time_context` subtype and renders:
        - day questions -> weekday-only answer
        - date questions -> month/day/year answer
        - time questions -> clock + timezone answer
    - deterministic coverage updates:
      - `scripts/check-offline-persona-style.js` now asserts day/date/time subtype behavior
    - verification rerun remained green:
      - `npm run check:syntax`
      - `npm run check:contracts`
      - `npm run check:acceptance` -> `25/25`
  - Gate outcome:
    - `Spec Gate` passed on `2026-03-07`
    - `Build Gate` passed on `2026-03-07`
    - `Acceptance Gate` passed on `2026-03-08` (operator-accepted closure)
  - Shipped outcome: visible app/runtime change delivered and accepted; `13c` is now closed and workflow moved to `13d` specification.
- Closed `13b` implementation outcome:
  - Created `docs/plan/13b-persona-snapshot-synthesis-and-provenance.md` from template and passed `Spec Gate`.
  - Implemented first runtime slice:
    - `persona-snapshot.js` (`vp-persona-snapshot-v1` + bounded `vp-persona-export-v1`)
    - `main.js` bridge-context export wiring + memory snapshot persona metadata
    - `openclaw-bridge.js` persona export normalization + bounded gateway dialog context block
    - `shell-observability.js` memory-detail provenance for persona snapshot/export fields
  - Deterministic coverage added/extended:
    - `scripts/check-persona-snapshot.js`
    - acceptance row `D13b-persona-snapshot-provenance`
    - `scripts/check-dialog-openclaw-parity.js`
    - `scripts/check-shell-observability.js`
  - Verification run passed:
    - `npm run check:syntax`
    - `npm run check:contracts`
    - `npm run check:acceptance` -> `24/24`
  - Iteration slice from operator acceptance feedback:
    - added bounded Advanced Settings controls for:
      - `memory.enabled` (`Memory Runtime`)
      - `paths.localWorkspaceRoot` (`Canonical Files Root`)
    - settings env-override visibility now includes:
      - `PET_MEMORY_ENABLED`
      - `PET_LOCAL_WORKSPACE_ROOT`
    - applying relevant settings now refreshes memory runtime in-process (no restart required) for:
      - `memory.*`
      - `openclaw.enabled`
      - `paths.localWorkspaceRoot`
      - `paths.openClawWorkspaceRoot`
      - `paths.obsidianVaultRoot`
    - extended deterministic settings coverage:
      - `scripts/check-shell-settings-editor.js`
    - observability semantics alignment:
      - `Memory Runtime` row now reports `degraded` when persona snapshot is degraded (`persona_snapshot_<degraded_reason>`)
      - `scripts/check-shell-observability.js` now asserts the degraded coupling path
    - verification rerun remained green:
      - `npm run check:contracts`
      - `npm run check:acceptance` -> `24/24`
  - Gate outcome:
    - `Spec Gate` passed on `2026-03-07`
    - `Build Gate` passed on `2026-03-07`
    - `Acceptance Gate` passed on `2026-03-07` (operator-accepted closure)
  - Shipped outcome: visible app/runtime change delivered and accepted; persona snapshot synthesis/provenance and bounded online export context are now closed with deterministic degraded/recovery evidence.
- Closed `13a` implementation outcome:
  - Created `docs/plan/13a-offline-identity-and-recent-recall.md` from template.
  - Locked showcase promise, operator demo script, failure/recovery script, quick operator test card, and acceptance evidence checklist.
  - Implemented first slice:
    - offline recall runtime helper (`offline-recall.js`)
    - deterministic fallback recall intents for `name`, `birthday`, and bounded recent highlights
    - bounded recall evidence metadata in memory snapshot + memory observability detail
    - deterministic checks:
      - `scripts/check-offline-recall.js`
      - acceptance row `D13a-offline-identity-recall`
  - Iteration slice from operator evidence:
    - added deterministic nickname recall intent (`identity_nickname`)
    - improved canonical identity parsing for richer markdown nickname extraction
    - added bounded offline question no-match fallback copy (no state-only awkward response)
    - bridge disabled-mode enforcement tightened:
      - startup capability respects `openclaw.enabled=false`
      - disabled guard prevents healthy/degraded resurfacing while service is off
      - non-loopback bridge warnings suppressed when OpenClaw is disabled
    - settings env-override hygiene additions:
      - explicit env variable names in settings snapshot
      - `Environment Overrides` + per-field `Env Variable`
      - `Copy Clear Env Cmds` helper for PowerShell and Bash/WSL
  - Verification run passed:
    - `npm run check:syntax`
    - `npm run check:contracts`
    - `npm run check:acceptance` -> `23/23`
  - Operator acceptance evidence captured:
    - offline name/birthday/recent recall happy path passed
    - `Status` -> `Memory Runtime` detail showed `Last Recall Type/Reason/Tags/At`
    - degraded and recovery behavior passed for:
      - `identity_unavailable`
      - `memory_unavailable`
  - Gate outcome:
    - `Spec Gate` passed on `2026-03-06`
    - `Build Gate` passed on `2026-03-06`
    - `Acceptance Gate` passed on `2026-03-07` (operator-accepted closure)
  - Shipped outcome: visible app/runtime change delivered and accepted; `13a` offline identity/recent-recall continuity is now closed with deterministic degraded/recovery evidence.
- Closed `12e` spec outcome:
  - Created `docs/plan/12e-guided-openclaw-connectivity-and-pairing.md` from template.
  - Locked showcase promise, operator demo script, failure/recovery script, pairing-safe settings boundary, and deterministic check targets.
  - `12e` pairing methods are now explicitly dual-path:
    - `QR approval`
    - `copy-code fallback`
  - First implementation slice is now shipped:
    - pairing runtime module + challenge state machine
    - bridge detail pairing actions + deterministic pairing probe checks
    - bounded pairing settings-editor keys
    - deterministic check `D12e-guided-openclaw-pairing`
  - QR UX iteration is now shipped:
    - `Show QR` now renders a scannable in-app image (generated from pairing payload)
    - local QR utility + contract coverage added:
      - `openclaw-pairing-qr.js`
      - `scripts/check-openclaw-pairing-qr.js`
  - Operator testing format has been simplified for future slices:
    - post-v1 workflow now requires `Quick Operator Test Card` and `Acceptance Evidence Checklist`
    - deliverable template now includes concrete preflight/happy/failure steps and pass/fail checkboxes
  - Verification rerun after implementation request remained green:
    - `npm run check:syntax`
    - `npm run check:contracts`
    - `npm run check:acceptance` -> `22/22`
  - Operator acceptance evidence captured:
    - degraded/disabled run:
      - `Openclaw disabled`
      - bridge row `DISABLED`
      - `Pairing State: Not started`
      - `Last Probe: Disabled`
    - recovered/healthy run:
      - `Request Success`
      - bridge row `HEALTHY`
      - `Pairing State: Paired`
      - `Last Probe: Ready`
      - pass checks:
        - `Bridge auth`
        - `Command auth`
        - `Plugin lane status`
    - operator also confirmed in-app QR visibility and copyable pairing payload/copy-code fallback observation.
  - Gate outcome:
    - `Spec Gate` passed on `2026-03-06`
    - `Build Gate` passed on `2026-03-06`
    - `Acceptance Gate` passed on `2026-03-06` (operator-accepted closure)
  - Shipped outcome: visible app/runtime change delivered and accepted; `12e` guided pairing/connectivity flow is now closed with deterministic degraded/recovery evidence.
- Last completed `12d` outcome:
  - OpenClaw plugin package now follows native structure (`openclaw.plugin.json`, extension entry module, plugin-shipped skill).
  - Versioned lane contract is live for:
    - `virtual_pet.status.read`
    - `virtual_pet.command.request`
    - `virtual_pet.memory.sync_intent`
  - Runtime bridge proposed-actions now process `virtual_pet_lane_call` through guarded app authority.
  - Deterministic and live checks are in place:
    - `scripts/check-openclaw-plugin-skill-lane.js`
    - `scripts/check-openclaw-plugin-skill-lane-live.js`
    - acceptance row `D12d-openclaw-plugin-skill-lane`
  - Gate outcome:
    - `Spec Gate` passed on `2026-03-05`
    - `Build Gate` passed on `2026-03-05`
    - `Acceptance Gate` passed on `2026-03-06` (operator-accepted closure)
  - Shipped outcome: visible app/runtime change delivered and accepted; OpenClaw plugin+skill lane contract is now versioned, discoverable, and operator-validated with deterministic failure/recovery behavior.
- Last completed `12a` outcome:
  - Dialog bubble now reveals pet reply text one word at a time.
  - While revealing words, the app plays a short beep per word:
    - primary file: `assets/audio/dialog-word-beep.wav`
    - fallback: synthesized short beep if the file is missing/unavailable
  - While waiting for a reply, the bubble now shows animated `...` thinking feedback.
  - Generic bridge dialog requests now include bounded recent-turn continuity context:
    - `recentDialogSummary`
    - `recentDialogTurns`
  - OpenClaw bridge transport now supports real gateway WebSocket parity (`openclaw.transport=ws`).
  - Direct Node WebSocket gateway calls are attempted first; when blocked by gateway origin/device-identity policy, bridge now relays through `openclaw gateway call` (WSL CLI) so dialog remains `source=online` instead of deterministic offline fallback.
  - If host runtime lacks native `WebSocket` support (`wsRuntimeUnavailable`), bridge now surfaces startup reason `wsCliRelayConfigured` and uses the same CLI relay path, preventing forced offline generic fallback in Electron main.
  - Local runtime config for this workspace now defaults to:
    - `openclaw.transport=ws`
    - `openclaw.baseUrl=ws://127.0.0.1:18789`
    - `openclaw.timeoutMs=30000`
  - Acceptance smoke now includes `D12a-dialog-openclaw-parity`.
  - `Build Gate` passed on `2026-03-05` with checks green:
    - `npm run check:syntax`
    - `npm run check:contracts`
    - `npm run check:acceptance` -> `18/18`
  - `Acceptance Gate` passed on `2026-03-05` (operator-accepted closure).
  - Shipped outcome: visible app/runtime change delivered and accepted; dialog parity is now real OpenClaw `ws` path with deterministic timeout/offline fallback and beep/thinking feedback in the existing dialog surface.
- Last completed `12b` outcome:
  - tray/menu `Open Chat...` now opens the dialog directly.
  - renderer reports dialog open/close presence to main; roaming locomotion now holds while chat is open and resumes on close.
  - proactive conversation checks now run in a bounded lane with deterministic suppression/cooldown reasons:
    - `suppressed_dialog_open`
    - `suppressed_input_active`
    - `suppressed_state_ineligible`
    - `suppressed_cooldown`
  - deterministic coverage added:
    - `scripts/check-chat-shell-presence.js`
    - acceptance row `D12b-chat-shell-presence`
  - gate outcome:
    - `Spec Gate` passed on `2026-03-05`
    - `Build Gate` passed on `2026-03-05` (`npm run check:syntax`, `npm run check:contracts`, `npm run check:acceptance` -> `19/19`)
    - `Acceptance Gate` passed on `2026-03-05` (operator-accepted closure)
  - follow-up note:
    - proactive cadence is currently policy-compliant but still feels frequent to operator; deeper timing/context robustness should be handled in `13c-persona-aware-offline-dialog-and-proactive-behavior`.
- Last completed `12c` outcome:
  - Runtime lane now verifies signed envelope (`vp-hmac-v1`) with canonical signing input.
  - Nonce replay, expiry/lifetime/skew checks, and reject taxonomy are enforced in runtime.
  - First-slice allowlist is active for safe visible actions:
    - `dialog.injectAnnouncement`
    - `shell.openStatus`
  - Bridge proposed-action handling now processes signed `pet_command_request` requests and returns deterministic accepted/rejected outcomes.
  - Observability bridge detail now includes command-auth readiness metadata:
    - secret configured yes/no
    - key id
    - secret source label
    - nonce cache size
  - deterministic coverage added:
    - `scripts/check-openclaw-pet-command-lane.js`
    - acceptance row `D12c-guarded-pet-command-lane`
  - gate outcome:
    - `Spec Gate` passed on `2026-03-05`
    - `Build Gate` passed on `2026-03-05` with checks green:
      - `npm run check:syntax`
      - `npm run check:contracts`
      - `npm run check:acceptance` -> `20/20`
    - `Acceptance Gate` passed on `2026-03-05` (operator-accepted closure)
  - Shipped outcome: visible app/runtime change delivered and accepted; signed bounded OpenClaw command requests now execute via guarded allowlist with deterministic reject reasons and status readiness visibility.
- Last completed `11d` outcome:
  - Shared-shell `Advanced Settings` now lives on a dedicated `Settings` tab (separate from `Setup`).
  - Tray now includes `Advanced Settings...` routing into the shared shell `Settings` tab.
  - New bounded settings IPC is live:
    - `pet:getShellSettingsSnapshot`
    - `pet:applyShellSettingsPatch`
  - Character scale control now uses normalized slider semantics in GUI (`0..1`, with `0.5=100%`, `0=50%`, `1=200%`) with quarter-labeled tick marks (`0/25/50/75/100`) while still allowing in-between values.
  - Runtime scale now applies together to character visuals, hitbox envelope, and quick-prop windows.
  - Renderer diagnostics overlay now uses live computed sprite/rig visible bounds so hitbox boxes stay aligned after runtime scaling changes.
  - `11d` deterministic checks are green, including `D11d-settings-editor`; `Build Gate` passed on `2026-03-04`.
  - Gate outcome:
    - `Spec Gate` passed on `2026-03-04`
    - `Build Gate` passed on `2026-03-04` (`npm run check:syntax`, `npm run check:contracts`, `npm run check:acceptance` -> `17/17`)
    - `Acceptance Gate` passed on `2026-03-05` (operator-accepted closure)
  - Shipped outcome: visible app/runtime change delivered and accepted; `11d` closed with dedicated settings routing, bounded settings apply/provenance visibility, normalized unified character scaling, and corrected diagnostics hitbox overlay alignment after scale changes.
- Last completed `11a` outcome:
  - Tray `Inventory...` and `Status...` open the same shared shell popup on different tabs.
  - `Inventory` preserves the D07c inventory UI; `Status` owns the `11a` observability rows.
  - Dev fallback `F10` routes to the shared shell popup on the `Status` tab.
  - The slice is closed as accepted after operator-confirmed shared-shell routing and degraded/recovery verification.
  - Shipped outcome (previous accepted slice): visible app/runtime change accepted via shared shell tabs, `Status...` tray routing, `F10` fallback, and a refreshable `11a` observability surface.
- Last completed `11b` outcome:
  - Tray `Setup...` and dev fallback `F11` open the same shared shell popup on the `Setup` tab.
  - `Setup` preview/apply writes managed Markdown only to the pet-local workspace.
  - The configured OpenClaw workspace remains observed/read-only from the pet app's perspective.
  - `STYLE.md` now participates in canonical file health, and the accepted `11b` smoke coverage is green.
  - The slice is closed as accepted after operator-confirmed shared-shell routing, local-only bootstrap apply, and post-apply `Status` verification.
- Last completed `11c` outcome:
  - `Status` remains the owner surface in the shared shell window; do not add a second diagnostics popup.
  - Every existing `11a` status row must open a detail view that explains state, reason, provenance, and repairability.
  - `Canonical Files` must drill down to local/OpenClaw workspace detail and per-file detail for `SOUL.md`, `STYLE.md`, `IDENTITY.md`, `USER.md`, and `MEMORY.md`.
  - Guided repair actions stay bounded to:
    - `Refresh Status`
    - `Open Setup`
    - `Copy Path`
    - `Copy Details`
  - Local canonical-file repair must hand off to the accepted `11b` `Setup` preview/apply flow; do not add direct write-from-`Status` behavior.
  - OpenClaw workspace details remain observed/read-only; do not create, write, or "repair" that workspace from the pet app.
  - Settings/config mutation UI, bridge restart controls, and full persona-field provenance remain out of scope for `11c`.
  - Latest shared-shell UX polish:
    - setup labels are now child-friendlier in the GUI (`Your Name`, `Your Timezone`, etc.)
    - `Signature Emoji` now provides a safe chooser list
    - a bottom hover-hint status bar now shows inline help/tooltips
  - First implementation slice shipped:
    - status cards + canonical file selectors now drive a details panel in `Status`
    - details expose provenance, ownership, repairability, and bounded repair actions
    - new IPC handlers exist for detail reads and detail actions
    - deterministic coverage includes `scripts/check-shell-repair-actions.js`
  - Iteration updates from operator feedback:
    - details copy uses simpler language and avoids raw `unknown` wording where possible
    - Setup Profile/Advanced defaults recover from existing local managed files when present
    - setup bootstrap checks now assert recovered defaults
    - Setup UI now separates user and pet questions (`User Profile` / `Pet Profile`)
    - user and pet pronouns map from simple gender choices
    - pet avatar now uses a browse picker instead of free-text path input
  - Gate outcome:
    - `Spec Gate` passed on `2026-03-04`
    - `Build Gate` passed on `2026-03-04` (`npm run check:syntax`, `npm run check:contracts`, `npm run check:acceptance` -> `16/16`)
    - `Acceptance Gate` passed on `2026-03-04` (operator-accepted closure)
  - Shipped outcome: visible app/runtime change delivered and accepted; `Status` has clearer repair/provenance details with bounded repair actions, and Setup now has clearer user/pet grouping, pronoun mapping, avatar browse picker, and default recovery from local managed data.

### Post-v1 Roadmap Snapshot
- Rough-in doc: `docs/plan/11-15-post-v1-roadmap-rough-in.md`
- Locked family order:
  - `11` Observability / Setup / Provenance
  - `12` Conversation / Bridge
  - `13` Memory / Persona Continuity
  - `14` Embodiment / Autonomy
  - `15` Extension Showcase
- Planning rule:
  - `11` now has accepted baselines through `11a` and `11b`.
  - `11c-repair-actions-and-provenance-visibility` is accepted and closed.
  - `11d-settings-editor-and-service-controls` is accepted and closed.
  - `12a-real-openclaw-dialog-parity` is accepted and closed (`Spec/Build/Acceptance Gates passed`).
  - `12b-chat-shell-and-conversation-presence` is accepted and closed (`Spec/Build/Acceptance Gates passed`).
  - `12c-guarded-openclaw-pet-command-lane` is accepted and closed (`Spec/Build/Acceptance Gates passed`).
  - `12d-openclaw-plugin-and-skill-virtual-pet-lane` is accepted and closed (`Spec/Build/Acceptance Gates passed`; Acceptance on `2026-03-06`).
  - `12e-guided-openclaw-connectivity-and-pairing` is accepted and closed (`Spec/Build/Acceptance Gates passed`; Acceptance on `2026-03-06`).
  - `13a-offline-identity-and-recent-recall` is accepted and closed (`Spec/Build/Acceptance Gates passed`; Acceptance on `2026-03-07`).
  - `13b-persona-snapshot-synthesis-and-provenance` is accepted and closed (`Spec/Build/Acceptance Gates passed`; Acceptance on `2026-03-07`).
  - `13c-persona-aware-offline-dialog-and-proactive-behavior` is accepted and closed (`Spec/Build/Acceptance Gates passed`; Acceptance on `2026-03-08`).
  - `13d-online-reflection-and-runtime-sync` is accepted and closed (`Spec/Build/Acceptance Gates passed`; Acceptance on `2026-03-08`).
  - `14a-deliberate-roam-policy-and-monitor-avoidance` is accepted and closed (`Spec/Build/Acceptance Gates` passed on `2026-03-08`).
- `14ab-active-window-avoidance` is accepted and closed (`Spec Gate` passed on `2026-03-08`; `Build Gate` passed on `2026-03-09`; `Acceptance Gate` passed on `2026-03-09`), with locked first-slice scope:
    - active foreground window only
    - bounded `window-edge inspect` behavior with bottom-edge-only WatchMode anchors
    - rectangular avoid mask + margin
    - focused-window resize/move recalculation
    - manual drag-off recorded prolonged window avoid cooldown (hard avoid only after this signal)
    - deterministic fallback when no free roam area
    - explicit observability/degraded reasons
  - `14b-event-driven-watch-behavior` has a queued planning draft (`docs/plan/14b-event-driven-watch-behavior.md`) for media-aware playful window watch behaviors.
  - Families `13` through `15` now use the cohesive `12c` through `15c` sequence in rough-in.
  - Family `14` decisions are locked for downstream slices:
    - `Utility scoring -> FSM arbitration -> per-state micro BT`
    - deterministic stat authority from `events + time`
    - AI influence via intent suggestions only
    - all family-14 new states require bespoke directional sprite-sheet coverage

### Session-End Sync Rule
- At the end of every working session, update:
  - the active deliverable file if one exists
  - `docs/plan/00-progress-tracker.md`
  - `AGENTS.md`
- If no deliverable is active, update `docs/plan/00-progress-tracker.md` and `AGENTS.md` whenever workflow state or next-step guidance changes.
- Include a short shipped-outcome note:
  - visible app/runtime change delivered
  - or explicit `no visible app change` with reason
