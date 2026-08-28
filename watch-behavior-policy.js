"use strict";

// Deterministic policy for the 14b event-driven watch behavior.
//
// Responsibilities (pure functions; no state writes, DOM, IPC, or timers):
//   - Watch target identity: local media telemetry + foreground-window candidate.
//   - Lane sequencing: which playful watch lane plays next, for how many animation
//     loops (cadence engine — 14b slice 3).
//   - Lane visual bindings: which clip/direction the sprite shows per lane.
//   - Bounded lane movement geometry (anchor-relative, near-anchor only).
//   - Reason taxonomy for watch/lane suppression and fallback reasons.
//
// The main process stays the sole movement/state authority; this module only
// decides *which bounded lane* to play. All lane motion is clamped inside
// main.js against the same clamp areas roam uses.
//
// Cadence design (14b slice 3, operator feedback): ambient states should fade
// into the background. A lane dwell is now N COMPLETES LOOPS of its clip
// (integer loop counts, deterministic from the random unit) instead of a raw
// millisecond window — so every lane change lands on a natural animation
// boundary and nothing hops in and out mid-motion.

// 14b slice 4 (operator field-test feedback): the watch session is CALM
// and background-y. The pet settles into a SIT and stays there; over the
// session age, the probability of standing up rises (curiosity), and
// standing brings the option to take a short walk. Transitions are
// explicit placeholder states (GetUp / SitDown) between the poses.
// The old energetic "run bounce" lane is retired.
const WATCH_LANE_SIT_PERCH = "window_sit_perch";
const WATCH_LANE_STAND_PERCH = "window_stand_perch";
const WATCH_LANE_WALK_NUDGES = "window_walk_nudges";

const WATCH_LANE_GET_UP = "window_get_up_transition";
const WATCH_LANE_SIT_DOWN = "window_sit_down_transition";

// Bored sub-modes (14b). Purely decorative micro-BT on top of an active media
// watch: the pet stops being "engaged" and performs small disinterested beats
// (fidget / glance / rewatch / pace / sleep).
const BORED_LANE_FIDGET = "bored_fidget";
const BORED_LANE_GLANCE = "bored_glance";
const BORED_LANE_REWATCH = "bored_rewatch";
const BORED_LANE_PACE = "bored_pace";
const BORED_LANE_SLEEP = "bored_sleep";

// Clip timing table — MUST stay in sync with
// assets/characters/girl/manifest.json (frameCount/fps per state). Slice-3
// placeholder states mirror their source clip's timing (see manifest).
const CLIP_LOOP_PROFILE = Object.freeze({
  IdleReady: Object.freeze({ frames: 9, fps: 8 }),
  Walk: Object.freeze({ frames: 9, fps: 10 }),
  Run: Object.freeze({ frames: 5, fps: 14 }),
  Roll: Object.freeze({ frames: 10, fps: 14 }),
  Jump: Object.freeze({ frames: 11, fps: 12 }),
  RunningJump: Object.freeze({ frames: 8, fps: 12 }),
  Grabbed: Object.freeze({ frames: 5, fps: 7 }),
  // 14b slice-3 placeholders (manifest timing mirrors the source clip):
  Pace: Object.freeze({ frames: 9, fps: 10 }),
  Sleep: Object.freeze({ frames: 10, fps: 14 }),
  Fidget: Object.freeze({ frames: 9, fps: 10 }),
  Sit: Object.freeze({ frames: 9, fps: 8 }),
  SitAlt: Object.freeze({ frames: 9, fps: 8 }),
  Stand: Object.freeze({ frames: 9, fps: 8 }),
  GetUp: Object.freeze({ frames: 9, fps: 10 }),
  SitDown: Object.freeze({ frames: 9, fps: 10 }),
});
// One-off transition beats between watch poses (not a loop-cadence dwell).
const WATCH_TRANSITION_DWELL_MS = 1080; // one full 9f / 10fps transition loop

