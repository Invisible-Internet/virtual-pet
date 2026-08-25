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

const WATCH_LANE_WINDOW_PERCH = "window_perch_watch";
const WATCH_LANE_WINDOW_EDGE_PATROL = "window_edge_patrol";
const WATCH_LANE_WINDOW_RUN_BOUNCE = "window_run_bounce";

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
  Stand: Object.freeze({ frames: 9, fps: 8 }),
});

function loopDurationMs(clipId) {
  const profile = CLIP_LOOP_PROFILE[clipId];
  if (!profile || profile.frames <= 0 || profile.fps <= 0) return 1000;
  return Math.round((profile.frames / profile.fps) * 1000);
}

// Loop-window cadence per lane. Dwell = integerLoopCount x clip loop ms.
// Ranges keep ambient beats on the order of a few seconds — noticeable when
// you look, unobtrusive most of the time.
const WATCH_LANE_CADENCE = Object.freeze({
  [WATCH_LANE_WINDOW_PERCH]: Object.freeze({ loopsMin: 1, loopsMax: 3 }),
  [WATCH_LANE_WINDOW_EDGE_PATROL]: Object.freeze({ loopsMin: 2, loopsMax: 5 }),
  [WATCH_LANE_WINDOW_RUN_BOUNCE]: Object.freeze({ loopsMin: 3, loopsMax: 8 }),
});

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
  watchBehaviorEdgePatrol: "watch_behavior_edge_patrol",
  watchBehaviorRunBounce: "watch_behavior_run_bounce",
  watchSuppressedNotPlaying: "watch_suppressed_not_playing",
  watchSuppressedNoForeground: "watch_suppressed_no_foreground",
  watchSuppressedSensorDegraded: "watch_suppressed_media_sensor_degraded",
  watchLaneFallbackPerch: "watch_lane_fallback_perch",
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
const LANE_VISUAL_BINDINGS = Object.freeze({
  [WATCH_LANE_WINDOW_PERCH]: Object.freeze({
    clip: "Stand",
    direction: "Up",
    movement: "hold",
  }),
  [WATCH_LANE_WINDOW_EDGE_PATROL]: Object.freeze({
    clip: "Walk",
    direction: "Up",
    movement: "patrol",
  }),
  [WATCH_LANE_WINDOW_RUN_BOUNCE]: Object.freeze({
    clip: "Run",
    direction: "Up",
    movement: "run_bounce",
  }),
});

