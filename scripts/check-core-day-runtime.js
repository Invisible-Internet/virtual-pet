"use strict";

const fs = require("fs");
const path = require("path");
const {
  CORE_DAY_MOVEMENT_MODES,
  createCoreDayFullDaySkeletonPreview,
  createCoreDayMorningDressPreview,
  createCoreDayMorningBrushPreview,
  createCoreDayWakePreview,
  resolveCoreDayMovementMode,
  resolveCoreDayPresentation,
} = require("../core-day-runtime");

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message} (expected "${expected}", got "${actual}")`);
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function createSource(startMs = 1000) {
  let nowMs = startMs;
  return {
    now() {
      return nowMs;
    },
    advanceBy(deltaMs) {
      nowMs += deltaMs;
      return nowMs;
    },
  };
}

function testWakePreviewStartsInScheduledSleep() {
  const source = createSource();
  const runtime = createCoreDayWakePreview({ sourceNow: source.now });
  const snapshot = runtime.advance();

  assertEqual(snapshot.status, "running", "wake preview should start running");
  assertEqual(snapshot.mode, "wake_preview", "wake preview mode mismatch");
  assertEqual(snapshot.currentRoutineId, "sleep_block", "wake preview should begin with the Sleep Block");
  assertEqual(snapshot.nextRoutineId, "morning_routine", "wake preview should plan Morning Routine next");
  assertEqual(snapshot.rate, 60, "wake preview should run one simulated minute per wall second");
}

function testWakePreviewCoordinatesSemanticProgressAndVisualFences() {
  const source = createSource();
  const runtime = createCoreDayWakePreview({ sourceNow: source.now });
  let snapshot = runtime.advance();
  assertEqual(snapshot.semantic.routineId, "sleep_block", "preview should begin in the semantic Sleep Block");
  assertEqual(snapshot.semantic.activityId, "sleeping", "preview should expose Sleeping as an Activity");

  source.advanceBy(5000);
  snapshot = runtime.advance();
  assertEqual(snapshot.semantic.activityId, "waking_up", "the Morning Routine should start Waking Up");
  assertEqual(snapshot.semantic.phaseId, "stirring", "Waking Up should begin in Stirring");

  source.advanceBy(1500);
  snapshot = runtime.advance();
  assertEqual(snapshot.semantic.previewTimePaused, true, "semantic time should pause behind the Stirring fence");
  assertEqual(snapshot.clockPaused, true, "Core Day should apply the preview clock pause");

  source.advanceBy(1200);
  snapshot = runtime.advance();
  assertEqual(snapshot.semantic.phaseId, "rising", "three Fidget loops should enter Rising");
  assertEqual(snapshot.semantic.animationId, "GetUp", "Rising should present GetUp");

  source.advanceBy(900);
  snapshot = runtime.advance();
  assertEqual(snapshot.semantic.phaseId, "settling", "one GetUp cycle should enter Settling");
  assertEqual(snapshot.clockPaused, false, "Settling should resume semantic preview time");

  source.advanceBy(1500);
  runtime.advance();
  source.advanceBy(750);
  snapshot = runtime.advance();
  assertEqual(snapshot.status, "completed", "the loop-fenced wake preview should complete");
  assertEqual(snapshot.outcome, "preview_scope_complete", "completion should remain explicitly partial");
  assertEqual(snapshot.semantic.presentationElapsedMs, 5850, "semantic wake presentation should last 5.85 seconds");
}

function testMorningBrushPreviewExtendsWakeIntoBrushingAndCompletesTruthfully() {
  const source = createSource();
  const runtime = createCoreDayMorningBrushPreview({ sourceNow: source.now });
  runtime.advance();

  for (const deltaMs of [5000, 1500, 1200, 900, 1500, 750]) {
    source.advanceBy(deltaMs);
    runtime.advance();
  }
  let snapshot = runtime.getSnapshot();
  assertEqual(snapshot.semantic.activityId, "brush_teeth", "Morning Brush preview should continue into Brushing Teeth");
  assertEqual(snapshot.semantic.phaseId, "preparing", "Brushing Teeth should begin Preparing");
  const presentation = resolveCoreDayPresentation(snapshot);
  assertEqual(presentation.stateId, "Hygiene", "Brushing Teeth should use a held Hygiene presentation state");
  assertEqual(presentation.visualOverrides.clip, "IdleReady", "Settle At Sink should use its declared placeholder clip");
  assertEqual(
    presentation.visualOverrides.overlay,
    "hygieneStationPlaceholder",
    "Brushing Teeth should activate the reversible station vignette"
  );
  assert(
    presentation.visualOverrides.label.includes("placeholder"),
    "Brushing Teeth presentation should label placeholder art honestly"
  );

  for (const deltaMs of [250, 3125, 3375, 1000, 3500, 3375, 4500, 250, 3125, 3600, 3375]) {
    source.advanceBy(deltaMs);
    snapshot = runtime.advance();
  }

  assertEqual(snapshot.status, "completed", "Morning Brush preview should complete after all required Behaviors");
  assertEqual(snapshot.outcome, "preview_scope_complete", "Morning Brush completion should remain explicitly partial");
  assertEqual(snapshot.semantic.presentationElapsedMs, 29475, "Brushing Teeth should present for 29.475 seconds");
  assertEqual(snapshot.semantic.stationActive, false, "terminal snapshot should clear the station");
  assertEqual(snapshot.semantic.nextLabel, "Getting Dressed not in this run -> Ambient", "terminal should name the unimplemented next Activity");
  assertEqual(source.now(), 41325, "full preview should add 40.325 seconds to the injected source start");
}

function testMorningDressPreviewExtendsTheAcceptedMorningAndCompletesTruthfully() {
  const source = createSource();
  const runtime = createCoreDayMorningDressPreview({ sourceNow: source.now });
  runtime.advance();

  for (const deltaMs of [5000, 1500, 1200, 900, 1500, 750]) {
    source.advanceBy(deltaMs);
    runtime.advance();
  }
  for (const deltaMs of [250, 3125, 3375, 1000, 3500, 3375, 4500, 250, 3125, 3600, 3375]) {
    source.advanceBy(deltaMs);
    runtime.advance();
  }

  let snapshot = runtime.getSnapshot();
  assertEqual(snapshot.semantic.activityId, "get_dressed", "Morning Dress preview should continue into Getting Dressed");
  assertEqual(snapshot.semantic.phaseId, "preparing", "Getting Dressed should begin Preparing");
  const presentation = resolveCoreDayPresentation(snapshot);
  assertEqual(presentation.stateId, "Dressing", "Getting Dressed should use a held Dressing presentation state");
  assertEqual(presentation.visualOverrides.clip, "IdleReady", "Settle At Wardrobe should use its declared placeholder clip");
  assertEqual(
    presentation.visualOverrides.overlay,
    "wardrobeStationPlaceholder",
    "Getting Dressed should activate the reversible wardrobe vignette"
  );
  assertEqual(
    presentation.context.coreDayOutfitChangeState,
    "placeholder_only",
    "presentation context should expose that no real outfit changed"
  );

  for (const deltaMs of [500, 2875, 3600, 1500, 1875, 4500, 3375, 500, 3100, 3375, 3375]) {
    source.advanceBy(deltaMs);
    snapshot = runtime.advance();
  }

  assertEqual(snapshot.status, "completed", "Morning Dress preview should complete after every required Behavior");
  assertEqual(snapshot.outcome, "morning_routine_preview_complete", "completion should name the placeholder Morning Routine boundary");
  assertEqual(snapshot.semantic.presentationElapsedMs, 28575, "Getting Dressed should present for 28.575 seconds");
  assertEqual(snapshot.semantic.stationActive, false, "terminal snapshot should remove the wardrobe vignette");
  assertEqual(snapshot.semantic.clothingPixelsChanged, false, "terminal snapshot must preserve unchanged clothing pixels");
  assertEqual(snapshot.semantic.persistence, "none", "terminal snapshot must preserve zero wardrobe persistence");
  assertEqual(snapshot.semantic.nextLabel, "Breakfast not in this run -> Ambient", "terminal should name unavailable Breakfast");
  assertEqual(source.now(), 69900, "full preview should add 68.9 seconds to the injected source start");
}

function testWakePreviewCompletesInOrder() {
  const source = createSource();
  const runtime = createCoreDayWakePreview({ sourceNow: source.now });
  runtime.advance();

  source.advanceBy(5000);
  runtime.advance();
  source.advanceBy(1500);
  runtime.advance();
  source.advanceBy(1200);
  runtime.advance();
  source.advanceBy(900);
  runtime.advance();
  source.advanceBy(1500);
  runtime.advance();
  source.advanceBy(750);
  const completed = runtime.advance();
  assertEqual(completed.status, "completed", "wake preview should complete after semantic and visual fences");
  assertEqual(completed.currentRoutineId, null, "completed preview should have no active routine");
  assertEqual(completed.revision, 5, "every owner-visible semantic transition should advance revision");
  assert(
    completed.transitions.map((entry) => entry.toRoutineId).join(",") ===
      "sleep_block,morning_routine,morning_routine,morning_routine,",
    "wake preview semantic transition history should remain ordered"
  );
}

function testWakePreviewCancelsWithoutFurtherTransitions() {
  const source = createSource();
  const runtime = createCoreDayWakePreview({ sourceNow: source.now });
  runtime.advance();

  const cancelled = runtime.cancel("manual_stop");
  assertEqual(cancelled.status, "cancelled", "cancel should terminate the wake preview");
  assertEqual(cancelled.currentRoutineId, null, "cancelled preview should clear the active routine");
  assertEqual(cancelled.cancelReason, "manual_stop", "cancel reason should remain observable");

  source.advanceBy(12000);
  assertEqual(
    JSON.stringify(runtime.advance()),
    JSON.stringify(cancelled),
    "cancelled preview should not resume on later ticks"
  );
}

function testWakePreviewMapsRoutinesToVisibleStates() {
  const source = createSource();
  const runtime = createCoreDayWakePreview({ sourceNow: source.now });
  const sleepPresentation = resolveCoreDayPresentation(runtime.advance());

  assertEqual(sleepPresentation.stateId, "Sleep", "sleep routine should activate the visible Sleep state");
  assertEqual(sleepPresentation.holdUntilReactivated, true, "sleep should remain parked until wake time");
  assertEqual(sleepPresentation.visualOverrides.clip, "Sleep", "sleep routine should use the Sleep clip");
  assertEqual(sleepPresentation.visualOverrides.overlay, "sleepZ", "sleep routine should show sleepZ");

  source.advanceBy(5000);
  const wakePresentation = resolveCoreDayPresentation(runtime.advance());
  assertEqual(
    wakePresentation.stateId,
    "WakeUp",
    "Waking Up Behaviors should activate the held WakeUp presentation state"
  );
  assertEqual(
    wakePresentation.visualOverrides.clip,
    "Fidget",
    "Stir Awake should explicitly present Fidget"
  );
  assertEqual(
    wakePresentation.holdUntilReactivated,
    true,
    "semantic Behavior revisions should own held WakeUp presentation"
  );
  assertEqual(
    wakePresentation.context.coreDayLabel,
    "Morning Routine",
    "visible state context should expose the current routine label"
  );
}

function testStatusCardRendersTruthfulEventDrivenNow() {
  const source = fs.readFileSync(
    path.join(__dirname, "..", "inventory-shell-renderer.js"),
    "utf8"
  );
  assert(
    source.includes("function buildCoreDayNowCard"),
    "Status should render a dedicated semantic Now card"
  );
  assert(
    ["Routine", "Activity", "Phase", "Behavior", "Animation", "Timing", "Next"].every(
      (label) => source.includes(`label: "${label}"`)
    ),
    "Now should render the exact seven-row semantic hierarchy"
  );
  assert(
    source.includes('"Developer Behavior"'),
    "roam/watch diagnostics should be clearly titled Developer Behavior"
  );
  assert(
    !source.includes('"Behavior Runtime"'),
    "Status should not retain either ambiguous Behavior Runtime heading"
  );
  assert(
    source.includes("coreDay: normalizeCoreDaySnapshot(payload?.coreDay)"),
    "pet:shell-state normalization should carry Core Day semantics into immediate render"
  );
  assert(
    source.includes("semantic.animationLabel || semantic.animationId") &&
      source.includes("Morning Brush preview complete -> Ambient") &&
      source.includes("semantic?.nextLabel || \"Ambient\""),
    "Now should label placeholder Animation honestly and preserve Morning Brush terminal truth"
  );
}

function testMainRuntimeWiresCoreDayTrayPreview() {
  const source = fs.readFileSync(path.join(__dirname, "..", "main.js"), "utf8");
  const rendererSource = fs.readFileSync(
    path.join(__dirname, "..", "renderer.js"),
    "utf8"
  );
  assert(
    source.includes('coreDayWakePreview: "core-day-wake-preview"'),
    "main shell actions should expose the Core Day wake preview"
  );
  assert(
    source.includes('coreDayMorningBrushPreview: "core-day-morning-brush-preview"'),
    "main shell actions should expose the M2-R2 Morning Brush preview"
  );
  assert(
    source.includes("function toggleCoreDayWakePreview"),
    "main runtime should own Core Day preview start/stop"
  );
  assert(
    source.includes("function toggleCoreDayMorningBrushPreview") &&
      source.includes("Core Day: Morning Brush Preview (~40s)"),
    "main runtime should own the exact Morning Brush tray start/stop path"
  );
  assert(
    source.includes("resolveCoreDayPresentation"),
    "main runtime should map scheduled routines into visible states"
  );
  assert(
    source.includes("coreDay: buildCurrentCoreDaySnapshot()"),
    "main behavior observability should include the Core Day snapshot"
  );
  assert(
    source.split("coreDay: buildCurrentCoreDaySnapshot()").length - 1 >= 2,
    "main shell-state events should carry Core Day semantics as well as developer observability"
  );
  assert(
    rendererSource.includes("hygieneStationPlaceholder") &&
      rendererSource.includes("assets/overlays/hygiene-station-placeholder.svg"),
    "renderer should register the admitted hygiene station placeholder"
  );
  assert(
    rendererSource.includes("function resolveBehaviorStateBadgeLines") &&
      rendererSource.includes("coreDayActivityLabel") &&
      rendererSource.includes("coreDayPhaseLabel") &&
      rendererSource.includes("coreDayBehaviorLabel") &&
      rendererSource.includes("coreDayPresentationNote") &&
      rendererSource.includes("const height = lines.length === 3 ? 50 : 34"),
    "renderer should project Core Day Activity, Phase/Behavior, and placeholder Animation into a three-line badge"
  );
}

function testMainRuntimeWiresTheMorningDressTrayPreview() {
  const source = fs.readFileSync(path.join(__dirname, "..", "main.js"), "utf8");
  assert(
    source.includes("createCoreDayMorningDressPreview"),
    "main should import the M2-R3 Morning Dress preview factory"
  );
  assert(
    source.includes('coreDayMorningDressPreview: "core-day-morning-dress-preview"'),
    "main shell actions should expose the Morning Dress preview"
  );
  assert(
    source.includes("function toggleCoreDayMorningDressPreview") &&
      source.includes("Core Day: Morning Dress Preview (~69s)"),
    "main should own the exact Morning Dress tray start/stop path"
  );
  assert(
    source.includes("actionId === SHELL_ACTIONS.coreDayMorningDressPreview") &&
      source.includes("toggleCoreDayMorningDressPreview();"),
    "shell action dispatch should invoke the Morning Dress preview"
  );
}

function testMorningDressPresentationResourcesResolveHonestly() {
  const rendererSource = fs.readFileSync(
    path.join(__dirname, "..", "renderer.js"),
    "utf8"
  );
  const catalog = JSON.parse(
    fs.readFileSync(path.join(__dirname, "..", "config", "state-catalog.json"), "utf8")
  );
  const dressing = catalog.states.find((state) => state.id === "Dressing");
  assert(
    rendererSource.includes("wardrobeStationPlaceholder") &&
      rendererSource.includes("assets/overlays/wardrobe-station-placeholder.svg"),
    "renderer should register the admitted wardrobe vignette"
  );
  assert(
    fs.existsSync(path.join(__dirname, "..", "assets", "overlays", "wardrobe-station-placeholder.svg")),
    "the first-party wardrobe placeholder asset should exist"
  );
  assert(dressing, "state catalog should define the held Dressing presentation state");
  assertEqual(dressing.visual.clip, "IdleReady", "Dressing should preserve the unchanged heroine body sprite");
  assertEqual(
    dressing.visual.overlay,
    "wardrobeStationPlaceholder",
    "Dressing should reference only the reversible wardrobe vignette"
  );
}

function testMorningDressStatusPreservesPlaceholderCompletionTruth() {
  const inventorySource = fs.readFileSync(
    path.join(__dirname, "..", "inventory-shell-renderer.js"),
    "utf8"
  );
  const observabilitySource = fs.readFileSync(
    path.join(__dirname, "..", "shell-observability.js"),
    "utf8"
  );
  assert(
    inventorySource.includes('coreDay.mode === "morning_dress_preview"') &&
      inventorySource.includes("Morning Routine placeholder preview complete -> Ambient") &&
      inventorySource.includes("outfit change remains placeholder"),
    "Now should report placeholder Morning Routine completion without claiming a rendered outfit"
  );
  assert(
    inventorySource.includes("outfitChangeState") &&
      inventorySource.includes("clothingPixelsChanged") &&
      inventorySource.includes("persistence"),
    "shell-state normalization should retain the dressing honesty facts"
  );
  assert(
    observabilitySource.includes("outfitChangeState") &&
      observabilitySource.includes("clothingPixelsChanged") &&
      observabilitySource.includes("persistence"),
    "developer observability should retain the dressing honesty facts"
  );
}

function testCoreDayMovementModeIsScopedToTheCurrentBehavior() {
  assert(
    typeof resolveCoreDayMovementMode === "function",
    "Core Day should expose Behavior-scoped movement authority"
  );
  assertEqual(
    resolveCoreDayMovementMode({
      status: "running",
      semantic: {
        sessionStatus: "running",
        activityId: "meal",
        behaviorId: "prepare_meal",
        animationId: "Fidget",
      },
    }),
    CORE_DAY_MOVEMENT_MODES.stationary,
    "an active meal Behavior should own stationary placement"
  );
  assertEqual(
    resolveCoreDayMovementMode({
      status: "running",
      semantic: {
        sessionStatus: "routine_complete_hold",
        activityId: "meal",
        behaviorId: "clean_up_meal",
        animationId: null,
      },
    }),
    CORE_DAY_MOVEMENT_MODES.ambient,
    "an inter-Activity hold should release stationary placement"
  );
  assertEqual(
    resolveCoreDayMovementMode({ status: "completed", semantic: null }),
    CORE_DAY_MOVEMENT_MODES.ambient,
    "terminal Core Day state should preserve Ambient autonomy"
  );
}

function assertCoreDayMovementMatchesSemantic(snapshot, mealSamples = null) {
  const movementMode = resolveCoreDayMovementMode(snapshot);
  if (snapshot?.semantic?.sessionStatus === "running") {
    assertEqual(
      movementMode,
      CORE_DAY_MOVEMENT_MODES.stationary,
      `${snapshot.semantic.activityLabel} should own stationary placement while active`
    );
    if (mealSamples && snapshot.semantic.mealVariant) {
      mealSamples.add(`${snapshot.semantic.mealVariant}:${snapshot.semantic.activityId}`);
    }
    return;
  }
  assertEqual(
    movementMode,
    CORE_DAY_MOVEMENT_MODES.ambient,
    "inter-Activity and terminal snapshots should release Ambient autonomy"
  );
}

function testFullDaySkeletonTraversesEveryAnchorAndEntersFinalSleep() {
  const source = createSource();
  const runtime = createCoreDayFullDaySkeletonPreview({ sourceNow: source.now });
  const entered = [];
  let snapshot = runtime.advance();
  assertEqual(snapshot.mode, "full_day_skeleton_preview", "full-day factory should expose its exact mode");
  assertEqual(snapshot.anchorPositionLabel, "Prelude", "accepted Sleep lead-in should remain a Prelude");

  source.advanceBy(5000);
  snapshot = runtime.advance();
  entered.push(snapshot.currentAnchorLabel);

  for (const deltaMs of [1500, 1200, 900, 1500, 750]) {
    source.advanceBy(deltaMs);
    runtime.advance();
  }
  for (const deltaMs of [250, 3125, 3375, 1000, 3500, 3375, 4500, 250, 3125, 3600, 3375]) {
    source.advanceBy(deltaMs);
    runtime.advance();
  }
  for (const deltaMs of [500, 2875, 3600, 1500, 1875, 4500, 3375, 500, 3100, 3375, 3375]) {
    source.advanceBy(deltaMs);
    snapshot = runtime.advance();
  }
  assertEqual(snapshot.semantic.sessionStatus, "routine_complete_hold", "Morning should wait at the Breakfast boundary");

  snapshot = runtime.advance();
  entered.push(snapshot.currentAnchorLabel);
  for (const deltaMs of [3600, 5625, 3600]) {
    source.advanceBy(deltaMs);
    snapshot = runtime.advance();
  }
  assertEqual(snapshot.semantic.sessionStatus, "routine_complete_hold", "Breakfast should finish before the hobby boundary");

  snapshot = runtime.advance();
  entered.push(snapshot.currentAnchorLabel);
  source.advanceBy(6750);
  snapshot = runtime.advance();
  assertEqual(snapshot.semantic.confirmationFenceComplete, true, "Reading should reach its visible sustained fence");

  snapshot = runtime.advance();
  entered.push(snapshot.currentAnchorLabel);
  for (const deltaMs of [3600, 5625, 3600]) {
    source.advanceBy(deltaMs);
    runtime.advance();
  }

  snapshot = runtime.advance();
  entered.push(snapshot.currentAnchorLabel);
  source.advanceBy(6750);
  runtime.advance();

  snapshot = runtime.advance();
  entered.push(snapshot.currentAnchorLabel);
  for (const deltaMs of [3600, 5625, 3600]) {
    source.advanceBy(deltaMs);
    runtime.advance();
  }

  snapshot = runtime.advance();
  entered.push(snapshot.currentAnchorLabel);
  source.advanceBy(6750);
  runtime.advance();

  snapshot = runtime.advance();
  entered.push(snapshot.currentAnchorLabel);
  for (const deltaMs of [3600, 3600, 3375]) {
    source.advanceBy(deltaMs);
    runtime.advance();
  }

  snapshot = runtime.advance();
  entered.push(snapshot.currentAnchorLabel);
  assertEqual(snapshot.currentRoutineLabel, "Sleep Block", "anchor 9 should make Sleep Block the actual current Routine");
  assertEqual(snapshot.semantic.routineLabel, "Sleep Block", "final Sleep semantics should name the owning Routine truthfully");
  assertEqual(snapshot.semantic.activityId, "sleeping", "anchor 9 should make Sleeping actually current");
  assertEqual(snapshot.semantic.behaviorId, "sleep", "anchor 9 should make Sleep Behavior actually current");

  source.advanceBy(5000);
  snapshot = runtime.advance();
  assertEqual(snapshot.status, "completed", "seven visible Sleep loops should complete the full-day preview");
  assertEqual(snapshot.outcome, "full_day_skeleton_preview_complete", "full day should end only after final Sleep entry");
  assertEqual(snapshot.semantic.finalSleepEntered, true, "terminal snapshot should preserve final-Sleep truth");
  assertEqual(
    entered.join(" -> "),
    "Morning Routine -> Breakfast -> Morning Hobby/Work -> Lunch -> Afternoon Hobby/Rest -> Dinner -> Evening Leisure -> Wind-Down -> Sleep",
    "every named anchor should become current exactly once and in order"
  );
  assertEqual(source.now(), 144200, "the injected source should advance exactly 143.2 seconds");
}

function testFullDayMovementModeFollowsEveryRealSemanticRevision() {
  const source = createSource();
  const runtime = createCoreDayFullDaySkeletonPreview({ sourceNow: source.now });
  const mealSamples = new Set();
  const advance = (deltaMs = 0) => {
    if (deltaMs > 0) source.advanceBy(deltaMs);
    const snapshot = runtime.advance();
    assertCoreDayMovementMatchesSemantic(snapshot, mealSamples);
    return snapshot;
  };

  advance();
  advance(5000);
  for (const deltaMs of [1500, 1200, 900, 1500, 750]) advance(deltaMs);
  for (const deltaMs of [250, 3125, 3375, 1000, 3500, 3375, 4500, 250, 3125, 3600, 3375]) {
    advance(deltaMs);
  }
  for (const deltaMs of [500, 2875, 3600, 1500, 1875, 4500, 3375, 500, 3100, 3375, 3375]) {
    advance(deltaMs);
  }
  advance();
  for (const deltaMs of [3600, 5625, 3600]) advance(deltaMs);
  advance();
  advance(6750);
  advance();
  for (const deltaMs of [3600, 5625, 3600]) advance(deltaMs);
  advance();
  advance(6750);
  advance();
  for (const deltaMs of [3600, 5625, 3600]) advance(deltaMs);
  advance();
  advance(6750);
  advance();
  for (const deltaMs of [3600, 3600, 3375]) advance(deltaMs);
  advance();
  const terminal = advance(5000);

  assertEqual(terminal.status, "completed", "movement traversal should reach the accepted terminal");
  assertEqual(
    [...mealSamples].sort().join(" | "),
    [
      "breakfast:clean_up",
      "breakfast:eat_breakfast",
      "breakfast:prepare_breakfast",
      "dinner:clean_up",
      "dinner:eat_dinner",
      "dinner:prepare_dinner",
      "lunch:clean_up",
      "lunch:eat_lunch",
      "lunch:prepare_lunch",
    ].join(" | "),
    "all nine real meal steps should hold stationary placement by semantic identity"
  );
}

function testFullDaySkeletonCancellationClearsLunchAndFreshRestartStartsAtPrelude() {
  const source = createSource();
  const runtime = createCoreDayFullDaySkeletonPreview({ sourceNow: source.now });
  runtime.advance();
  source.advanceBy(5000);
  runtime.advance();
  for (const deltaMs of [1500, 1200, 900, 1500, 750]) {
    source.advanceBy(deltaMs);
    runtime.advance();
  }
  for (const deltaMs of [250, 3125, 3375, 1000, 3500, 3375, 4500, 250, 3125, 3600, 3375]) {
    source.advanceBy(deltaMs);
    runtime.advance();
  }
  for (const deltaMs of [500, 2875, 3600, 1500, 1875, 4500, 3375, 500, 3100, 3375, 3375]) {
    source.advanceBy(deltaMs);
    runtime.advance();
  }
  runtime.advance();
  for (const deltaMs of [3600, 5625, 3600]) {
    source.advanceBy(deltaMs);
    runtime.advance();
  }
  runtime.advance();
  source.advanceBy(6750);
  runtime.advance();
  let snapshot = runtime.advance();
  source.advanceBy(3600);
  snapshot = runtime.advance();
  assertEqual(snapshot.currentAnchorLabel, "Lunch", "fixture should reach Lunch before cancellation");
  assertEqual(snapshot.semantic.activityLabel, "Eat Lunch", "cancellation fixture should stop during Eat Lunch");
  assertEqual(snapshot.semantic.overlayId, "mealActivityPlaceholder", "meal cue should be active before stop");

  snapshot = runtime.cancel("manual_stop");
  assertEqual(snapshot.status, "cancelled", "stop should emit one cancelled terminal");
  assertEqual(
    resolveCoreDayMovementMode(snapshot),
    CORE_DAY_MOVEMENT_MODES.ambient,
    "stop should release stationary Behavior ownership immediately"
  );
  assertEqual(snapshot.currentRoutineId, null, "stop should clear current Routine authority");
  assertEqual(snapshot.currentAnchorLabel, null, "stop should clear current anchor authority");
  assertEqual(snapshot.anchorNumber, null, "stop should clear the anchor counter");
  assertEqual(snapshot.anchorPositionLabel, null, "stop should clear Anchor N/9 presentation");
  assertEqual(snapshot.semantic.activityId, null, "stop should clear Activity authority");
  assertEqual(snapshot.semantic.overlayId, null, "stop should clear the meal cue immediately");
  const transitionCount = snapshot.transitions.length;
  source.advanceBy(3600000);
  snapshot = runtime.advance();
  assertEqual(snapshot.transitions.length, transitionCount, "cancelled preview should emit no late transitions");
  assertEqual(
    snapshot.transitions.some((transition) => transition.toRoutineId === "dinner"),
    false,
    "cancelled Lunch should never leak into Dinner"
  );

  const restartedSource = createSource();
  const restarted = createCoreDayFullDaySkeletonPreview({ sourceNow: restartedSource.now });
  snapshot = restarted.advance();
  assertEqual(snapshot.anchorPositionLabel, "Prelude", "fresh restart should begin at the accepted Sleep Prelude");
  assertEqual(
    resolveCoreDayMovementMode(snapshot),
    CORE_DAY_MOVEMENT_MODES.stationary,
    "fresh restart should acquire only the Prelude Sleep Behavior's stationary placement"
  );
  assertEqual(snapshot.semantic.activityId, "sleeping", "fresh restart should begin with Sleeping");
  assertEqual(snapshot.semantic.presentationElapsedMs, 0, "fresh restart should carry zero prior presentation time");
  assertEqual(snapshot.transitions.length, 1, "fresh restart should carry zero prior transition history");
}

function testFullDayPresentationUsesSemanticStateAndMealCue() {
  const presentation = resolveCoreDayPresentation({
    status: "running",
    mode: "full_day_skeleton_preview",
    currentRoutineLabel: "Breakfast",
    nextRoutineLabel: "Morning Hobby/Work",
    anchorNumber: 2,
    anchorCount: 9,
    anchorPositionLabel: "Anchor 2/9",
    anchorAdvanceReason: "preview anchor advance",
    semantic: {
      sessionStatus: "running",
      fullDayActivity: true,
      routineId: "breakfast",
      routineLabel: "Breakfast",
      activityId: "prepare_breakfast",
      activityLabel: "Prepare Breakfast",
      phaseId: "preparing",
      phaseLabel: "Preparing",
      behaviorId: "prepare_breakfast",
      behaviorLabel: "Prepare Breakfast",
      animationId: "Fidget",
      animationLabel: "Fidget (placeholder for meal activity)",
      presentationStateId: "Idle",
      overlayId: "mealActivityPlaceholder",
      mealVariant: "breakfast",
      presentationNote: "MEAL PLACEHOLDER; no food, inventory, kitchen, table, or persistent prop",
    },
  });
  assertEqual(presentation.stateId, "Idle", "meal presentation should use its admitted held Idle state");
  assertEqual(
    presentation.movementMode,
    CORE_DAY_MOVEMENT_MODES.stationary,
    "meal presentation should retain stationary Behavior authority despite reusing Idle"
  );
  assertEqual(
    presentation.visualOverrides.overlay,
    "mealActivityPlaceholder",
    "meal presentation should resolve the exact reversible cue"
  );
  assertEqual(presentation.visualOverrides.clip, "Fidget", "meal presentation should use Behavior-level clip authority");
  assertEqual(presentation.context.coreDayMealVariant, "breakfast", "presentation context should preserve meal variant truth");
  assertEqual(presentation.context.coreDayAnchorPosition, "Anchor 2/9", "presentation context should preserve anchor position");
  assertEqual(
    presentation.context.coreDayAnchorAdvanceReason,
    "preview anchor advance",
    "presentation context should preserve the scheduler-owned jump reason"
  );
}

function testFullDayMealCueIsRegisteredByRendererAndCatalog() {
  const rendererSource = fs.readFileSync(path.join(__dirname, "..", "renderer.js"), "utf8");
  const catalog = JSON.parse(
    fs.readFileSync(path.join(__dirname, "..", "config", "state-catalog.json"), "utf8")
  );
  assert(
    rendererSource.includes("mealActivityPlaceholder") &&
      rendererSource.includes("assets/overlays/meal-activity-placeholder.svg"),
    "renderer should register the admitted meal Activity cue"
  );
  assert(
    catalog.supportedOverlays.includes("mealActivityPlaceholder"),
    "state catalog should admit the exact meal Activity cue"
  );
}

function testMainRuntimeWiresTheFullDaySkeletonTrayPreview() {
  const source = fs.readFileSync(path.join(__dirname, "..", "main.js"), "utf8");
  assert(
    source.includes("createCoreDayFullDaySkeletonPreview"),
    "main should import the M2-R4 full-day factory"
  );
  assert(
    source.includes('coreDayFullDaySkeletonPreview: "core-day-full-day-skeleton-preview"'),
    "main shell actions should expose the full-day skeleton preview"
  );
  assert(
    source.includes("function toggleCoreDayFullDaySkeletonPreview") &&
      source.includes("Core Day: Full-Day Skeleton Preview (~2m23s)") &&
      source.includes("Stop Core Day: Full-Day Skeleton Preview"),
    "main should own the exact full-day tray start/stop path"
  );
  assert(
    source.includes("actionId === SHELL_ACTIONS.coreDayFullDaySkeletonPreview") &&
      source.includes("toggleCoreDayFullDaySkeletonPreview();"),
    "shell action dispatch should invoke the full-day skeleton preview"
  );
}

function testFullDayNowCardAndBadgeRemainTruthful() {
  const statusSource = fs.readFileSync(
    path.join(__dirname, "..", "inventory-shell-renderer.js"),
    "utf8"
  );
  const rendererSource = fs.readFileSync(path.join(__dirname, "..", "renderer.js"), "utf8");
  assert(
    statusSource.includes("anchorPositionLabel") &&
      statusSource.includes("anchorAdvanceReason") &&
      statusSource.includes("mealVariant") &&
      statusSource.includes("confirmationFenceComplete") &&
      statusSource.includes("finalSleepEntered"),
    "Status normalization should preserve all admitted full-day truth fields"
  );
  assert(
    statusSource.includes('semantic?.sessionStatus === "routine_complete_hold"') &&
      statusSource.includes("preview anchor advance") &&
      statusSource.includes("coreDay.anchorPositionLabel") &&
      statusSource.includes("`${coreDay.rate || 0}x preview`"),
    "Now Timing should keep holds visible and report Anchor N/9, preview rate, and jump reason"
  );
  assert(
    statusSource.includes("Full-Day Skeleton preview complete -> Ambient") &&
      statusSource.includes("final Sleep entered") &&
      statusSource.includes("meal/activity/outfit art remains placeholder"),
    "full-day terminal Status should state actual Sleep entry and remaining placeholder debt"
  );
  assert(
    rendererSource.includes("local schedule placeholder"),
    "Reading and Listening badges should label schedule-only placeholder truth without media titles"
  );
}

function testRoutineCompleteHoldKeepsTruthfulContextAndAmbientMovement() {
  const presentation = resolveCoreDayPresentation({
    status: "running",
    mode: "full_day_skeleton_preview",
    nextRoutineLabel: "Morning Hobby/Work",
    anchorNumber: 2,
    anchorCount: 9,
    anchorPositionLabel: "Anchor 2/9",
    anchorAdvanceReason: null,
    semantic: {
      sessionStatus: "routine_complete_hold",
      routineId: "breakfast",
      routineLabel: "Breakfast",
      activityId: "meal",
      activityLabel: "Breakfast",
      phaseId: "finishing",
      phaseLabel: "Finishing",
      behaviorId: "clean_up_meal",
      behaviorLabel: "Clean Up Breakfast",
      animationId: null,
      overlayId: null,
      targetId: null,
      targetLabel: null,
      presentationNote: "meal/activity art remains placeholder",
    },
  });
  assert(presentation, "Routine-complete hold should resolve a truthful transition presentation");
  assertEqual(
    presentation.movementMode,
    CORE_DAY_MOVEMENT_MODES.ambient,
    "Routine-complete hold should release stationary placement"
  );
  assertEqual(presentation.visualOverrides.overlay, null, "Routine-complete hold should clear the departing cue");
  assertEqual(
    presentation.context.coreDayActivityLabel,
    "Breakfast",
    "Routine-complete hold should retain Activity truth instead of blank Ambient context"
  );
  assertEqual(
    presentation.context.coreDayBehaviorLabel,
    "Clean Up Breakfast",
    "Routine-complete hold should retain the completed Behavior truth"
  );
}

function testMainClearsSessionPresentationAtRoutineCompleteHold() {
  const source = fs.readFileSync(path.join(__dirname, "..", "main.js"), "utf8");
  assert(
    source.includes("const presentation = resolveCoreDayPresentation(snapshot)") &&
      source.includes("context: presentation.context") &&
      !source.includes('else if (snapshot.semantic?.sessionStatus === "routine_complete_hold"'),
    "main should consume the truthful Routine-complete presentation without an empty-context fallback"
  );
}

function testMainScopesAutonomousRoamToTheCurrentCoreDayBehavior() {
  const source = fs.readFileSync(path.join(__dirname, "..", "main.js"), "utf8");
  const roamGateStart = source.indexOf("function shouldRoamAutonomously()");
  const roamGateEnd = source.indexOf("\nfunction stepRoam()", roamGateStart);
  const roamGateSource = source.slice(roamGateStart, roamGateEnd);
  assert(
    source.includes("CORE_DAY_MOVEMENT_MODES") &&
      source.includes("resolveCoreDayMovementMode") &&
      source.includes("let coreDayMovementMode = CORE_DAY_MOVEMENT_MODES.ambient"),
    "main should track the current Core Day Behavior movement mode"
  );
  assert(
    source.includes("coreDayMovementMode = resolveCoreDayMovementMode(snapshot)") &&
      source.includes("coreDayMovementMode === CORE_DAY_MOVEMENT_MODES.stationary") &&
      source.includes("cancelRoamMotion();"),
    "entering a stationary Core Day Behavior should cancel active autonomous movement"
  );
  assert(
    roamGateSource.includes("coreDayMovementMode === CORE_DAY_MOVEMENT_MODES.stationary") &&
      !roamGateSource.includes('latestCoreDaySnapshot?.status === "running"'),
    "autonomous roam should refuse only stationary Behaviors, never the whole running Core Day"
  );
}

function testFullDayPolicyAndAcceptanceLanesAreRepositoryWired() {
  const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "package.json"), "utf8"));
  const acceptanceSource = fs.readFileSync(
    path.join(__dirname, "run-acceptance-matrix.js"),
    "utf8"
  );
  assert(
    packageJson.scripts["check:syntax"].includes("node --check core-day-full-day-policy.js") &&
      packageJson.scripts["check:syntax"].includes("node --check scripts/check-core-day-full-day-policy.js"),
    "syntax lane should include the full-day policy and its deterministic check"
  );
  assert(
    packageJson.scripts["check:contracts"].includes("node scripts/check-core-day-full-day-policy.js"),
    "contract lane should execute the full-day policy check"
  );
  assert(
    acceptanceSource.includes('id: "M2-R4-full-day-skeleton-preview"') &&
      acceptanceSource.includes("all nine anchors") &&
      acceptanceSource.includes("final Sleep"),
    "acceptance matrix should carry an explicit M2-R4 full-day lane"
  );
}

function run({ quiet = false } = {}) {
  testCoreDayMovementModeIsScopedToTheCurrentBehavior();
  testFullDaySkeletonTraversesEveryAnchorAndEntersFinalSleep();
  testFullDayMovementModeFollowsEveryRealSemanticRevision();
  testFullDaySkeletonCancellationClearsLunchAndFreshRestartStartsAtPrelude();
  testFullDayPresentationUsesSemanticStateAndMealCue();
  testFullDayMealCueIsRegisteredByRendererAndCatalog();
  testMainRuntimeWiresTheFullDaySkeletonTrayPreview();
  testFullDayNowCardAndBadgeRemainTruthful();
  testRoutineCompleteHoldKeepsTruthfulContextAndAmbientMovement();
  testMainClearsSessionPresentationAtRoutineCompleteHold();
  testMainScopesAutonomousRoamToTheCurrentCoreDayBehavior();
  testFullDayPolicyAndAcceptanceLanesAreRepositoryWired();
  testWakePreviewStartsInScheduledSleep();
  testWakePreviewCoordinatesSemanticProgressAndVisualFences();
  testMorningBrushPreviewExtendsWakeIntoBrushingAndCompletesTruthfully();
  testMorningDressPreviewExtendsTheAcceptedMorningAndCompletesTruthfully();
  testWakePreviewCompletesInOrder();
  testWakePreviewCancelsWithoutFurtherTransitions();
  testWakePreviewMapsRoutinesToVisibleStates();
  testStatusCardRendersTruthfulEventDrivenNow();
  testMainRuntimeWiresCoreDayTrayPreview();
  testMainRuntimeWiresTheMorningDressTrayPreview();
  testMorningDressPresentationResourcesResolveHonestly();
  testMorningDressStatusPreservesPlaceholderCompletionTruth();
  if (!quiet) {
    console.log("[core-day-runtime] checks passed");
  }
}

if (require.main === module) {
  try {
    run();
  } catch (error) {
    console.error(`[core-day-runtime] ${error.message}`);
    process.exit(1);
  }
}

module.exports = {
  run,
};