function loopDurationMs(clipId) {
  const profile = CLIP_LOOP_PROFILE[clipId];
  if (!profile || profile.frames <= 0 || profile.fps <= 0) return 1000;
  return Math.round((profile.frames / profile.fps) * 1000);
}

// Loop-window cadence per lane. Dwell = integerLoopCount x clip loop ms.
// Ranges keep ambient beats on the order of a few seconds — noticeable when
// you look, unobtrusive most of the time.
const WATCH_LANE_CADENCE = Object.freeze({
  [WATCH_LANE_SIT_PERCH]: Object.freeze({ loopsMin: 6, loopsMax: 12 }),
  [WATCH_LANE_STAND_PERCH]: Object.freeze({ loopsMin: 4, loopsMax: 10 }),
  [WATCH_LANE_WALK_NUDGES]: Object.freeze({ loopsMin: 2, loopsMax: 5 }),
  // One-shot posture transitions: exactly one transition loop.
  [WATCH_LANE_GET_UP]: Object.freeze({ loopsMin: 1, loopsMax: 1 }),
  [WATCH_LANE_SIT_DOWN]: Object.freeze({ loopsMin: 1, loopsMax: 1 }),
});

// Age model for the standing-up chance (slice 4, operator idea): a low
// baseline that RISES the longer the pet has been watching.
const WATCH_STAND_BASE_WEIGHT = 0.12;
const WATCH_STAND_RAMP_WEIGHT = 0.38; // increment: 0.12 base + 0.38 ramp = 0.50 ceiling
const WATCH_STAND_RAMP_MS = 480000;
// The walk nudge stays a minor garnish, never the dominant behavior.
const WATCH_WALK_WEIGHT = 0.18;

const BORED_LANE_CADENCE = Object.freeze({
  [BORED_LANE_FIDGET]: Object.freeze({ loopsMin: 2, loopsMax: 4 }),
  [BORED_LANE_GLANCE]: Object.freeze({ loopsMin: 2, loopsMax: 5 }),
  [BORED_LANE_REWATCH]: Object.freeze({ loopsMin: 1, loopsMax: 3 }),
  [BORED_LANE_PACE]: Object.freeze({ loopsMin: 2, loopsMax: 5 }),
  [BORED_LANE_SLEEP]: Object.freeze({ loopsMin: 4, loopsMax: 10 }),
});

const DEFAULT_BORED_GLANCE_MAX_DELTA_PX = 80;
const DEFAULT_BORED_GLANCE_MIN_DELTA_PX = 26;
const DEFAULT_PATROL_MAX_DELTA_PX = 120;
const DEFAULT_RUN_BOUNCE_MAX_DELTA_PX = 200;
const DEFAULT_PATROL_MIN_ANCHOR_WIDTH_PX = 300;
const DEFAULT_RUN_BOUNCE_MIN_ANCHOR_WIDTH_PX = 420;

const WATCH_DECISION_REASONS = Object.freeze({
  none: "none",
  watchBehaviorIdle: "watch_behavior_idle",
  watchBehaviorPerch: "watch_behavior_perch",
  watchBehaviorSitPerch: "watch_behavior_sit_perch",
  watchBehaviorStandPerch: "watch_behavior_stand_perch",
  watchBehaviorWalkNudges: "watch_behavior_walk_nudges",
  watchBehaviorGetUpTransition: "watch_behavior_get_up_transition",
  watchBehaviorSitDownTransition: "watch_behavior_sit_down_transition",
  watchSuppressedNotPlaying: "watch_suppressed_not_playing",
  watchSuppressedNoForeground: "watch_suppressed_no_foreground",
  watchSuppressedSensorDegraded: "watch_suppressed_media_sensor_degraded",
  watchLaneFallbackSit: "watch_lane_fallback_sit",
  boredFidget: "bored_fidget",
  boredGlance: "bored_glance",
  boredRewatch: "bored_rewatch",
  boredPace: "bored_pace",
  boredSleep: "bored_sleep",
  watchFocusOwnSurface: "watch_focus_own_surface",
  watchBoredomElapsed: "watch_boredom_elapsed",
});