const LANE_ORDER = Object.freeze([
  WATCH_LANE_WINDOW_PERCH,
  WATCH_LANE_WINDOW_EDGE_PATROL,
  WATCH_LANE_WINDOW_RUN_BOUNCE,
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

function clampWatchBehaviorOptions(options = {}) {
  const normalized = options && typeof options === "object" ? options : {};
  return {
    patrolMaxDeltaPx: Math.max(24, Math.round(toSafeNumber(normalized.patrolMaxDeltaPx, DEFAULT_PATROL_MAX_DELTA_PX))),
    runBounceMaxDeltaPx: Math.max(48, Math.round(toSafeNumber(normalized.runBounceMaxDeltaPx, DEFAULT_RUN_BOUNCE_MAX_DELTA_PX))),
    patrolMinAnchorWidthPx: Math.max(
      120,
      Math.round(toSafeNumber(normalized.patrolMinAnchorWidthPx, DEFAULT_PATROL_MIN_ANCHOR_WIDTH_PX))
    ),
    runBounceMinAnchorWidthPx: Math.max(
      200,
      Math.round(toSafeNumber(normalized.runBounceMinAnchorWidthPx, DEFAULT_RUN_BOUNCE_MIN_ANCHOR_WIDTH_PX))
    ),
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

function isLaneEligible(laneId, { anchorWidthPx = 0 } = {}) {
  const options = clampWatchBehaviorOptions({});
  const width = Math.max(0, Math.round(toSafeNumber(anchorWidthPx)));
  if (laneId === WATCH_LANE_WINDOW_PERCH) return true;
  if (laneId === WATCH_LANE_WINDOW_EDGE_PATROL) return width >= options.patrolMinAnchorWidthPx;
  if (laneId === WATCH_LANE_WINDOW_RUN_BOUNCE) return width >= options.runBounceMinAnchorWidthPx;
  return false;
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

// Deterministic next-lane selection:
//   - eligible lanes cycle forward; the previous lane is only skipped when
//     at least two lanes are eligible (a narrow anchor may legitimately
//     hold the same perch lane with an explicit fallback reason)
//   - lanes that are too narrow for the anchor geometry are skipped
//   - when nothing else is eligible, perch holds with an explicit reason
//   - dwell = integer loop counts of the lane's clip (cadence engine)
function pickNextWatchLane(lastLaneId, {
  anchorWidthPx = 0,
  randomUnit = 0.5,
  randomUnitDuration = null,
} = {}) {
  const options = clampWatchBehaviorOptions({});
  const unit = normalizeUnit(randomUnit);
  const durationUnit =
    randomUnitDuration === null || randomUnitDuration === undefined
      ? (unit + 0.37) % 1 // decorrelate from the lane-choice unit, deterministically
      : normalizeUnit(randomUnitDuration);

  const eligible = LANE_ORDER.filter((laneId) => isLaneEligible(laneId, { anchorWidthPx }));
  if (eligible.length === 0) {
    // Defensive: perch is always eligible.
    const cadence = WATCH_LANE_CADENCE[WATCH_LANE_WINDOW_PERCH];
    const clip = LANE_VISUAL_BINDINGS[WATCH_LANE_WINDOW_PERCH].clip;
    const loops = selectLoops(cadence.loopsMin, cadence.loopsMax, durationUnit);
    return {
      laneId: WATCH_LANE_WINDOW_PERCH,
      laneIndex: LANE_ORDER.indexOf(WATCH_LANE_WINDOW_PERCH),
      durationMs: loops * loopDurationMs(clip),
      loops,
      fallbackReason: WATCH_DECISION_REASONS.watchLaneFallbackPerch,
    };
  }

  const lastIndexInEligible = eligible.indexOf(lastLaneId);
  const startIndex =
    lastIndexInEligible < 0 || eligible.length === 1 ? 0 : (lastIndexInEligible + 1) % eligible.length;
  const selectedLaneId = eligible[(startIndex + Math.floor(unit * eligible.length)) % eligible.length];

  let fallbackReason = WATCH_DECISION_REASONS.none;
  if (eligible.length === 1 && selectedLaneId === WATCH_LANE_WINDOW_PERCH) {
    // Perch was forced because no movement lane fit the anchor geometry.
    fallbackReason = WATCH_DECISION_REASONS.watchLaneFallbackPerch;
  }

  const cadence = WATCH_LANE_CADENCE[selectedLaneId];
  const clip = LANE_VISUAL_BINDINGS[selectedLaneId].clip;
  const loops = selectLoops(cadence.loopsMin, cadence.loopsMax, durationUnit);
  return {
    laneId: selectedLaneId,
    laneIndex: LANE_ORDER.indexOf(selectedLaneId),
    durationMs: loops * loopDurationMs(clip),
    loops,
    fallbackReason,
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

// Bounded run+bounce dash: a short run from the pet toward the window
// center side (bounded), capped so the leg stays near the anchor.
function resolveWatchRunBounceMove({
  petX,
  windowCenterX = null,
  maxDeltaPx = DEFAULT_RUN_BOUNCE_MAX_DELTA_PX,
  randomUnit = 0.5,
} = {}) {
  const fromX = Math.round(toSafeNumber(petX));
  const stepBase = Math.max(48, Math.round(toSafeNumber(maxDeltaPx, DEFAULT_RUN_BOUNCE_MAX_DELTA_PX)));
  const unit = normalizeUnit(randomUnit);
  const step = Math.round(stepBase * (0.6 + 0.4 * unit));
  let directionSign;
  if (windowCenterX !== null && Number.isFinite(Number(windowCenterX))) {
    directionSign = Number(windowCenterX) >= fromX ? 1 : -1;
  } else {
    directionSign = unit < 0.5 ? -1 : 1;
  }
  const targetX = fromX + directionSign * step;
  return {
    fromX,
    targetX,
    direction: targetX < fromX - 1 ? "Left" : targetX > fromX + 1 ? "Right" : "Down",
    distance: Math.abs(targetX - fromX),
  };
}

function resolveWatchLaneVisual({ laneId, direction = "Up" } = {}) {
  const binding = Object.prototype.hasOwnProperty.call(LANE_VISUAL_BINDINGS, laneId)
    ? LANE_VISUAL_BINDINGS[laneId]
    : LANE_VISUAL_BINDINGS[WATCH_LANE_WINDOW_PERCH];
  const safeDirection =
    typeof direction === "string" && direction.trim().length > 0
      ? direction.trim()
      : binding.direction;
  return {
    clip: binding.clip,
    direction: safeDirection,
    movement: binding.movement,
    laneId: LANE_ORDER.includes(laneId) ? laneId : WATCH_LANE_WINDOW_PERCH,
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
  if (laneId === WATCH_LANE_WINDOW_EDGE_PATROL) return WATCH_DECISION_REASONS.watchBehaviorEdgePatrol;
  if (laneId === WATCH_LANE_WINDOW_RUN_BOUNCE) return WATCH_DECISION_REASONS.watchBehaviorRunBounce;
  return WATCH_DECISION_REASONS.watchBehaviorPerch;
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
  WATCH_LANE_WINDOW_PERCH,
  WATCH_LANE_WINDOW_EDGE_PATROL,
  WATCH_LANE_WINDOW_RUN_BOUNCE,
  LANE_ORDER,
  LANE_VISUAL_BINDINGS,
  WATCH_DECISION_REASONS,
  DEFAULT_PATROL_MAX_DELTA_PX,
  DEFAULT_RUN_BOUNCE_MAX_DELTA_PX,
  DEFAULT_PATROL_MIN_ANCHOR_WIDTH_PX,
  DEFAULT_RUN_BOUNCE_MIN_ANCHOR_WIDTH_PX,
  CLIP_LOOP_PROFILE,
  WATCH_LANE_CADENCE,
  BORED_LANE_CADENCE,
  loopDurationMs,
  selectLoops,
  buildWatchBehaviorPolicyState,
  clampWatchBehaviorOptions,
  resolveWatchTarget,
  isLaneEligible,
  pickNextWatchLane,
  resolveWatchPatrolMove,
  resolveWatchRunBounceMove,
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
