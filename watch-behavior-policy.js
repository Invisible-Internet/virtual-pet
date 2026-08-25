"use strict";

// Deterministic policy for the 14b event-driven watch behavior.
//
// Responsibilities (pure functions; no state writes, DOM, IPC, or timers):
//   - Watch target identity: local media telemetry + foreground-window candidate.
//   - Lane sequencing: which playful watch lane plays next, for how long.
//   - Lane visual bindings: which clip/direction the sprite shows per lane.
//   - Bounded lane movement geometry (anchor-relative, near-anchor only).
//   - Reason taxonomy for watch/lane suppression and fallback reasons.
//
// The main process stays the sole movement/state authority; this module only
// decides *which bounded lane* to play. All lane motion is clamped inside
// main.js against the same clamp areas roam uses.

const WATCH_LANE_WINDOW_PERCH = "window_perch_watch";
const WATCH_LANE_WINDOW_EDGE_PATROL = "window_edge_patrol";
const WATCH_LANE_WINDOW_RUN_BOUNCE = "window_run_bounce";

// 14b iteration: Bored sub-modes. Purely decorative micro-BT on top of an
// active media watch: the pet stops being "engaged" and performs small
// restless / disinterested beats (existing directional clips only).
const BORED_LANE_FIDGET = "bored_fidget";
const BORED_LANE_GLANCE = "bored_glance";
const BORED_LANE_SLEEP = "bored_sleep";
const BORED_LANE_REWATCH = "bored_rewatch";

const DEFAULT_LANE_MIN_MS = 4200;
const DEFAULT_LANE_MAX_MS = 6600;
const DEFAULT_BORED_LANE_MIN_MS = 2600;
const DEFAULT_BORED_LANE_MAX_MS = 4600;
const DEFAULT_BORED_GLANCE_MAX_DELTA_PX = 80;
const DEFAULT_BORO_GLANCE_MIN_DELTA_PX = 26;
const DEFAULT_BORED_FIDGET_MIN_MS = 900;
const DEFAULT_BORED_FIDGET_MAX_MS = 1500;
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
  boredSleep: "bored_sleep",
  boredRewatch: "bored_rewatch",
  watchFocusOwnSurface: "watch_focus_own_surface",
  watchBoredomElapsed: "watch_boredom_elapsed",
});