// Fixed clip vocabulary (assets/characters/girl/manifest.json). Lanes only
// remap WatchMode/Bored visual overrides; they never write states directly.
// Slice-4 calm redesign: the watch session is settled and background-y —
// a SIT is the resting posture, standing is a curiosity ramp, walking is a
// rare short nudge, and the GetUp/SitDown transition beats bridge poses so
// nothing snaps mid-motion. The old energetic run-bounce lane is retired.
const LANE_VISUAL_BINDINGS = Object.freeze({
  [WATCH_LANE_SIT_PERCH]: Object.freeze({
    clip: "Sit",
    direction: "Up",
    movement: "hold",
    posture: "sit",
  }),
  [WATCH_LANE_STAND_PERCH]: Object.freeze({
    clip: "Stand",
    direction: "Up",
    movement: "hold",
    posture: "stand",
  }),
  [WATCH_LANE_WALK_NUDGES]: Object.freeze({
    clip: "Walk",
    direction: "Up",
    movement: "patrol",
    posture: "stand",
  }),
  [WATCH_LANE_GET_UP]: Object.freeze({
    clip: "GetUp",
    direction: "Up",
    movement: "hold",
    posture: "stand",
  }),
  [WATCH_LANE_SIT_DOWN]: Object.freeze({
    clip: "SitDown",
    direction: "Up",
    movement: "hold",
    posture: "sit",
  }),
});

const LANE_ORDER = Object.freeze([
  WATCH_LANE_SIT_PERCH,
  WATCH_LANE_STAND_PERCH,
  WATCH_LANE_WALK_NUDGES,
  WATCH_LANE_GET_UP,
  WATCH_LANE_SIT_DOWN,
]);

// Bored sub-mode visuals (slice 3): the five beats map to dedicated
// placeholder clips so each is visually distinct (hue-shifted placeholder
// art until bespoke sheets land). `sleepZ` reuses the catalog overlay
// pipeline for the tired-sleep beat.
const BORED_LANE_ORDER = Object.freeze([
  BORED_LANE_FIDGET,
  BORED_LANE_GLANCE,
  BORED_LANE_REWATCH,
  BORED_LANE_PACE,
  BORED_LANE_SLEEP,
]);

const BORED_LANE_VISUAL_BINDINGS = Object.freeze({
  [BORED_LANE_FIDGET]: Object.freeze({
    clip: "Fidget",
    direction: "Up",
    movement: "hold",
    overlay: null,
  }),
  [BORED_LANE_GLANCE]: Object.freeze({
    clip: "Walk",
    direction: "Up",
    movement: "glance",
    overlay: null,
  }),
  [BORED_LANE_REWATCH]: Object.freeze({
    clip: "Stand",
    direction: "Up",
    movement: "hold",
    overlay: null,
  }),
  [BORED_LANE_PACE]: Object.freeze({
    clip: "Pace",
    direction: "Up",
    movement: "glance",
    overlay: null,
  }),
  [BORED_LANE_SLEEP]: Object.freeze({
    clip: "Sleep",
    direction: "Down",
    movement: "hold",
    overlay: "sleepZ",
  }),
});

function toSafeNumber(value, fallback = 0) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

function normalizeUnit(value, fallback = 0.5) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return Math.max(0, Math.min(1, fallback));
  return Math.max(0, Math.min(1, numeric));
}

function clipLabel(value, maxLength = 80) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed.slice(0, maxLength) : "";
}

function buildWatchBehaviorPolicyState() {
  return {
    activeWindowKey: null,
    laneIndex: -1,
    laneActivatedAtMs: 0,
    laneDurationMs: 0,
  };
}

