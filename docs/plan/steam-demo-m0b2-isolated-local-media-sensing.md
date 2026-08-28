# Steam Demo M0B2: Isolated Local Media Sensing

**Deliverable ID:** `steam-demo-m0b2-isolated-local-media-sensing`
**Status:** `accepted`
**Owner:** `Mic + Primea`
**Last Updated:** `2026-08-27`
**Depends On:** `steam-demo-m0a-isolated-development-profile`, parked `14b-event-driven-watch-behavior`
**Blocks:** M0C Offline Brain admission

## Objective

Restore the read-only Windows local-media sensing lane during the default isolated `npm start` path so Spotify, YouTube, and other GSMTC-visible playback can reach the existing watch behavior, while all external providers, credentials, live personal-memory roots, and writes outside the isolated profile remain disabled.

## In Scope

- Allow the existing `localMedia` startup lane in isolated mode.
- Stop the isolated settings overlay from forcing `sensors.media.enabled = false`; the ordinary media setting remains authoritative and defaults enabled.
- Preserve isolated credential stripping, profile-owned paths, provider shutdown, locked live-data settings, and fail-closed writes.
- Add deterministic regression coverage for the allowed local sensor and prohibited provider/live-data lanes.
- Run one focused source-freeze review of the isolation boundary, then one Mic playback entry/stop/resume trial.

## Out of Scope

- Reopening or retuning parked 14b posture, cadence, Bored, movement, or animation behavior.
- Enabling Spotify API enrichment, FreshRSS, OpenClaw, pairing, bootstrap, or any external provider in isolated mode.
- New media-content introspection, browser extensions, site APIs, metadata persistence outside the isolated profile, or normal-mode behavior changes.
- Committing, pushing, packaging, or starting M0C.

## Environment / Prerequisites

- Windows 11 with GSMTC-visible playback.
- Default `npm start` isolated launcher.
- M0A isolation boundary accepted; all mutable roots remain under the generated profile.
- Existing `windows-media-sensor.js`, watch behavior, and foreground-window paths remain unchanged.

## Gear Admission (Mandatory)

- Player-visible outcome or risk retired: active local playback can again enter media-watch behavior through `npm start` without reopening any live/provider lane.
- Where Mic will see/play/inspect it: focused YouTube or Spotify playback and tray `Status -> Behavior Runtime`.
- Consequence tier and named prohibited result: Tier A boundary adjustment; prohibited result is enabling any external provider/credential lane or permitting any write outside the isolated profile.
- Delivery gear: Gear 2 Focused.
- Maximum independent agent dispatches: 1 initial fresh source-freeze reviewer plus one focused re-review only for the admitted correction.
- Mic checkpoint: one isolated playback entry, pause/exit, and resume/re-entry trial.
- Stop condition: targeted and full checks green, focused reviewer accepts the named isolation boundary, and a runnable Mic test card is ready; Acceptance remains pending Mic.

## Owner Value Contract - Run 1 (Mandatory)

- Run ID: `R1`
- Player capability or risk retired: default isolated mode can observe local Windows media and route it into existing watch behavior while providers and live data stay sealed.
- Exact launch path: `npm start`
- Exact player actions: start/focus YouTube or Spotify, inspect Behavior Runtime, pause playback, resume and refocus, then tray Quit.
- Expected visible result: watch target populates and the pet leaves Roam for existing watch behavior; pause exits cleanly; resume re-enters; no provider prompt or live-memory path appears.
- Automated non-human proof: RED/GREEN isolated startup-policy and settings checks; `npm run check`; `npm run check:acceptance`; unchanged canonical acceptance hashes; focused review.
- Allowed edit surface: initial build files `runtime-profile-policy.js`, `settings-runtime.js`, `scripts/check-runtime-profile-policy.js`, and `scripts/check-settings-runtime.js`; owner-correction files `main.js`, `watch-behavior-policy.js`, and `scripts/check-watch-behavior-policy.js`; canonical media-design/status documents.
- Selected gear and dispatch budget: Gear 2 Focused; `1` independent review dispatch maximum.
- Stop condition: source freeze accepted by the focused reviewer and owner trial card returned to Mic; no 14b tuning or M0C work.

