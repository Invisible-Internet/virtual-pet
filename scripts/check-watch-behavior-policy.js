"use strict";

const {
  WATCH_LANE_WINDOW_PERCH,
  WATCH_LANE_WINDOW_EDGE_PATROL,
  WATCH_LANE_WINDOW_RUN_BOUNCE,
  LANE_ORDER,
  LANE_VISUAL_BINDINGS,
  WATCH_DECISION_REASONS,
  CLIP_LOOP_PROFILE,
  WATCH_LANE_CADENCE,
  BORED_LANE_CADENCE,
  loopDurationMs,
  selectLoops,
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
} = require("../watch-behavior-policy");

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message} (expected "${expected}", got "${actual}")`);
  }
}

// Loop-count cadence profile must mirror the asset manifest timing contract:
// every lane-bound clip must have a loop profile, and loop durations must be
// whole, positive millisecond windows.
function testLoopCadenceProfiles() {
  const boundClips = new Set();
  for (const binding of Object.values(LANE_VISUAL_BINDINGS)) boundClips.add(binding.clip);
  for (const binding of Object.values(BORED_LANE_VISUAL_BINDINGS)) boundClips.add(binding.clip);
  for (const clipId of boundClips) {
    const profile = CLIP_LOOP_PROFILE[clipId];
    assert(profile, `clip ${clipId} used by lanes needs a loop profile`);
    assert(profile.frames >= 1 && profile.fps >= 1, `clip ${clipId} profile must be positive`);
    assert(loopDurationMs(clipId) > 0, `clip ${clipId} loop duration must be positive`);
  }
  // Deterministic flat integer draw.
  assertEqual(selectLoops(2, 5, 0.0), 2, "unit 0 selects the minimum loop count");
  assertEqual(selectLoops(2, 5, 0.25), 3, "unit 0.25 selects the next loop count");
  assertEqual(selectLoops(2, 5, 0.999999), 5, "near-1 unit selects the maximum loop count");
  assertEqual(selectLoops(3, 3, 0.4), 3, "degenerate window collapses to the fixed count");
  // Lane cadence windows are non-empty and ordered.
  for (const cadence of Object.values(WATCH_LANE_CADENCE)) {
    assert(cadence.loopsMin >= 1 && cadence.loopsMax >= cadence.loopsMin, "watch cadence window must be ordered");
  }
  for (const cadence of Object.values(BORED_LANE_CADENCE)) {
    assert(cadence.loopsMin >= 1 && cadence.loopsMax >= cadence.loopsMin, "bored cadence window must be ordered");
  }
}

function testLaneCatalogIntegrity() {
  assertEqual(LANE_ORDER.length, 3, "lane order should list exactly three lanes");
  assert(
    LANE_ORDER.includes(WATCH_LANE_WINDOW_PERCH) &&
      LANE_ORDER.includes(WATCH_LANE_WINDOW_EDGE_PATROL) &&
      LANE_ORDER.includes(WATCH_LANE_WINDOW_RUN_BOUNCE),
    "lane order should cover all three watch lanes"
  );
  for (const laneId of LANE_ORDER) {
    const binding = LANE_VISUAL_BINDINGS[laneId];
    assert(binding, `missing visual binding for lane ${laneId}`);
    assert(
      ["IdleReady", "Walk", "Run", "Pace", "Stand"].includes(binding.clip),
      `lane ${laneId} clip must be a valid manifest state, got ${binding.clip}`
    );
    assertEqual(binding.direction, "Up", `lane ${laneId} should face the screen (Up) by default`);
  }
}

function testWatchTargetResolution() {
  const media = { ok: true, isPlaying: true, provider: "browser", sourceAppLabel: "Microsoft Edge" };
  const foreground = { windowId: " 0x1A2B ", bounds: { x: 100, y: 200, width: 1200, height: 800 } };

  const active = resolveWatchTarget({ mediaSnapshot: media, foregroundCandidate: foreground });
  assert(active.active, "target should be active when media playing and foreground present");
  assertEqual(active.windowKey, "0x1a2b", "window key should be normalized to lowercase");
  assertEqual(active.suppressionReason, WATCH_DECISION_REASONS.none, "active target should have no suppression reason");
  assertEqual(active.bounds.width, 1200, "bounds width should pass through");
  assertEqual(active.sourceAppLabel, "Microsoft Edge", "source app label should prefer media label");

  const paused = resolveWatchTarget({
    mediaSnapshot: { ok: true, isPlaying: false, provider: "browser", sourceAppLabel: "Microsoft Edge" },
    foregroundCandidate: foreground,
  });
  assert(!paused.active, "paused media should not activate watch target");
  assertEqual(
    paused.suppressionReason,
    WATCH_DECISION_REASONS.watchSuppressedNotPlaying,
    "paused media should report explicit not-playing suppression"
  );

  const noWindow = resolveWatchTarget({
    mediaSnapshot: media,
    foregroundCandidate: { windowId: "0x1A2B", bounds: null },
  });
  assert(!noWindow.active, "missing window bounds should not activate watch target");
  assertEqual(
    noWindow.suppressionReason,
    WATCH_DECISION_REASONS.watchSuppressedNoForeground,
    "missing foreground should report explicit suppression reason"
  );

  const degraded = resolveWatchTarget({
    mediaSnapshot: { ok: false, isPlaying: false, error: "provider_failed" },
    foregroundCandidate: foreground,
  });
  assert(!degraded.active, "degraded media sensor should not activate watch target");
  assertEqual(
    degraded.suppressionReason,
    WATCH_DECISION_REASONS.watchSuppressedSensorDegraded,
    "degraded media sensor should report explicit degraded suppression"
  );

  const noMedia = resolveWatchTarget({ mediaSnapshot: null, foregroundCandidate: foreground });
  assert(!noMedia.active, "missing media telemetry should not activate watch target");
}

function testLaneSelectionDeterminism() {
  // Forward cycling: patrol -> run-bounce -> perch -> patrol ...
  const selection1 = pickNextWatchLane(WATCH_LANE_WINDOW_PERCH, { anchorWidthPx: 1200, randomUnit: 0.1 });
  const selection2 = pickNextWatchLane(selection1.laneId, { anchorWidthPx: 1200, randomUnit: 0.1 });
  const selection3 = pickNextWatchLane(selection2.laneId, { anchorWidthPx: 1200, randomUnit: 0.1 });
  assert(selection1.laneId !== WATCH_LANE_WINDOW_PERCH, "selection should move off the last lane");
  assert(selection2.laneId !== selection1.laneId, "selection should keep cycling");
  assertEqual(selection3.laneId, WATCH_LANE_WINDOW_PERCH, "cycle should wrap back to perch after patrol + run-bounce");

  // Deterministic: same inputs always yield the same lane AND the same dwell.
  const again = pickNextWatchLane(WATCH_LANE_WINDOW_PERCH, { anchorWidthPx: 1200, randomUnit: 0.1 });
  assertEqual(again.laneId, selection1.laneId, "identical inputs should select the identical lane");
  assertEqual(again.durationMs, selection1.durationMs, "identical inputs should select the identical duration");
  assertEqual(again.loops, selection1.loops, "identical inputs should select the identical loop count");

  // Dwell must be a whole number of clip loops (cadence engine contract).
  for (const sample of [selection1, selection2, selection3]) {
    const clip = LANE_VISUAL_BINDINGS[sample.laneId].clip;
    const loopMs = loopDurationMs(clip);
    assert(
      sample.loops >= 1 && sample.durationMs % loopMs === 0,
      `lane ${sample.laneId} dwell must be integer loops of its clip (${sample.durationMs} ms / ${loopMs} ms)`
    );
  }

  // First lane (no history) picks deterministically.
  const first = pickNextWatchLane(null, { anchorWidthPx: 1200, randomUnit: 0.5 });
  assert(LANE_ORDER.includes(first.laneId), "first lane selection must be a known lane");
}

function testLaneEligibilityAndFallback() {
  assert(isLaneEligible(WATCH_LANE_WINDOW_PERCH, { anchorWidthPx: 0 }), "perch is always eligible");
  assert(isLaneEligible(WATCH_LANE_WINDOW_EDGE_PATROL, { anchorWidthPx: 400 }), "patrol eligible at wide anchor");
  assert(!isLaneEligible(WATCH_LANE_WINDOW_EDGE_PATROL, { anchorWidthPx: 120 }), "patrol suppressed on narrow anchor");
  assert(isLaneEligible(WATCH_LANE_WINDOW_RUN_BOUNCE, { anchorWidthPx: 900 }), "run-bounce eligible at wide anchor");
  assert(!isLaneEligible(WATCH_LANE_WINDOW_RUN_BOUNCE, { anchorWidthPx: 300 }), "run-bounce suppressed on narrow anchor");

  // Degenerate case: narrow anchor forces explicit perch fallback.
  const narrow = pickNextWatchLane(WATCH_LANE_WINDOW_EDGE_PATROL, { anchorWidthPx: 120, randomUnit: 0.5 });
  assertEqual(narrow.laneId, WATCH_LANE_WINDOW_PERCH, "narrow anchor should fall back to perch");
  assertEqual(
    narrow.fallbackReason,
    WATCH_DECISION_REASONS.watchLaneFallbackPerch,
    "narrow anchor fallback should carry explicit reason"
  );

  const wide = pickNextWatchLane(WATCH_LANE_WINDOW_EDGE_PATROL, { anchorWidthPx: 1200, randomUnit: 0.5 });
  assertEqual(
    wide.fallbackReason,
    WATCH_DECISION_REASONS.none,
    "wide anchor selection should not carry a fallback reason"
  );
}

function testPatrolMoveGeometry() {
  // Pet at 0 -> deterministic bounded step in [-maxDelta, +maxDelta].
  const left = resolveWatchPatrolMove({ petX: 500, randomUnit: 0.1 });
  const right = resolveWatchPatrolMove({ petX: 500, randomUnit: 0.9 });
  assert(left.targetX < left.fromX, "low random unit should step patrol left");
  assertEqual(left.direction, "Left", "leftward patrol should face Left");
  assert(right.targetX > right.fromX, "high random unit should step patrol right");
  assertEqual(right.direction, "Right", "rightward patrol should face Right");
  assert(
    Math.abs(left.targetX - left.fromX) <= 120 &&
      Math.abs(right.targetX - right.fromX) <= 120,
    "patrol steps must stay bounded by the max delta"
  );
  assert(
    Math.abs(left.targetX - left.fromX) >= 36,
    "patrol steps must be visible (>= a visible fraction of the max delta)"
  );
}

function testRunBounceMoveGeometry() {
  const toRight = resolveWatchRunBounceMove({ petX: 100, windowCenterX: 900, randomUnit: 0.5 });
  const toLeft = resolveWatchRunBounceMove({ petX: 100, windowCenterX: 50, randomUnit: 0.5 });
  assert(toRight.targetX > toRight.fromX, "bounce should run toward window center on the right");
  assert(toLeft.targetX < toLeft.fromX, "bounce should run toward window center on the left");
  assert(
    toRight.distance >= 48 && toRight.distance <= 200,
    "bounce distance must stay bounded"
  );
  const noWindow = resolveWatchRunBounceMove({ petX: 100, windowCenterX: null, randomUnit: 0.9 });
  assert(noWindow.targetX > noWindow.fromX, "bounce without window center should still produce a bounded move");
}

function testLaneVisualBindings() {
  assertEqual(
    resolveWatchLaneVisual({ laneId: WATCH_LANE_WINDOW_EDGE_PATROL }).clip,
    "Walk",
    "patrol lane should use the Walk clip"
  );
  assertEqual(
    resolveWatchLaneVisual({ laneId: WATCH_LANE_WINDOW_RUN_BOUNCE }).clip,
    "Run",
    "run-bounce lane should use the Run clip"
  );
  assertEqual(
    resolveWatchLaneVisual({ laneId: WATCH_LANE_WINDOW_PERCH }).clip,
    "Stand",
    "perch lane should use the Stand clip (slice-3 placeholder)"
  );
  assertEqual(
    resolveWatchLaneVisual({ laneId: "unknown_lane" }).clip,
    "Stand",
    "unknown lanes should degrade to the perch visual binding"
  );
  assertEqual(
    resolveWatchLaneVisual({ laneId: WATCH_LANE_WINDOW_EDGE_PATROL }).direction,
    "Up",
    "lane visuals stay screen-facing (Up) by default"
  );
  assertEqual(
    resolveWatchLaneVisual({ laneId: WATCH_LANE_WINDOW_EDGE_PATROL, direction: "Left" }).direction,
    "Left",
    "lane visuals accept an explicit facing direction override"
  );
}

function testLaneReasonsAndRemaining() {
  assertEqual(
    laneReasonFor(WATCH_LANE_WINDOW_EDGE_PATROL),
    WATCH_DECISION_REASONS.watchBehaviorEdgePatrol,
    "patrol lane should map to its explicit reason"
  );
  assertEqual(
    laneReasonFor(WATCH_LANE_WINDOW_RUN_BOUNCE),
    WATCH_DECISION_REASONS.watchBehaviorRunBounce,
    "run-bounce lane should map to its explicit reason"
  );
  assertEqual(
    laneReasonFor(WATCH_LANE_WINDOW_PERCH),
    WATCH_DECISION_REASONS.watchBehaviorPerch,
    "perch lane should map to its explicit reason"
  );

  assertEqual(laneRemainingMs(1000, 5000, 3000), 3000, "remaining ms should count down correctly");
  assertEqual(laneRemainingMs(1000, 5000, 7000), 0, "remaining ms should clamp at zero");
  assertEqual(laneRemainingMs(0, 5000, 1000), 0, "missing lane start should report zero remaining");

  const snapshot = buildWatchBehaviorSnapshot({
    active: true,
    laneId: WATCH_LANE_WINDOW_EDGE_PATROL,
    laneActivatedAtMs: 1000,
    laneDurationMs: 5000,
    windowId: "0x1",
    sourceAppLabel: "Microsoft Edge",
    nowMs: 3000,
  });
  assertEqual(snapshot.laneId, WATCH_LANE_WINDOW_EDGE_PATROL, "snapshot should carry the lane id");
  assertEqual(snapshot.laneRemainingMs, 3000, "snapshot should compute remaining lane time");
  const empty = buildWatchBehaviorSnapshot({ active: false });
  assertEqual(empty.laneId, null, "idle snapshot should have no lane");
  assertEqual(
    empty.reason,
    WATCH_DECISION_REASONS.watchBehaviorIdle,
    "idle snapshot should default to the idle reason"
  );
}

function testBoredLaneCatalogIntegrity() {
  assertEqual(BORED_LANE_ORDER.length, 5, "bored lane order should list five sub-modes");
  for (const laneId of BORED_LANE_ORDER) {
    const binding = BORED_LANE_VISUAL_BINDINGS[laneId];
    assert(binding, `missing bored visual binding for ${laneId}`);
    assert(
      ["IdleReady", "Walk", "Run", "Roll", "Pace", "Sleep", "Fidget", "Sit", "Stand"].includes(binding.clip),
      `bored lane ${laneId} clip must be a manifest state, got ${binding.clip}`
    );
    assert(
      ["Up", "Down", "Left", "Right"].includes(binding.direction),
      `bored lane ${laneId} direction must be a valid facing, got ${binding.direction}`
    );
  }
  assertEqual(
    BORED_LANE_VISUAL_BINDINGS[BORED_LANE_SLEEP].overlay,
    "sleepZ",
    "bored sleep should carry the existing sleepZ overlay"
  );
  for (const laneId of [BORED_LANE_FIDGET, BORED_LANE_GLANCE, BORED_LANE_REWATCH, BORED_LANE_PACE]) {
    assertEqual(
      BORED_LANE_VISUAL_BINDINGS[laneId].overlay,
      null,
      `bored ${laneId} should not use an overlay`
    );
  }
}

function testBoredLaneSelection() {
  // Deterministic forward cycling over the five sub-modes.
  const s1 = pickBoredLane(BORED_LANE_FIDGET, { randomUnit: 0.1 });
  const s2 = pickBoredLane(s1.laneId, { randomUnit: 0.1 });
  assert(s1.laneId !== BORED_LANE_FIDGET, "bored selection should move off the last lane");
  assert(s2.laneId !== s1.laneId, "bored selection should keep cycling");
  assert(BORED_LANE_ORDER.includes(s1.laneId), "bored selection must be a known sub-mode");

  const again = pickBoredLane(BORED_LANE_FIDGET, { randomUnit: 0.1 });
  assertEqual(again.laneId, s1.laneId, "identical bored inputs should select identical lanes");
  assertEqual(again.durationMs, s1.durationMs, "identical bored inputs should select identical durations");
  assertEqual(again.loops, s1.loops, "identical bored inputs should select identical loop counts");

  // Dwell = integer loops of the lane's clip (cadence engine contract).
  for (const sample of [s1, s2]) {
    const clip = BORED_LANE_VISUAL_BINDINGS[sample.laneId].clip;
    const loopMs = loopDurationMs(clip);
    assert(
      sample.loops >= 1 && sample.durationMs % loopMs === 0,
      `bored lane ${sample.laneId} dwell must be integer loops of its clip (${sample.durationMs} ms / ${loopMs} ms)`
    );
  }

  const first = pickBoredLane(null, { randomUnit: 0.5 });
  assert(BORED_LANE_ORDER.includes(first.laneId), "first bored selection must be a known sub-mode");

  // Wrap-around after the last lane.
  const wrapped = pickBoredLane(BORED_LANE_SLEEP, { randomUnit: 0.0 });
  assert(BORED_LANE_ORDER.includes(wrapped.laneId), "bored wrap should stay in the lane order");
}

function testBoredGlanceGeometry() {
  const left = resolveBoredGlanceMove({ petX: 500, randomUnit: 0.6 });
  const right = resolveBoredGlanceMove({ petX: 500, randomUnit: 0.4 });
  assertEqual(left.direction, "Left", "unit >= 0.5 should glance left");
  assertEqual(right.direction, "Right", "unit < 0.5 should glance right");
  assert(
    Math.abs(left.targetX - left.fromX) <= DEFAULT_BORED_GLANCE_MAX_DELTA_PX,
    "glance steps must stay bounded by the max delta"
  );
  assert(
    Math.abs(left.targetX - left.fromX) >= 12,
    "glance steps must be visible (not sub-pixel)"
  );
}

function testBoredLaneVisuals() {
  assertEqual(resolveBoredLaneVisual({ laneId: BORED_LANE_SLEEP }).clip, "Sleep", "sleep beat should use the Sleep clip");
  assertEqual(resolveBoredLaneVisual({ laneId: BORED_LANE_SLEEP }).overlay, "sleepZ", "sleep beat should expose the sleepZ overlay for the renderer");
  assertEqual(resolveBoredLaneVisual({ laneId: BORED_LANE_FIDGET }).clip, "Fidget", "fidget beat should use the Fidget clip");
  assertEqual(resolveBoredLaneVisual({ laneId: BORED_LANE_REWATCH, rewatchBeat: 0 }).clip, "Sit", "rewatch beat 0 should use the Sit clip");
  assertEqual(resolveBoredLaneVisual({ laneId: BORED_LANE_REWATCH, rewatchBeat: 1 }).clip, "Stand", "rewatch beat 1 should alternate to the Stand clip");
  assertEqual(resolveBoredLaneVisual({ laneId: BORED_LANE_REWATCH, rewatchBeat: 2 }).clip, "Sit", "rewatch beats should alternate deterministically (Sit/Stand parity)");
  assertEqual(resolveBoredLaneVisual({ laneId: BORED_LANE_PACE }).clip, "Pace", "pace beat should use the Pace clip");
  assertEqual(resolveBoredLaneVisual({ laneId: "unknown_bored" }).clip, "Fidget", "unknown bored lanes should degrade to the fidget visual");
  const glance = resolveBoredLaneVisual({ laneId: BORED_LANE_GLANCE, direction: "Left" });
  assertEqual(glance.direction, "Left", "glance visual should accept explicit facing from the move");
}

function run() {
  testLoopCadenceProfiles();
  testLaneCatalogIntegrity();
  testWatchTargetResolution();
  testLaneSelectionDeterminism();
  testLaneEligibilityAndFallback();
  testPatrolMoveGeometry();
  testRunBounceMoveGeometry();
  testLaneVisualBindings();
  testLaneReasonsAndRemaining();
  testBoredLaneCatalogIntegrity();
  testBoredLaneSelection();
  testBoredGlanceGeometry();
  testBoredLaneVisuals();
  console.log("[watch-behavior-policy] checks passed");
}

if (require.main === module) {
  try {
    run();
  } catch (error) {
    console.error(error.message || String(error));
    process.exit(1);
  }
}

module.exports = {
  run,
};