// Deterministic watch target: active only while media is playing AND a
// foreground window candidate exists. Suppressed cases carry an explicit
// reason so observability can distinguish pause / no-focus / sensor-degraded.
function resolveWatchTarget({
  mediaSnapshot = null,
  foregroundCandidate = null,
} = {}) {
  const media = mediaSnapshot && typeof mediaSnapshot === "object" ? mediaSnapshot : {};
  const candidate =
    foregroundCandidate && typeof foregroundCandidate === "object" ? foregroundCandidate : null;

  const sensorOk = Boolean(media.ok);
  const playing = sensorOk && Boolean(media.isPlaying);
  const windowPresent = Boolean(candidate) && Boolean(candidate.bounds);
  const windowKey = windowPresent && typeof candidate.windowId === "string"
    ? candidate.windowId.trim().toLowerCase()
    : null;
  const bounds = windowPresent
    ? {
        x: Math.round(toSafeNumber(candidate.bounds.x)),
        y: Math.round(toSafeNumber(candidate.bounds.y)),
        width: Math.round(toSafeNumber(candidate.bounds.width)),
        height: Math.round(toSafeNumber(candidate.bounds.height)),
      }
    : null;
  const sourceAppLabel =
    clipLabel(media.sourceAppLabel) || clipLabel(candidate.appLabel) || "media window";
  const provider = clipLabel(media.provider, 40);

  let suppressionReason = WATCH_DECISION_REASONS.none;
  if (sensorOk === false) {
    suppressionReason = WATCH_DECISION_REASONS.watchSuppressedSensorDegraded;
  } else if (!playing) {
    suppressionReason = WATCH_DECISION_REASONS.watchSuppressedNotPlaying;
  } else if (!windowPresent || !windowKey) {
    suppressionReason = WATCH_DECISION_REASONS.watchSuppressedNoForeground;
  }

  return {
    active: playing && windowPresent && Boolean(windowKey),
    windowKey: windowKey ? windowKey : null,
    windowId: windowKey ? windowKey : "unknown",
    bounds,
    provider,
    sourceAppLabel,
    suppressionReason,
  };
}

// A stable playback stop owns any active media-watch anchor. Foreground focus,
// an intervening degraded probe, or an interrupted FSM state may hide the last
// Playing edge, but none may leave a confirmed-stopped watch session anchored.
function resolveStableMediaStopAction({
  mediaStopStable = false,
  pendingStopFromPlaying = false,
  activeMediaState = "none",
  hasMediaWatchAnchor = false,
  focusHeld = false,
} = {}) {
  const stable = Boolean(mediaStopStable);
  const pending = Boolean(pendingStopFromPlaying);
  const mediaState = activeMediaState === "watch" || activeMediaState === "music"
    ? activeMediaState
    : "none";
  const shouldFinishWatchSession = stable && Boolean(hasMediaWatchAnchor);
  return {
    shouldFinishWatchSession,
    shouldExitMediaState: stable && pending && mediaState !== "none" && !shouldFinishWatchSession,
    shouldResetContinuity: stable,
    focusHeld: Boolean(focusHeld),
    reason: stable ? "local_media_stopped" : "media_stop_pending",
  };
}

// Slice-4 state machine, per posture. No per-anchor geometry gates: the
// calm watch session stays in place (walk nudges are the only motion, and
// they use the same bounded patrol geometry as before).
function isLaneEligible(laneId) {
  return LANE_ORDER.includes(laneId);
}

// Deterministic loop-count draw: integer counts in [min, max] with a flat
// distribution over the unit; same inputs always yield the same count.
function selectLoops(loopsMin, loopsMax, unit) {
  const min = Math.max(1, Math.round(toSafeNumber(loopsMin, 1)));
  const max = Math.max(min, Math.round(toSafeNumber(loopsMax, min)));
  const span = max - min + 1;
  const offset = Math.floor(normalizeUnit(unit) * span) % span;
  return min + offset;
}

// The sitting watch settles by default; curiosity makes standing rise with
// session age (operator idea: "always a chance to stand up; starts really
// low and climbs"). Deterministic for a given (posture, age, randomUnit).
function standChanceForAge(sessionAgeMs = 0) {
  const age = Math.max(0, toSafeNumber(sessionAgeMs));
  const ramp = Math.min(1, age / WATCH_STAND_RAMP_MS);
  return Math.min(1, WATCH_STAND_BASE_WEIGHT + WATCH_STAND_RAMP_WEIGHT * ramp);
}