## Showcase Promise (Mandatory)

With the pet launched by ordinary `npm start`, focused GSMTC-visible playback populates a watch target and reaches the already-built watch behavior while OpenClaw, Spotify API enrichment, FreshRSS, credentials, and live personal-memory roots remain unavailable.

## Operator Demo Script (Mandatory)

1. Run `npm start` and open tray `Status -> Behavior Runtime`.
2. Start and focus YouTube or Spotify playback.
3. Confirm a watch target appears and the pet leaves ordinary Roam for existing watch behavior.
4. Pause playback and confirm watch exits without freezing.
5. Resume/refocus playback and confirm the watch target and behavior return.
6. Open Status runtime/path rows and confirm Profile Mode remains `isolated`, external integrations remain disabled, and mutable roots remain under one generated profile.
7. Quit from the tray.

## Failure / Recovery Script (Mandatory)

1. Pause or stop playback, or use an app that does not expose GSMTC.
2. Confirm the pet continues ordinary Roam without a provider prompt, crash, or frozen state.
3. Resume detectable playback and refocus its window.
4. Confirm the local watch target recovers without enabling any external integration.

## Quick Operator Test Card (Mandatory)

### Preflight (2 min max)

1. Run: `npm start`
2. Open: tray `Status -> Behavior Runtime`
3. Confirm start signal: Profile Mode is `isolated`; Watch Behavior is idle/none before playback; external integrations are disabled.

### Happy Path (3 min max)

1. Action: start and focus YouTube or Spotify playback.
   - Expect: a watch target appears and the pet leaves ordinary Roam for the existing watch behavior.
2. Action: keep playback focused for one behavior decision cycle.
   - Expect: watch remains active rather than making only a six-second generic foreground inspect visit.
3. Action: inspect Status runtime/path rows.
   - Expect: isolated profile authority remains active; no external provider becomes enabled.

### Failure + Recovery (2 min max)

1. Break it: pause or stop playback.
   - Expect degraded signal: watch target clears and the pet returns to normal Roam without freezing.
2. Recover it: resume playback and refocus the media window.
   - Expect recovered signal: watch target and existing watch behavior return.

### Pass / Fail Checklist

- [ ] Playback populates a watch target in isolated mode.
- [ ] Watch persists beyond a generic foreground-inspect visit.
- [ ] Pause exits cleanly to Roam.
- [ ] Resume/refocus restores watch.
- [ ] Profile remains isolated and external providers remain disabled.

## Acceptance Evidence Checklist (Mandatory)

- [ ] Status text or screenshot with active watch target.
- [ ] Pause/resume recovery observation.
- [ ] Isolated profile and disabled-provider Status rows.
- [ ] RED/GREEN targeted test output.
- [ ] Full check and acceptance output with unchanged canonical hashes.
- [ ] Focused reviewer verdict.

## Development Run Log / Value Receipts (Mandatory)

### Run 1

| Item | Result |
|---|---|
| Player capability now real | Default isolated startup now permits the existing local GSMTC media lane and no longer forces the sensor disabled |
| Risk retired | Focused review found 0 P0/P1/P2: OpenClaw, pairing, Spotify API, FreshRSS, bootstrap, credentials, live roots, and out-of-profile writes remain sealed |
| Working artifact | `runtime-profile-policy.js`, `settings-runtime.js`, and their two isolated-boundary checks |
| Exact Mic trial | `npm start` -> focused playback -> Status -> pause -> resume/refocus -> Quit |
| Expected visible result | Isolated local-media watch entry and recovery with providers/live data still sealed |
| Automated proof | Owner-exception RED failed `stable media stop policy should exist`; GREEN covers lost Playing edge + interrupted state, nominal watch stop, music exit, continuity reset, and transient jitter; full `npm run check` passes; acceptance `30/30`; canonical hashes unchanged |
| Mic observation | `GO M0B2` - YouTube pause and play are working |
| Spend | Gear 2 Focused; `2` total reviews already exhausted; correction `1 / 1` plus Mic's exact direct owner exception; no further reviewer dispatched |
| Remaining gap | None inside M0B2; VLC/Plex classification and persistent Listening remain owner-gated draft media-design work |
| Cut/defer | No 14b tuning, provider integration, normal-mode change, M0C, commit, or push |
| Recommendation | `GO accepted` - close M0B2 and keep broader media design separate |