// Fixed clip vocabulary (assets/characters/girl/manifest.json):
// IdleReady, Walk, Run, Jump, RunningJump, Roll, Grabbed.
// Lanes only remap WatchMode visual overrides; they never write states.
const LANE_VISUAL_BINDINGS = Object.freeze({
  [WATCH_LANE_WINDOW_PERCH]: Object.freeze({
    clip: "IdleReady",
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

// Bored sub-mode visuals. Same existing directional clip vocabulary as the
// playful lanes — no new art. `sleepZ` / `zzz` overlays reuse the catalog
// overlay pipeline for the bored-sleep beat.
const BORED_LANE_ORDER = Object.freeze([
  BORED_LANE_FIDGET,
  BORED_LANE_GLANCE,
  BORED_LANE_SLEEP,
  BORED_LANE_REWATCH,
]);

const BORED_LANE_VISUAL_BINDINGS = Object.freeze({
  [BORED_LANE_FIDGET]: Object.freeze({
    clip: "Walk",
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
  [BORED_LANE_SLEEP]: Object.freeze({
    clip: "Roll",
    direction: "Down",
    movement: "hold",
    overlay: "sleepZ",
  }),
  [BORED_LANE_REWATCH]: Object.freeze({
    clip: "IdleReady",
    direction: "Up",
    movement: "hold",
    overlay: null,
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
  const laneMinMs = Math.max(1500, Math.round(toSafeNumber(normalized.laneMinMs, DEFAULT_LANE_MIN_MS)));
  const laneMaxMs = Math.max(laneMinMs + 500, Math.round(toSafeNumber(normalized.laneMaxMs, DEFAULT_LANE_MAX_MS)));
  const boredLaneMinMs = Math.max(
    1200,
    Math.round(toSafeNumber(normalized.boredLaneMinMs, DEFAULT_BORED_LANE_MIN_MS))
  );
  const boredLaneMaxMs = Math.max(
    boredLaneMinMs + 500,
    Math.round(toSafeNumber(normalized.boredLaneMaxMs, DEFAULT_BORED_LANE_MAX_MS))
  );
  const boredFidgetMinMs = Math.max(
    300,
    Math.round(toSafeNumber(normalized.boredFidgetMinMs, DEFAULT_BORED_FIDGET_MIN_MS))
  );
  const boredFidgetMaxMs = Math.max(
    boredFidgetMinMs + 200,
    Math.round(toSafeNumber(normalized.boredFidgetMaxMs, DEFAULT_BORED_FIDGET_MAX_MS))
  );
  return {
    laneMinMs,
    laneMaxMs,
    boredLaneMinMs,
    boredLaneMaxMs,
    boredFidgetMinMs,
    boredFidgetMaxMs,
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

// Deterministic next-lane selection:
//   - eligible lanes cycle forward; the previous lane is only skipped when
//     at least two lanes are eligible (a narrow anchor may legitimately
//     hold the same perch lane with an explicit fallback reason)
//   - lanes that are too narrow for the anchor geometry are skipped
//   - when nothing else is eligible, perch holds with an explicit reason
//   - duration is drawn from [laneMinMs, laneMaxMs] by the random unit
function pickNextWatchLane(lastLaneId, {
  anchorWidthPx = 0,
  laneWindowMs = {},
  randomUnit = 0.5,
} = {}) {
  const options = clampWatchBehaviorOptions(laneWindowMs);
  const unit = normalizeUnit(randomUnit);

  const eligible = LANE_ORDER.filter((laneId) => isLaneEligible(laneId, { anchorWidthPx }));
  if (eligible.length === 0) {
    // Defensive: perch is always eligible.
    return {
      laneId: WATCH_LANE_WINDOW_PERCH,
      laneIndex: LANE_ORDER.indexOf(WATCH_LANE_WINDOW_PERCH),
      durationMs: options.laneMinMs,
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

  const spanMs = Math.max(1, options.laneMaxMs - options.laneMinMs);
  const durationMs = Math.round(options.laneMinMs + unit * spanMs);
  return {
    laneId: selectedLaneId,
    laneIndex: LANE_ORDER.indexOf(selectedLaneId),
    durationMs,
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
// 14b iteration: Bored sub-mode policy (deterministic micro-BT).
// ---------------------------------------------------------------------------

function pickBoredLane(lastLaneId, { randomUnit = 0.5, laneWindowMs = {} } = {}) {
  const options = clampWatchBehaviorOptions(laneWindowMs);
  const unit = normalizeUnit(randomUnit);
  const minMs = Math.max(1200, Math.round(toSafeNumber(options.boredLaneMinMs, DEFAULT_BORED_LANE_MIN_MS)));
  const maxMs = Math.max(minMs + 500, Math.round(toSafeNumber(options.boredLaneMaxMs, DEFAULT_BORED_LANE_MAX_MS)));
  const lastIndexInOrder = BORED_LANE_ORDER.indexOf(lastLaneId);
  const startIndex = lastIndexInOrder < 0 ? 0 : (lastIndexInOrder + 1) % BORED_LANE_ORDER.length;
  const selectedLaneId = BORED_LANE_ORDER[(startIndex + Math.floor(unit * BORED_LANE_ORDER.length)) % BORED_LANE_ORDER.length];
  const spanMs = Math.max(1, maxMs - minMs);
  const durationMs = Math.round(minMs + unit * spanMs);
  return {
    laneId: selectedLaneId,
    durationMs,
  };
}

function resolveBoredGlanceMove({ petX, randomUnit = 0.5, maxDeltaPx = null, minDeltaPx = null } = {}) {
  const fromX = Math.round(toSafeNumber(petX));
  const unit = normalizeUnit(randomUnit);
  const maxStep = Math.max(24, Math.round(toSafeNumber(maxDeltaPx, DEFAULT_BORED_GLANCE_MAX_DELTA_PX)));
  const minStep = Math.max(
    12,
    Math.min(maxStep - 8, Math.round(toSafeNumber(minDeltaPx, DEFAULT_BORO_GLANCE_MIN_DELTA_PX)))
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

function resolveBoredLaneVisual({ laneId, direction = "Up" } = {}) {
  const binding = Object.prototype.hasOwnProperty.call(BORED_LANE_VISUAL_BINDINGS, laneId)
    ? BORED_LANE_VISUAL_BINDINGS[laneId]
    : BORED_LANE_VISUAL_BINDINGS[BORED_LANE_FIDGET];
  const safeDirection =
    typeof direction === "string" && direction.trim().length > 0
      ? direction.trim()
      : binding.direction;
  return {
    clip: binding.clip,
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
  DEFAULT_LANE_MIN_MS,
  DEFAULT_LANE_MAX_MS,
  DEFAULT_PATROL_MAX_DELTA_PX,
  DEFAULT_RUN_BOUNCE_MAX_DELTA_PX,
  DEFAULT_PATROL_MIN_ANCHOR_WIDTH_PX,
  DEFAULT_RUN_BOUNCE_MIN_ANCHOR_WIDTH_PX,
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
  BORED_LANE_SLEEP,
  BORED_LANE_REWATCH,
  BORED_LANE_ORDER,
  BORED_LANE_VISUAL_BINDINGS,
  DEFAULT_BORED_LANE_MIN_MS,
  DEFAULT_BORED_LANE_MAX_MS,
  DEFAULT_BORED_GLANCE_MAX_DELTA_PX,
  pickBoredLane,
  resolveBoredGlanceMove,
  resolveBoredLaneVisual,
};