// Deterministic posture lane selection (slice 4). The pet alternates
// SIT-perch <-> [GetUp -> STAND-perch (-> walk nudge)] <-> SitDown:
//   - posture is the authority (sit/stand), NOT the previous lane id —
//     transitions are derived from posture changes so poses never snap
//   - while sitting: a curiosity draw (standChanceForAge x unit) decides
//     whether to GetUp this beat
//   - while standing: a walk-nudge draw, else stay standing; long standing
//     drifts the pet back down to the sit
//   - dwell = integer loop counts of the lane's clip (cadence engine);
//     transitions run exactly one loop
function pickNextWatchLane(lastLaneId, {
  posture = "sit",
  sessionAgeMs = 0,
  consecutiveStandBeats = 0,
  randomUnit = 0.5,
  randomUnitDuration = null,
} = {}) {
  const unit = normalizeUnit(randomUnit);
  const durationUnit =
    randomUnitDuration === null || randomUnitDuration === undefined
      ? (unit + 0.37) % 1
      : normalizeUnit(randomUnitDuration);
  const safePosture = posture === "stand" ? "stand" : "sit";

  let laneId;
  if (safePosture === "sit") {
    laneId = unit < standChanceForAge(sessionAgeMs) ? WATCH_LANE_GET_UP : WATCH_LANE_SIT_PERCH;
  } else {
    // `consecutiveStandBeats` counts the standing beats already played:
    // 1 = the beat right after GetUp (must persist, no snap-sit-down);
    // 2+ = standing long enough that sitting back down is allowed again.
    const standAgain =
      consecutiveStandBeats <= 1 || unit < 0.45;
    const walkRoll = (durationUnit + 0.29) % 1;
    if (standAgain && walkRoll < WATCH_WALK_WEIGHT) {
      laneId = WATCH_LANE_WALK_NUDGES;
    } else if (standAgain) {
      laneId = WATCH_LANE_STAND_PERCH;
    } else {
      laneId = WATCH_LANE_SIT_DOWN;
    }
  }

  const cadence = WATCH_LANE_CADENCE[laneId];
  const clip = LANE_VISUAL_BINDINGS[laneId].clip;
  const loops = selectLoops(cadence.loopsMin, cadence.loopsMax, durationUnit);
  return {
    laneId,
    laneIndex: LANE_ORDER.indexOf(laneId),
    durationMs: loops * loopDurationMs(clip),
    loops,
    postureAfter: LANE_VISUAL_BINDINGS[laneId].posture,
    standChance: standChanceForAge(sessionAgeMs),
    fallbackReason: WATCH_DECISION_REASONS.none,
  };
}

// Bounded patrol nudge: step the pet a bounded distance from its anchor
// toward one side, deterministically. The pet stays tight around the
// bottom-edge anchor so roam/clamp invariants are never stressed.
function resolveWatchPatrolMove({
  petX,
  maxDeltaPx = DEFAULT_PATROL_MAX_DELTA_PX,
  randomUnit = 0.5,
} = {}) {
  const fromX = Math.round(toSafeNumber(petX));
  const stepBase = Math.max(24, Math.round(toSafeNumber(maxDeltaPx, DEFAULT_PATROL_MAX_DELTA_PX)));
  const unit = normalizeUnit(randomUnit);
  const step = Math.round(stepBase * (0.5 + 0.5 * unit));
  const directionSign = unit < 0.5 ? -1 : 1;
  const targetX = fromX + directionSign * step;
  return {
    fromX,
    targetX,
    direction: targetX < fromX - 1 ? "Left" : targetX > fromX + 1 ? "Right" : "Down",
  };
}