## Owner Exception (`2026-08-27`)

- Mic authorized: `one exact P1 exception - direct fix, full tests, no further reviewer`.
- Exact invariant: once the existing debounce produces a stable stopped/paused signal, any active media-watch anchor/session must finish with `local_media_stopped` even if a degraded/error probe erased the immediately adjacent Playing edge or another state interrupted WatchMode/Bored.
- Exact allowed implementation: `main.js`, `watch-behavior-policy.js`, `scripts/check-watch-behavior-policy.js`, and status/receipt documents.
- Required RED: stable + active media-watch anchor + `pendingStopFromPlaying=false` + interrupted/non-watch current state still orders watch-session finish and continuity reset.
- Required GREEN: lost-edge watch cleanup, nominal watch cleanup, music exit, same-media continuity reset, transient-jitter preservation, targeted/full/acceptance checks.
- No additional independent review or correction is authorized. Failure returns immediately to Mic.

## Public Interfaces / Touchpoints

- `runtime-profile-policy.js` startup-lane policy.
- `settings-runtime.js` isolated profile overlay.
- `scripts/check-runtime-profile-policy.js` and `scripts/check-settings-runtime.js`.
- Existing `windows-media-sensor.js`, `main.js` poller, Behavior Runtime Status rows, and watch policy are consumed but not edited.

## Acceptance Bar

- Isolated startup policy permits only the local-media lane among media/provider integrations.
- Isolated settings keep the local sensor enabled by the ordinary settings contract while external integrations remain disabled.
- Credential stripping, profile-owned roots, locked sensitive settings, fail-closed writes, and ephemeral acceptance remain green.
- Full checks and acceptance pass without changing canonical evidence.
- Focused reviewer finds no isolation-boundary regression.
- Mic observes playback entry, pause exit, and resume recovery through `npm start`.

## Implementation Slice (Mandatory)

- `buildStartupLanePolicy` now permits the local read-only media lane in both normal and isolated modes while every external/provider/bootstrap lane retains its isolated shutdown.
- The isolated settings overlay no longer forces `sensors.media.enabled = false` or misattributes the setting to profile authority; ordinary settings remain authoritative and default enabled.
- Targeted policy and settings regressions witnessed RED before the two minimal production changes, then GREEN.
- Full syntax/contracts/layout/assets and acceptance `30/30` are green; canonical acceptance evidence is unchanged. Source is frozen for the one focused review.
- Owner-exception correction: stable stop now finishes any active media-watch anchor/session independent of focus, `pendingStopFromPlaying`, or current WatchMode/Bored state. Active music-state exit still requires its relevant pending/state evidence. All stable stops reset continuity for same-media resume; transient jitter remains untouched.

## Visible App Outcome

- Initial M0B2 outcome remains real: default isolated startup runs the local media sensor and YouTube can enter Watching without restoring providers/live authority.
- Owner-exception correction is built and ready for retest: after the existing debounce, pause should end the active watch anchor/session even while the video window remains focused, and resume should create a fresh watch session without focus gymnastics.

## Acceptance Notes

