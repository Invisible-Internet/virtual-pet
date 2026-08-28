"use strict";

const {
  WATCH_LANE_SIT_PERCH,
  WATCH_LANE_STAND_PERCH,
  WATCH_LANE_WALK_NUDGES,
  WATCH_LANE_GET_UP,
  WATCH_LANE_SIT_DOWN,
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
  resolveWatchLaneVisual,
  standChanceForAge,
  WATCH_STAND_BASE_WEIGHT,
  WATCH_STAND_RAMP_WEIGHT,
  WATCH_STAND_RAMP_MS,
  WATCH_WALK_WEIGHT,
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
  resolveStableMediaStopAction,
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
  assertEqual(LANE_ORDER.length, 5, "lane order should list exactly five calm lanes");
  assert(
    LANE_ORDER.includes(WATCH_LANE_SIT_PERCH) &&
      LANE_ORDER.includes(WATCH_LANE_STAND_PERCH) &&
      LANE_ORDER.includes(WATCH_LANE_WALK_NUDGES) &&
      LANE_ORDER.includes(WATCH_LANE_GET_UP) &&
      LANE_ORDER.includes(WATCH_LANE_SIT_DOWN),
    "lane order should cover all five calm watch lanes"
  );
  for (const laneId of LANE_ORDER) {
    const binding = LANE_VISUAL_BINDINGS[laneId];
    assert(binding, `missing visual binding for lane ${laneId}`);
    assert(
      ["Sit", "SitAlt", "Stand", "Walk", "GetUp", "SitDown"].includes(binding.clip),
      `lane ${laneId} clip must be a valid manifest state, got ${binding.clip}`
    );
    assertEqual(binding.direction, "Up", `lane ${laneId} should face the screen (Up) by default`);
    assert(["sit", "stand"].includes(binding.posture), `lane ${laneId} should declare its posture`);
  }
  assertEqual(LANE_VISUAL_BINDINGS[WATCH_LANE_SIT_PERCH].clip, "Sit", "sit perch should use the Sit clip");
  assertEqual(LANE_VISUAL_BINDINGS[WATCH_LANE_STAND_PERCH].clip, "Stand", "stand perch should use the Stand clip");
  assertEqual(LANE_VISUAL_BINDINGS[WATCH_LANE_WALK_NUDGES].clip, "Walk", "walk nudge should use the Walk clip");
  assertEqual(LANE_VISUAL_BINDINGS[WATCH_LANE_GET_UP].clip, "GetUp", "get-up transition should use the GetUp clip");
  assertEqual(LANE_VISUAL_BINDINGS[WATCH_LANE_SIT_DOWN].clip, "SitDown", "sit-down transition should use the SitDown clip");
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

function testStableMediaStopAction() {
  assert(
    typeof resolveStableMediaStopAction === "function",
    "stable media stop policy should exist"
  );

  const lostPlayingEdge = resolveStableMediaStopAction({
    mediaStopStable: true,
    pendingStopFromPlaying: false,
    activeMediaState: "none",
    hasMediaWatchAnchor: true,
    focusHeld: true,
  });
  assert(
    lostPlayingEdge.shouldFinishWatchSession,
    "stable stop must release an active watch anchor after a lost Playing edge"
  );
  assert(!lostPlayingEdge.shouldExitMediaState, "watch-session cleanup should own its state exit");
  assert(lostPlayingEdge.shouldResetContinuity, "lost-edge cleanup must permit same-media resume");
  assertEqual(lostPlayingEdge.reason, "local_media_stopped", "stable stop should carry the explicit exit reason");

  const nominalWatchStop = resolveStableMediaStopAction({
    mediaStopStable: true,
    pendingStopFromPlaying: true,
    activeMediaState: "watch",
    hasMediaWatchAnchor: true,
    focusHeld: true,
  });
  assert(nominalWatchStop.shouldFinishWatchSession, "nominal stable stop should release watch");
  assert(nominalWatchStop.shouldResetContinuity, "nominal stop should reset continuity");

  const focusedMusicStop = resolveStableMediaStopAction({
    mediaStopStable: true,
    pendingStopFromPlaying: true,
    activeMediaState: "music",
    hasMediaWatchAnchor: false,
    focusHeld: true,
  });
  assert(!focusedMusicStop.shouldFinishWatchSession, "music stop should not finish a watch session");
  assert(focusedMusicStop.shouldExitMediaState, "stable music stop should exit the active music state");
  assert(focusedMusicStop.shouldResetContinuity, "music stop should also permit same-media resume");

  const transientPause = resolveStableMediaStopAction({
    mediaStopStable: false,
    pendingStopFromPlaying: true,
    activeMediaState: "watch",
    hasMediaWatchAnchor: true,
    focusHeld: true,
  });
  assert(!transientPause.shouldFinishWatchSession, "transient pause jitter must not release watch early");
  assert(!transientPause.shouldExitMediaState, "transient pause jitter must not exit state");
  assert(!transientPause.shouldResetContinuity, "transient pause jitter must not reset continuity");
}

// The calm state machine: sit-dominant, standing chance rising with
// session age, posture continuity, deterministic draws, loop-aligned dwell.
function testStandChanceRamp() {
  assertEqual(
    Math.round(standChanceForAge(0) * 100) / 100,
    0.12,
    "stand chance at session start should be exactly 12%"
  );
  assert(
    standChanceForAge(0) >= 0.05 && standChanceForAge(0) <= 0.2,
    "baseline stand chance should be really low (5-20%)"
  );
  const mid = standChanceForAge(WATCH_STAND_RAMP_MS * 0.5);
  const full = standChanceForAge(WATCH_STAND_RAMP_MS);
  assert(mid > WATCH_STAND_BASE_WEIGHT, "stand chance should rise with session age");
  assert(mid < full, "stand chance should still be rising at half the ramp window");
  assertEqual(
    Math.round(full * 100) / 100,
    0.5,
    "stand chance should saturate at exactly 50% after the ramp window"
  );
  assertEqual(standChanceForAge(WATCH_STAND_RAMP_MS * 10), full, "stand chance should stay saturated past the ramp window");
  assert(WATCH_WALK_WEIGHT < 0.3, "walk nudge weight must stay a minor garnish");
}

function testPostureStateMachine() {
  // Sitting, low age, low unit -> stays seated.
  const staySeated = pickNextWatchLane(null, { posture: "sit", sessionAgeMs: 5000, randomUnit: 0.9 });
  assertEqual(staySeated.laneId, WATCH_LANE_SIT_PERCH, "fresh seated session with a high unit should keep sitting");
  assertEqual(staySeated.postureAfter, "sit", "sit perch should end seated");

  // Sitting, high age, low unit -> stands up.
  const getUp = pickNextWatchLane(null, { posture: "sit", sessionAgeMs: WATCH_STAND_RAMP_MS, randomUnit: 0.01 });
  assertEqual(getUp.laneId, WATCH_LANE_GET_UP, "a long session with a low unit should stand up");
  assertEqual(getUp.postureAfter, "stand", "get-up transition should end standing");

  // Deterministic: identical inputs produce identical lane, dwell, loops.
  const again = pickNextWatchLane(null, { posture: "sit", sessionAgeMs: WATCH_STAND_RAMP_MS, randomUnit: 0.01 });
  assertEqual(again.laneId, getUp.laneId, "identical posture inputs should pick the identical lane");
  assertEqual(again.durationMs, getUp.durationMs, "identical posture inputs should pick the identical duration");
  assertEqual(again.loops, getUp.loops, "identical posture inputs should pick the identical loop count");

  // Standing posture: first beat persists (no immediate sit-down flip).
  const firstStandBeat = pickNextWatchLane(WATCH_LANE_GET_UP, {
    posture: "stand",
    sessionAgeMs: WATCH_STAND_RAMP_MS,
    consecutiveStandBeats: 1,
    randomUnit: 0.99, // even a hostile draw should not sit down beat one
  });
  assert(firstStandBeat.laneId !== WATCH_LANE_SIT_DOWN, "first standing beat should not sit back down");
  assert(["stand", "sit"].includes(firstStandBeat.postureAfter) === true, "standing beat should declare a valid posture");

  // Walk nudge appears on standing beats when the walk roll passes.
  let sawWalk = false;
  for (let unit = 0; unit < 1.0; unit += 0.05) {
    const pick = pickNextWatchLane(WATCH_LANE_STAND_PERCH, {
      posture: "stand",
      sessionAgeMs: WATCH_STAND_RAMP_MS,
      consecutiveStandBeats: 2,
      randomUnit: 0.2,
      randomUnitDuration: unit,
    });
    if (pick.laneId === WATCH_LANE_WALK_NUDGES) sawWalk = true;
  }
  assert(sawWalk, "walk nudges should occur occasionally on standing beats");

  // Transitions run exactly one loop; dwells are always loop-aligned.
  const transition = pickNextWatchLane(null, { posture: "sit", sessionAgeMs: WATCH_STAND_RAMP_MS, randomUnit: 0.01 });
  assertEqual(transition.loops, 1, "a posture transition should play exactly one loop");
  for (const sample of [staySeated, getUp, firstStandBeat, transition]) {
    const clip = LANE_VISUAL_BINDINGS[sample.laneId].clip;
    const loopMs = loopDurationMs(clip);
    assert(
      sample.loops >= 1 && sample.durationMs % loopMs === 0,
      `lane ${sample.laneId} dwell must be integer loops of its clip (${sample.durationMs} ms / ${loopMs} ms)`
    );
  }
  // Calm cadence: sits are the longest dwell (operator: "less energetic").
  const sitCadence = WATCH_LANE_CADENCE[WATCH_LANE_SIT_PERCH];
  const walkCadence = WATCH_LANE_CADENCE[WATCH_LANE_WALK_NUDGES];
  assert(
    sitCadence.loopsMin > walkCadence.loopsMax ||
      sitCadence.loopsMin * loopDurationMs("Sit") > walkCadence.loopsMax * loopDurationMs("Walk"),
    "sit perch cadence should outlast walk nudge cadence (calm watch session)"
  );
}

function testLaneEligibility() {
  for (const laneId of LANE_ORDER) {
    assert(isLaneEligible(laneId), `lane ${laneId} should be eligible`);
  }
  assert(!isLaneEligible("not_a_lane"), "unknown lane ids should not be eligible");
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

function testLaneVisualBindings() {
  assertEqual(resolveWatchLaneVisual({ laneId: WATCH_LANE_SIT_PERCH }).clip, "Sit", "sit perch lane should use the Sit clip");
  assertEqual(resolveWatchLaneVisual({ laneId: WATCH_LANE_STAND_PERCH }).clip, "Stand", "stand perch lane should use the Stand clip");
  assertEqual(resolveWatchLaneVisual({ laneId: WATCH_LANE_GET_UP }).clip, "GetUp", "get-up lane should use the GetUp clip");
  assertEqual(resolveWatchLaneVisual({ laneId: WATCH_LANE_SIT_DOWN }).clip, "SitDown", "sit-down lane should use the SitDown clip");
  assertEqual(
    resolveWatchLaneVisual({ laneId: "unknown_lane" }).clip,
    "Sit",
    "unknown lanes should degrade to the sit perch visual binding"
  );
  assertEqual(
    resolveWatchLaneVisual({ laneId: WATCH_LANE_SIT_PERCH }).direction,
    "Up",
    "lane visuals stay screen-facing (Up) by default"
  );
  assertEqual(
    resolveWatchLaneVisual({ laneId: WATCH_LANE_WALK_NUDGES, direction: "Left" }).direction,
    "Left",
    "lane visuals accept an explicit facing direction override"
  );
}

function testLaneReasonsAndRemaining() {
  assertEqual(laneReasonFor(WATCH_LANE_SIT_PERCH), WATCH_DECISION_REASONS.watchBehaviorSitPerch, "sit perch should map to its reason");
  assertEqual(laneReasonFor(WATCH_LANE_STAND_PERCH), WATCH_DECISION_REASONS.watchBehaviorStandPerch, "stand perch should map to its reason");
  assertEqual(laneReasonFor(WATCH_LANE_WALK_NUDGES), WATCH_DECISION_REASONS.watchBehaviorWalkNudges, "walk nudge should map to its reason");
  assertEqual(laneReasonFor(WATCH_LANE_GET_UP), WATCH_DECISION_REASONS.watchBehaviorGetUpTransition, "get-up should map to its transition reason");
  assertEqual(laneReasonFor(WATCH_LANE_SIT_DOWN), WATCH_DECISION_REASONS.watchBehaviorSitDownTransition, "sit-down should map to its transition reason");

  assertEqual(laneRemainingMs(1000, 5000, 3000), 3000, "remaining ms should count down correctly");
  assertEqual(laneRemainingMs(1000, 5000, 7000), 0, "remaining ms should clamp at zero");
  assertEqual(laneRemainingMs(0, 5000, 1000), 0, "missing lane start should report zero remaining");

  const snapshot = buildWatchBehaviorSnapshot({
    active: true,
    laneId: WATCH_LANE_SIT_PERCH,
    laneActivatedAtMs: 1000,
    laneDurationMs: 5000,
    windowId: "0x1",
    sourceAppLabel: "Microsoft Edge",
    nowMs: 3000,
  });
  assertEqual(snapshot.laneId, WATCH_LANE_SIT_PERCH, "snapshot should carry the lane id");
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
  testStableMediaStopAction();
  testStandChanceRamp();
  testPostureStateMachine();
  testLaneEligibility();
  testPatrolMoveGeometry();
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