function resolveWatchLaneVisual({ laneId, direction = "Up" } = {}) {
  const binding = Object.prototype.hasOwnProperty.call(LANE_VISUAL_BINDINGS, laneId)
    ? LANE_VISUAL_BINDINGS[laneId]
    : LANE_VISUAL_BINDINGS[WATCH_LANE_SIT_PERCH];
  const safeDirection =
    typeof direction === "string" && direction.trim().length > 0
      ? direction.trim()
      : binding.direction;
  return {
    clip: binding.clip,
    direction: safeDirection,
    movement: binding.movement,
    posture: binding.posture || "sit",
    laneId: LANE_ORDER.includes(laneId) ? laneId : WATCH_LANE_SIT_PERCH,
  };
}

function laneRemainingMs(laneActivatedAtMs, laneDurationMs, nowMs) {
  const start = Math.round(toSafeNumber(laneActivatedAtMs));
  const duration = Math.round(toSafeNumber(laneDurationMs));
  if (start <= 0 || duration <= 0) return 0;
  return Math.max(0, start + duration - Math.round(toSafeNumber(nowMs)));
}

function buildWatchBehaviorSnapshot({
  active = false,
  laneId = null,
  laneActivatedAtMs = 0,
  laneDurationMs = 0,
  windowId = null,
  sourceAppLabel = "",
  reason = WATCH_DECISION_REASONS.watchBehaviorIdle,
  nowMs = 0,
} = {}) {
  return {
    active: Boolean(active),
    laneId: LANE_ORDER.includes(laneId) ? laneId : null,
    reason:
      typeof reason === "string" && reason.length > 0
        ? reason
        : WATCH_DECISION_REASONS.watchBehaviorIdle,
    windowId: typeof windowId === "string" && windowId.trim().length > 0 ? windowId.trim() : null,
    sourceAppLabel: clipLabel(sourceAppLabel),
    laneActivatedAtMs: Math.max(0, Math.round(toSafeNumber(laneActivatedAtMs))),
    laneDurationMs: Math.max(0, Math.round(toSafeNumber(laneDurationMs))),
    laneRemainingMs: laneRemainingMs(laneActivatedAtMs, laneDurationMs, nowMs),
  };
}

function laneReasonFor(laneId) {
  switch (laneId) {
    case WATCH_LANE_SIT_PERCH:
      return WATCH_DECISION_REASONS.watchBehaviorSitPerch;
    case WATCH_LANE_STAND_PERCH:
      return WATCH_DECISION_REASONS.watchBehaviorStandPerch;
    case WATCH_LANE_WALK_NUDGES:
      return WATCH_DECISION_REASONS.watchBehaviorWalkNudges;
    case WATCH_LANE_GET_UP:
      return WATCH_DECISION_REASONS.watchBehaviorGetUpTransition;
    case WATCH_LANE_SIT_DOWN:
      return WATCH_DECISION_REASONS.watchBehaviorSitDownTransition;
    default:
      return WATCH_DECISION_REASONS.watchBehaviorSitPerch;
  }
}

// ---------------------------------------------------------------------------
// 14b iteration: Bored sub-mode policy (deterministic micro-BT, cadence
// engine from slice 3 — dwell is loop counts, not raw windows).
// ---------------------------------------------------------------------------

function pickBoredLane(lastLaneId, {
  randomUnit = 0.5,
  randomUnitDuration = null,
} = {}) {
  const unit = normalizeUnit(randomUnit);
  const durationUnit =
    randomUnitDuration === null || randomUnitDuration === undefined
      ? (unit + 0.61) % 1
      : normalizeUnit(randomUnitDuration);

  const lastIndexInOrder = BORED_LANE_ORDER.indexOf(lastLaneId);
  const startIndex = lastIndexInOrder < 0 ? 0 : (lastIndexInOrder + 1) % BORED_LANE_ORDER.length;
  const selectedLaneId =
    BORED_LANE_ORDER[(startIndex + Math.floor(unit * BORED_LANE_ORDER.length)) % BORED_LANE_ORDER.length];

  const cadence = BORED_LANE_CADENCE[selectedLaneId];
  const loops = selectLoops(cadence.loopsMin, cadence.loopsMax, durationUnit);
  return {
    laneId: selectedLaneId,
    durationMs: loops * loopDurationMs(BORED_LANE_VISUAL_BINDINGS[selectedLaneId].clip),
    loops,
  };
}