- Mic explicitly selected `Re-scope first - admit a new bounded isolated-media fix` after M0B was parked.
- This deliverable does not reopen 14b's terminal process state; it repairs the launch boundary that made the existing feature unreachable.
- Sanitized live probe after the change returned `ok=true`, `isPlaying=false`, `playbackStatus=Paused`, `source=GSMTC`, `error=null`; no media title or artist was recorded in evidence.
- Fresh focused reviewer returned `ACCEPT` with 0 P0/P1/P2 and modified no repository file. Primea verified HEAD, target diff, worktree, and `git diff --check` after the review.
- Post-review `npm start` GUI smoke launched profile `run-mtc1ibcj-51a8a097b1e73f8bb9e9056c`: renderer and sensors became healthy; OpenClaw, Spotify integration, and FreshRSS integration remained disabled; memory/log writes stayed under that one isolated profile. The app is running for Mic's trial.
- Owner trial result:
  - YouTube playback entered media watch and Status reported the perched watch behavior.
  - After pause, Status changed Watch Behavior to `none`, but the pet remained visually anchored in the prior watch pose. Resume produced no re-entry; focus loss finally ended the session and restored Roam.
  - VLC produced no recognized playback signal in the observed run.
  - Plex movie playback routed to a music/speaker state rather than Watching.
  - Spotify correctly surfaced track context and the speaker route, but MusicDance lasted only a moment and then Roam resumed.
- Runtime trail confirms the current authorities: 44 `media_playing` state activations, 0 `local_media_stopped` activations, and the watch session ended only with `media_watch_focus_released`. MusicDance expired to Idle after its explicit 5200ms dwell; MusicChill was immediately eligible for ambient Roam replacement.
- Focused correction re-review returned `STOP_FOR_MIC` with one P1: an intervening degraded/error probe can erase the immediately adjacent Playing edge, leaving `mediaStopStable=true` and an active watch anchor while the attempted policy refuses cleanup. The correction test covered only the favorable preserved-edge case.
- Mic's exact exception closes that P1 directly: anchor presence plus stable stop owns watch cleanup, so neither the lost edge nor an interrupted current state can veto it. Full proof is green; no third reviewer was used.
- Final owner retest passed. The isolated trail recorded 3 watch-session starts, 2 `session_end local_media_stopped` events, matching Idle transitions, and fresh session starts after resume. The final focus-release end is consistent with the owner leaving/closing the test. App exited cleanly.

## Correction Scope (`1 / 1`)

- Correct only stable playback stop/resume continuity:
  - an 8-second stable stop releases a media-watch anchor even while its window remains focused;
  - the watch session and lane state reset with reason `local_media_stopped`;
  - media continuity/signature resets so resuming the same media can re-enter watch without requiring focus loss.
- Preserve transient-stop debounce, own-surface focus neutrality while playback continues, movement authority, isolated-profile protections, and all provider shutdowns.
- VLC/Plex detection/classification, persistent music Listening behavior, new animation libraries, speaker/boombox semantics, and headphones-as-wearable are explicitly outside this correction. They are captured in the canonical draft [`Media Companionship Design`](./00-media-companionship-design.md) for owner discussion.

## Iteration Log

- `2026-08-27`: Mic returned `GO M0B2`: YouTube pause/play works. Preserved isolated trail confirms two stable-stop session exits with reason `local_media_stopped`, Idle recovery, and fresh watch-session starts after resume. Acceptance Gate passed; M0B2 terminal accepted.
- `2026-08-27`: Owner-exception source freeze passed. Exact RED witnessed; GREEN covers lost-edge/interrupted-state cleanup plus nominal/music/transient paths. Full checks and acceptance `30/30` passed; canonical hashes unchanged; no reviewer dispatched. Build Gate passed; one narrow owner retest pending.
- `2026-08-27`: Mic authorized one exact P1 exception: direct lost-playing-edge fix, full tests, no further reviewer. Scope is active watch-anchor cleanup after stable stop even when pending/current-state evidence was lost; broader media design remains forbidden.
- `2026-08-27`: Focused correction re-review returned `STOP_FOR_MIC` with one P1: stable anchored cleanup still required `pendingStopFromPlaying=true`, which one degraded probe can erase. Correction `1 / 1` and both review slots are exhausted. Incomplete correction code removed; targeted syntax/watch/state checks and `git diff --check` pass; last accepted sensor-restoration source preserved.
- `2026-08-27`: Correction source frozen. RED failed because stable-stop policy did not exist; GREEN policy test covers focused watch release, music exit, continuity reset, and transient jitter. `main.js` now finishes the watch anchor/session on stable stop and clears signature state for same-media resume. Full checks and acceptance `30/30` pass; canonical hashes unchanged; focused re-review next.
- `2026-08-27`: Canonical draft `00-media-companionship-design.md` added and linked into the Steam-demo roadmap/tracker/status. It standardizes Activity/Session/State/Phase/Beat/Posture/Clip/Prop/Wearable terminology and records owner ideas without authorizing the six proposed future slices.
- `2026-08-27`: Owner returned `MISMATCH`. YouTube entry passed; pause/resume failed until focus loss. Runtime/source root cause: `holdMediaWatchOnFocusedWindow` vetoes both stable-stop state exit and continuity reset, while the dwell loop itself checks focus rather than playback. Correction `1 / 1` admitted only for stable stop/resume. VLC/Plex/music behavior moved to canonical design work, not this fix.
- `2026-08-27`: Post-review real GUI smoke passed startup: isolated root created, renderer/sensors healthy, external integrations disabled, all observed writes profile-contained. App left running for Mic's playback trial.
- `2026-08-27`: Focused Gear-2 review returned `ACCEPT`, 0 P0/P1/P2, no repository edits. Review independently reran targeted/full/acceptance checks and confirmed ordinary `sensors.media.enabled=false` remains authoritative. Primea verified the source freeze unchanged. Build Gate passed; owner trial pending.
- `2026-08-27`: Strict two-step TDD source freeze completed. Startup-policy RED proved `localMedia` was false; settings RED proved the overlay forced the sensor off. Minimal GREEN changes permit the local lane and remove only that overlay suppression. Full checks and acceptance `30/30` pass; canonical hashes unchanged; focused review dispatch `1 / 1` running.
- `2026-08-27`: New bounded Gear-2 scope admitted from Mic's explicit re-scope ruling. Root cause already confirmed at the isolated startup/settings boundary; no product edit made before RED tests.

## Gate Status

- `Spec Gate`: `passed` (`2026-08-27`; explicit owner re-scope, exact surface and prohibited result locked)
- `Build Gate`: `passed_by_owner_exception` (`2026-08-27`; full proof green, no reviewer)
- `Acceptance Gate`: `accepted` (`2026-08-27`; `GO M0B2`, trail corroborated)
- `Overall`: `accepted`

## Change Log

- `2026-08-27`: Mic gave `GO M0B2`; owner-visible pause/resume and matching runtime lifecycle passed. Deliverable accepted.
- `2026-08-27`: Exact owner-exception fix passed RED/GREEN/full verification; Build Gate passed by owner exception; retest pending.
- `2026-08-27`: Owner authorized one direct exact-P1 exception with full tests and no further reviewer.
- `2026-08-27`: Correction re-review returned `STOP_FOR_MIC` for one lost-playing-edge P1. Budget exhausted; provisional correction removed; owner decision required.
- `2026-08-27`: Focused correction re-review dispatched against the exact three-file stop/resume delta; no further review/correction budget remains.
- `2026-08-27`: Stable stop/resume correction source frozen with RED/GREEN + full verification; focused re-review pending.
- `2026-08-27`: Owner mismatch admitted one bounded correction for stable stop/resume. Broader media detection, Listening, animation, and prop ideas separated into canonical design scope.
- `2026-08-27`: Focused review accepted the frozen boundary with no findings; Build Gate passed and the exact owner trial is ready.
- `2026-08-27`: Minimal RED/GREEN build source frozen; full verification green; one focused Gear-2 review dispatched.
- `2026-08-27`: File created for the bounded isolated local-media restoration requested after M0B parking.