function resolveBoredGlanceMove({ petX, randomUnit = 0.5, maxDeltaPx = null, minDeltaPx = null } = {}) {
  const fromX = Math.round(toSafeNumber(petX));
  const unit = normalizeUnit(randomUnit);
  const maxStep = Math.max(24, Math.round(toSafeNumber(maxDeltaPx, DEFAULT_BORED_GLANCE_MAX_DELTA_PX)));
  const minStep = Math.max(
    12,
    Math.min(maxStep - 8, Math.round(toSafeNumber(minDeltaPx, DEFAULT_BORED_GLANCE_MIN_DELTA_PX)))
  );
  const step = Math.max(minStep, Math.round(minStep + unit * Math.max(0, maxStep - minStep)));
  const directionSign = unit < 0.5 ? 1 : -1;
  const targetX = fromX + directionSign * step;
  return {
    fromX,
    targetX,
    direction: targetX < fromX - 1 ? "Left" : targetX > fromX + 1 ? "Right" : "Down",
  };
}

function resolveBoredLaneVisual({ laneId, direction = "Up", rewatchBeat = 0 } = {}) {
  const binding = Object.prototype.hasOwnProperty.call(BORED_LANE_VISUAL_BINDINGS, laneId)
    ? BORED_LANE_VISUAL_BINDINGS[laneId]
    : BORED_LANE_VISUAL_BINDINGS[BORED_LANE_FIDGET];
  const safeDirection =
    typeof direction === "string" && direction.trim().length > 0
      ? direction.trim()
      : binding.direction;
  // Rewatch alternates between Sit and Stand on successive beats (deterministic
  // parity flip) so the "looking back at the video" beat reads as two
  // different poses over a long bored session.
  const clip =
    laneId === BORED_LANE_REWATCH
      ? Math.round(rewatchBeat) % 2 === 0
        ? "Sit"
        : "Stand"
      : binding.clip;
  return {
    clip,
    direction: safeDirection,
    movement: binding.movement,
    overlay: binding.overlay ? String(binding.overlay) : null,
    laneId: BORED_LANE_ORDER.includes(laneId) ? laneId : BORED_LANE_FIDGET,
  };
}

module.exports = {
  WATCH_LANE_SIT_PERCH,
  WATCH_LANE_STAND_PERCH,
  WATCH_LANE_WALK_NUDGES,
  WATCH_LANE_GET_UP,
  WATCH_LANE_SIT_DOWN,
  LANE_ORDER,
  LANE_VISUAL_BINDINGS,
  WATCH_DECISION_REASONS,
  DEFAULT_PATROL_MAX_DELTA_PX,
  DEFAULT_PATROL_MIN_ANCHOR_WIDTH_PX,
  CLIP_LOOP_PROFILE,
  WATCH_LANE_CADENCE,
  BORED_LANE_CADENCE,
  loopDurationMs,
  selectLoops,
  buildWatchBehaviorPolicyState,
  resolveWatchTarget,
  resolveStableMediaStopAction,
  isLaneEligible,
  pickNextWatchLane,
  resolveWatchPatrolMove,
  standChanceForAge,
  WATCH_STAND_BASE_WEIGHT,
  WATCH_STAND_RAMP_WEIGHT,
  WATCH_STAND_RAMP_MS,
  WATCH_WALK_WEIGHT,
  resolveWatchLaneVisual,
  laneRemainingMs,
  buildWatchBehaviorSnapshot,
  laneReasonFor,
  BORED_LANE_FIDGET,
  BORED_LANE_GLANCE,
  BORED_LANE_REWATCH,
  BORED_LANE_PACE,
  BORED_LANE_SLEEP,
  BORED_LANE_ORDER,
  BORED_LANE_VISUAL_BINDINGS,
  DEFAULT_BORED_GLANCE_MAX_DELTA_PX,
  pickBoredLane,
  resolveBoredGlanceMove,
  resolveBoredLaneVisual,
};
