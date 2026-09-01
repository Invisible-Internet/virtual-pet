"use strict";

const {
  createCoreDayActivityRuntime,
  loadMorningDressPreviewConfig,
  loadMorningBrushPreviewConfig,
  normalizeMorningDressPreviewConfig,
  normalizeMorningBrushPreviewConfig,
} = require("../core-day-activity-runtime");
const { loadFullDaySkeletonPreviewConfig } = require("../core-day-full-day-policy");

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message} (expected "${expected}", got "${actual}")`);
  }
}

function assertThrows(callback, expectedText, message) {
  let caught = null;
  try {
    callback();
  } catch (error) {
    caught = error;
  }
  if (!caught || !String(caught.message || caught).includes(expectedText)) {
    throw new Error(`${message} (expected error containing "${expectedText}")`);
  }
}

function testMorningBrushConfigDefinesTheApprovedGraph() {
  const config = loadMorningBrushPreviewConfig();
  assertEqual(config.activityId, "brush_teeth", "config should define the Brushing Teeth Activity");
  assertEqual(config.semanticTargetMs, 90000, "Brushing Teeth should own a 90-second semantic target");
  assertEqual(
    config.phases.map((phase) => phase.phaseId).join(","),
    "preparing,engaged,finishing",
    "config should preserve the approved Activity Phase order"
  );
  assertEqual(
    config.phases[1].behaviors.map((behavior) => behavior.behaviorId).join(","),
    "brush_teeth_a,rinse,brush_teeth_b",
    "Engaged should require two stable brush blocks around one rinse"
  );
  assertEqual(config.overlayId, "hygieneStationPlaceholder", "config should name the reversible station overlay");
  assertEqual(
    config.phases.flatMap((phase) => phase.behaviors.map((behavior) => behavior.requiredLoops)).join(","),
    "3,3,5,3,5,3,4,3",
    "Morning Brush config should preserve the owner-readable correction cadence"
  );
}

function testMorningDressConfigDefinesTheApprovedPlaceholderGraph() {
  const config = loadMorningDressPreviewConfig();
  assertEqual(config.activityId, "get_dressed", "config should define the Getting Dressed Activity");
  assertEqual(config.semanticTargetMs, 150000, "Getting Dressed should own a 150-second semantic target");
  assertEqual(
    config.phases.map((phase) => phase.phaseId).join(","),
    "preparing,changing,finishing",
    "config should preserve the approved Getting Dressed Phase order"
  );
  assertEqual(
    config.phases.flatMap((phase) => phase.behaviors.map((behavior) => behavior.behaviorId)).join(","),
    "settle_at_wardrobe,choose_day_outfit,step_to_changing_spot,change_clothes,step_out_ready,check_fit,fold_sleepwear,ready_for_breakfast",
    "config should preserve every required dressing Behavior in order"
  );
  assertEqual(
    config.phases.flatMap((phase) => phase.behaviors.map((behavior) => behavior.requiredLoops)).join(","),
    "3,4,3,5,3,4,3,3",
    "Getting Dressed should preserve the owner-readable placeholder cadence"
  );
  assertEqual(config.overlayId, "wardrobeStationPlaceholder", "config should name the reversible wardrobe vignette");
  assertEqual(config.outfitChangeState, "placeholder_only", "config should expose the no-real-outfit boundary");
  assertEqual(config.clothingPixelsChanged, false, "config must say clothing pixels remain unchanged");
  assertEqual(config.persistence, "none", "config must prohibit wardrobe/profile persistence");

  const invalid = { ...config, clothingPixelsChanged: true };
  assertThrows(
    () => normalizeMorningDressPreviewConfig(invalid),
    "clothingPixelsChanged",
    "a dressing placeholder must reject claims that clothing pixels changed"
  );
}

function testSleepExposesTheCanonicalSemanticChain() {
  const runtime = createCoreDayActivityRuntime({
    mode: "preview",
    rate: 60,
    animationFacts: {
      Sleep: { frameCount: 10, fps: 14 },
      Fidget: { frameCount: 9, fps: 10 },
      GetUp: { frameCount: 9, fps: 10 },
      IdleReady: { frameCount: 9, fps: 8 },
    },
  });

  const snapshot = runtime.startSleep({
    simulatedTimeMs: 1000,
    presentationTimeMs: 2000,
  });

  assertEqual(snapshot.routineId, "sleep_block", "Sleep should belong to the Sleep Block Routine");
  assertEqual(snapshot.activityId, "sleeping", "Sleep should expose the Sleeping Activity");
  assertEqual(snapshot.phaseId, "sustained", "Sleep should expose a sustained Phase");
  assertEqual(snapshot.behaviorId, "sleep", "Sleep should expose the Sleep Behavior");
  assertEqual(snapshot.animationId, "Sleep", "Sleep should expose its Animation");
  assertEqual(snapshot.heldCondition, "routine_boundary", "Sleep should be held by the Routine boundary");
}

function testPreviewFencesSemanticProgressAtCompleteLoops() {
  const runtime = createCoreDayActivityRuntime({
    mode: "preview",
    rate: 60,
    animationFacts: {
      Sleep: { frameCount: 10, fps: 14 },
      Fidget: { frameCount: 9, fps: 10 },
      GetUp: { frameCount: 9, fps: 10 },
      IdleReady: { frameCount: 9, fps: 8 },
    },
  });
  runtime.startWakingUp({ simulatedTimeMs: 301000, presentationTimeMs: 7000 });

  let snapshot = runtime.advance({ simulatedTimeMs: 302000, presentationTimeMs: 7900 });
  assertEqual(snapshot.phaseId, "stirring", "one Animation loop must not advance semantic Stirring");

  snapshot = runtime.advance({ simulatedTimeMs: 391000, presentationTimeMs: 8500 });
  assertEqual(snapshot.phaseId, "stirring", "Stirring should wait for its visual minimum");
  assertEqual(snapshot.previewTimePaused, true, "preview time should pause after the Stirring semantic target");
  assertEqual(snapshot.completedLoops, 1, "Stirring should expose completed loop progress");

  snapshot = runtime.advance({ simulatedTimeMs: 391000, presentationTimeMs: 9700 });
  assertEqual(snapshot.phaseId, "rising", "three Fidget loops should enter Rising");
  assertEqual(snapshot.animationId, "GetUp", "Rising should use GetUp");
  assertEqual(snapshot.previewTimePaused, true, "the zero-budget bridge should keep preview time paused");

  snapshot = runtime.advance({ simulatedTimeMs: 391000, presentationTimeMs: 10600 });
  assertEqual(snapshot.phaseId, "settling", "one complete GetUp cycle should enter Settling");
  assertEqual(snapshot.previewTimePaused, false, "Settling should resume preview semantic time");

  snapshot = runtime.advance({ simulatedTimeMs: 481000, presentationTimeMs: 12100 });
  assertEqual(snapshot.phaseId, "settling", "Settling should wait for two complete IdleReady loops");
  assertEqual(snapshot.previewTimePaused, true, "preview time should pause at the Settling semantic target");

  snapshot = runtime.advance({ simulatedTimeMs: 481000, presentationTimeMs: 12850 });
  assertEqual(snapshot.sessionStatus, "completed", "the admitted visual fence should complete the preview scope");
  assertEqual(snapshot.outcome, "preview_scope_complete", "partial preview must not claim Morning Routine completion");
  assertEqual(snapshot.presentationElapsedMs, 5850, "Waking Up should present for the derived 5.85 seconds");
}

function testNormalTimingWaitsForTheNextLoopWithoutPausingWallTime() {
  const runtime = createCoreDayActivityRuntime({
    mode: "normal",
    rate: 1,
    animationFacts: {
      Sleep: { frameCount: 10, fps: 14 },
      Fidget: { frameCount: 8, fps: 7 },
      GetUp: { frameCount: 9, fps: 10 },
      IdleReady: { frameCount: 9, fps: 8 },
    },
  });
  runtime.startWakingUp({ simulatedTimeMs: 0, presentationTimeMs: 0 });

  let snapshot = runtime.advance({ simulatedTimeMs: 90000, presentationTimeMs: 90000 });
  assertEqual(snapshot.phaseId, "stirring", "normal semantic eligibility should wait for the next full loop");
  assertEqual(snapshot.previewTimePaused, false, "normal wall time must never pause for presentation");

  snapshot = runtime.advance({ simulatedTimeMs: 90286, presentationTimeMs: 90286 });
  assertEqual(snapshot.phaseId, "rising", "normal timing should transition on the next complete loop boundary");
}

function testCancellationClearsSemanticFieldsAndCannotResume() {
  const runtime = createCoreDayActivityRuntime({
    mode: "preview",
    rate: 60,
    animationFacts: {
      Sleep: { frameCount: 10, fps: 14 },
      Fidget: { frameCount: 9, fps: 10 },
      GetUp: { frameCount: 9, fps: 10 },
      IdleReady: { frameCount: 9, fps: 8 },
    },
  });
  runtime.startWakingUp({ simulatedTimeMs: 0, presentationTimeMs: 0 });

  const cancelled = runtime.cancel("manual_stop", {
    simulatedTimeMs: 1000,
    presentationTimeMs: 100,
  });
  assertEqual(cancelled.sessionStatus, "cancelled", "cancel should terminate the semantic session");
  assertEqual(cancelled.cancelReason, "manual_stop", "cancel reason should remain observable");
  assertEqual(cancelled.activityId, null, "cancel should clear stale Activity identity");
  assertEqual(cancelled.animationId, null, "cancel should clear stale Animation identity");
  assertEqual(
    JSON.stringify(runtime.advance({ simulatedTimeMs: 999999, presentationTimeMs: 999999 })),
    JSON.stringify(cancelled),
    "cancelled semantic sessions must ignore later ticks"
  );
}

function testRejectedTimeInputCannotPartiallyMutateTheSession() {
  const runtime = createCoreDayActivityRuntime({
    mode: "preview",
    rate: 60,
    animationFacts: {
      Sleep: { frameCount: 10, fps: 14 },
      Fidget: { frameCount: 9, fps: 10 },
      GetUp: { frameCount: 9, fps: 10 },
      IdleReady: { frameCount: 9, fps: 8 },
    },
  });
  runtime.startWakingUp({ simulatedTimeMs: 1000, presentationTimeMs: 2000 });
  const before = JSON.stringify(runtime.getSnapshot());

  assertThrows(
    () => runtime.advance({ simulatedTimeMs: 999, presentationTimeMs: 2100 }),
    "cannot move backwards",
    "semantic time regressions should fail explicitly"
  );
  assertEqual(
    JSON.stringify(runtime.getSnapshot()),
    before,
    "rejected time input must leave the semantic snapshot byte-equivalent"
  );
}

function testMorningBrushRunsRequiredBehaviorsAndPhaseTargets() {
  const runtime = createCoreDayActivityRuntime({
    mode: "preview",
    rate: 60,
    animationFacts: {
      Sleep: { frameCount: 10, fps: 14 },
      Fidget: { frameCount: 9, fps: 10 },
      GetUp: { frameCount: 9, fps: 10 },
      IdleReady: { frameCount: 9, fps: 8 },
    },
    morningBrushConfig: loadMorningBrushPreviewConfig(),
  });

  let snapshot = runtime.startBrushingTeeth({ simulatedTimeMs: 0, presentationTimeMs: 0 });
  assertEqual(snapshot.phaseId, "preparing", "Brushing Teeth should start Preparing");
  assertEqual(snapshot.behaviorId, "settle_at_sink", "Preparing should settle at the target first");
  assertEqual(snapshot.stationActive, true, "the temporary station should be active during Brushing Teeth");

  snapshot = runtime.advance({ simulatedTimeMs: 15000, presentationTimeMs: 3375 });
  assertEqual(snapshot.behaviorId, "apply_toothpaste", "Preparing should require Apply Toothpaste second");
  assertEqual(snapshot.previewTimePaused, true, "preview time should stay paused while required Behaviors remain");
  assertEqual(snapshot.semanticElapsedMs, 15000, "semantic progress should remain capped at the Preparing target while fenced");

  snapshot = runtime.advance({ simulatedTimeMs: 15000, presentationTimeMs: 6750 });
  assertEqual(snapshot.phaseId, "engaged", "both Preparing Behaviors plus target time should enter Engaged");
  assertEqual(snapshot.behaviorId, "brush_teeth_a", "Engaged should begin with brush block A");
  assertEqual(snapshot.previewTimePaused, false, "new Engaged semantic time should resume");

  snapshot = runtime.advance({ simulatedTimeMs: 75000, presentationTimeMs: 11250 });
  assertEqual(snapshot.behaviorId, "rinse", "five complete Brush A loops should enter Rinse");
  snapshot = runtime.advance({ simulatedTimeMs: 75000, presentationTimeMs: 14625 });
  assertEqual(snapshot.behaviorId, "brush_teeth_b", "Rinse should return to brush block B");
  snapshot = runtime.advance({ simulatedTimeMs: 75000, presentationTimeMs: 19125 });
  assertEqual(snapshot.phaseId, "finishing", "two brush blocks and rinse should enter Finishing");
  assertEqual(snapshot.behaviorId, "final_rinse", "Finishing should require final rinse first");

  snapshot = runtime.advance({ simulatedTimeMs: 90000, presentationTimeMs: 22500 });
  assertEqual(snapshot.behaviorId, "wipe_face", "Finishing should require Wipe Face second");
  snapshot = runtime.advance({ simulatedTimeMs: 90000, presentationTimeMs: 26100 });
  assertEqual(snapshot.behaviorId, "stow_clean", "Finishing should require Stow And Clean last");
  snapshot = runtime.advance({ simulatedTimeMs: 90000, presentationTimeMs: 29475 });
  assertEqual(snapshot.sessionStatus, "completed", "all required Behaviors and targets should complete the preview scope");
  assertEqual(snapshot.presentationElapsedMs, 29475, "Brushing Teeth correction should present for 29.475 seconds");
  assertEqual(snapshot.stationActive, false, "completion should remove the temporary station");
  assertEqual(snapshot.overlayId, null, "completion should clear the placeholder overlay");
  assertEqual(snapshot.nextLabel, "Getting Dressed not in this run -> Ambient", "partial completion should remain truthful");
}

function testMorningDressRunsRequiredBehaviorsAndCompletesThePlaceholderRoutine() {
  const runtime = createCoreDayActivityRuntime({
    mode: "preview",
    rate: 60,
    animationFacts: {
      Sleep: { frameCount: 10, fps: 14 },
      Fidget: { frameCount: 9, fps: 10 },
      GetUp: { frameCount: 9, fps: 10 },
      IdleReady: { frameCount: 9, fps: 8 },
    },
    morningDressConfig: loadMorningDressPreviewConfig(),
  });

  let snapshot = runtime.startGettingDressed({ simulatedTimeMs: 0, presentationTimeMs: 0 });
  assertEqual(snapshot.phaseId, "preparing", "Getting Dressed should start Preparing");
  assertEqual(snapshot.behaviorId, "settle_at_wardrobe", "Preparing should settle at the wardrobe first");
  assertEqual(snapshot.stationActive, true, "the wardrobe vignette should be active during Getting Dressed");
  assertEqual(snapshot.clothingPixelsChanged, false, "dressing presentation must preserve the heroine body pixels");

  snapshot = runtime.advance({ simulatedTimeMs: 30000, presentationTimeMs: 3375 });
  assertEqual(snapshot.behaviorId, "choose_day_outfit", "Preparing should choose the day outfit second");
  snapshot = runtime.advance({ simulatedTimeMs: 30000, presentationTimeMs: 6975 });
  assertEqual(snapshot.phaseId, "changing", "both Preparing Behaviors plus target time should enter Changing");
  assertEqual(snapshot.behaviorId, "step_to_changing_spot", "Changing should step to the placeholder spot first");

  snapshot = runtime.advance({ simulatedTimeMs: 120000, presentationTimeMs: 10350 });
  assertEqual(snapshot.behaviorId, "change_clothes", "Changing should expose the explicit placeholder clothes beat");
  snapshot = runtime.advance({ simulatedTimeMs: 120000, presentationTimeMs: 14850 });
  assertEqual(snapshot.behaviorId, "step_out_ready", "Changing should step out only after the full clothes beat");
  snapshot = runtime.advance({ simulatedTimeMs: 120000, presentationTimeMs: 18225 });
  assertEqual(snapshot.phaseId, "finishing", "all Changing Behaviors plus target time should enter Finishing");
  assertEqual(snapshot.behaviorId, "check_fit", "Finishing should check fit first");

  snapshot = runtime.advance({ simulatedTimeMs: 150000, presentationTimeMs: 21825 });
  assertEqual(snapshot.behaviorId, "fold_sleepwear", "Finishing should fold sleepwear second");
  snapshot = runtime.advance({ simulatedTimeMs: 150000, presentationTimeMs: 25200 });
  assertEqual(snapshot.behaviorId, "ready_for_breakfast", "Finishing should end ready for unavailable Breakfast");
  snapshot = runtime.advance({ simulatedTimeMs: 150000, presentationTimeMs: 28575 });
  assertEqual(snapshot.sessionStatus, "completed", "all dressing Behaviors and targets should complete the Morning Routine preview");
  assertEqual(snapshot.outcome, "morning_routine_preview_complete", "terminal outcome should name placeholder Morning Routine completion");
  assertEqual(snapshot.presentationElapsedMs, 28575, "Getting Dressed should present for 28.575 seconds");
  assertEqual(snapshot.stationActive, false, "completion should remove the wardrobe vignette");
  assertEqual(snapshot.overlayId, null, "completion should clear the wardrobe overlay");
  assertEqual(snapshot.outfitChangeState, "placeholder_only", "completion must preserve the outfit honesty boundary");
  assertEqual(snapshot.clothingPixelsChanged, false, "completion must not imply changed clothing pixels");
  assertEqual(snapshot.persistence, "none", "completion must not imply persisted wardrobe state");
  assertEqual(snapshot.nextLabel, "Breakfast not in this run -> Ambient", "completion must not enter Breakfast");
}

function testMorningBrushCancellationRemovesStationAndCannotResume() {
  const runtime = createCoreDayActivityRuntime({
    mode: "preview",
    rate: 60,
    animationFacts: {
      Sleep: { frameCount: 10, fps: 14 },
      Fidget: { frameCount: 9, fps: 10 },
      GetUp: { frameCount: 9, fps: 10 },
      IdleReady: { frameCount: 9, fps: 8 },
    },
    morningBrushConfig: loadMorningBrushPreviewConfig(),
  });
  runtime.startBrushingTeeth({ simulatedTimeMs: 0, presentationTimeMs: 0 });
  const cancelled = runtime.cancel("manual_stop", {
    simulatedTimeMs: 15000,
    presentationTimeMs: 1200,
  });

  assertEqual(cancelled.stationActive, false, "cancel should remove the temporary station");
  assertEqual(cancelled.overlayId, null, "cancel should clear the station overlay");
  assertEqual(cancelled.targetAcquired, false, "cancel should release the placeholder target");
  assertEqual(cancelled.animationLabel, null, "cancel should clear stale placeholder Animation copy");
  assertEqual(
    JSON.stringify(runtime.advance({ simulatedTimeMs: 99999, presentationTimeMs: 99999 })),
    JSON.stringify(cancelled),
    "cancelled Brushing Teeth must emit no late Behaviors"
  );
}


function testMorningDressCancellationClearsPresentationAndCannotResume() {
  const runtime = createCoreDayActivityRuntime({
    mode: "preview",
    rate: 60,
    animationFacts: {
      Sleep: { frameCount: 10, fps: 14 },
      Fidget: { frameCount: 9, fps: 10 },
      GetUp: { frameCount: 9, fps: 10 },
      IdleReady: { frameCount: 9, fps: 8 },
    },
    morningDressConfig: loadMorningDressPreviewConfig(),
  });
  runtime.startGettingDressed({ simulatedTimeMs: 0, presentationTimeMs: 0 });
  runtime.advance({ simulatedTimeMs: 30000, presentationTimeMs: 3375 });
  runtime.advance({ simulatedTimeMs: 30000, presentationTimeMs: 6975 });
  runtime.advance({ simulatedTimeMs: 120000, presentationTimeMs: 10350 });

  const cancelled = runtime.cancel("manual_stop", {
    simulatedTimeMs: 120000,
    presentationTimeMs: 11000,
  });
  assertEqual(cancelled.activityId, null, "cancel should clear Getting Dressed identity");
  assertEqual(cancelled.behaviorId, null, "cancel should clear the Change Clothes beat");
  assertEqual(cancelled.stationActive, false, "cancel should remove the wardrobe vignette");
  assertEqual(cancelled.overlayId, null, "cancel should clear the wardrobe overlay");
  assertEqual(cancelled.clothingPixelsChanged, false, "cancel should preserve the unchanged-clothing truth");
  assertEqual(cancelled.persistence, "none", "cancel should preserve the no-persistence truth");
  assertEqual(
    JSON.stringify(runtime.advance({ simulatedTimeMs: 999999, presentationTimeMs: 999999 })),
    JSON.stringify(cancelled),
    "cancelled Getting Dressed must emit no late Step Out or Finishing Behaviors"
  );
}

function testMorningDressCancellationClearsPresentationAndCannotResume() {
  const runtime = createCoreDayActivityRuntime({
    mode: "preview",
    rate: 60,
    animationFacts: {
      Sleep: { frameCount: 10, fps: 14 },
      Fidget: { frameCount: 9, fps: 10 },
      GetUp: { frameCount: 9, fps: 10 },
      IdleReady: { frameCount: 9, fps: 8 },
    },
    morningDressConfig: loadMorningDressPreviewConfig(),
  });
  runtime.startGettingDressed({ simulatedTimeMs: 0, presentationTimeMs: 0 });
  runtime.advance({ simulatedTimeMs: 30000, presentationTimeMs: 3375 });
  runtime.advance({ simulatedTimeMs: 30000, presentationTimeMs: 6975 });
  runtime.advance({ simulatedTimeMs: 120000, presentationTimeMs: 10350 });

  const cancelled = runtime.cancel("manual_stop", {
    simulatedTimeMs: 120000,
    presentationTimeMs: 11000,
  });
  assertEqual(cancelled.activityId, null, "cancel should clear Getting Dressed identity");
  assertEqual(cancelled.behaviorId, null, "cancel should clear the Change Clothes beat");
  assertEqual(cancelled.stationActive, false, "cancel should remove the wardrobe vignette");
  assertEqual(cancelled.overlayId, null, "cancel should clear the wardrobe overlay");
  assertEqual(cancelled.clothingPixelsChanged, false, "cancel should preserve the unchanged-clothing truth");
  assertEqual(cancelled.persistence, "none", "cancel should preserve the no-persistence truth");
  assertEqual(
    JSON.stringify(runtime.advance({ simulatedTimeMs: 999999, presentationTimeMs: 999999 })),
    JSON.stringify(cancelled),
    "cancelled Getting Dressed must emit no late Step Out or Finishing Behaviors"
  );
}

function testMorningBrushConfigRejectsUnknownPresentationBeforeRuntimeMutation() {
  const invalidAnimation = loadMorningBrushPreviewConfig();
  invalidAnimation.phases[1].behaviors[0].animationId = "MissingBrushClip";
  assertThrows(
    () => normalizeMorningBrushPreviewConfig(invalidAnimation),
    "unknown Animation",
    "unknown placeholder Animation should fail before runtime construction"
  );

  const invalidOverlay = loadMorningBrushPreviewConfig();
  invalidOverlay.overlayId = "untrustedOverlay";
  assertThrows(
    () => normalizeMorningBrushPreviewConfig(invalidOverlay),
    "overlay",
    "unknown station overlay should fail before runtime construction"
  );
}


function testMorningDressConfigRejectsUntrustedPresentation() {
  const invalidAnimation = loadMorningDressPreviewConfig();
  invalidAnimation.phases[1].behaviors[1].animationId = "MissingDressClip";
  assertThrows(
    () => normalizeMorningDressPreviewConfig(invalidAnimation),
    "unknown Animation",
    "unknown dressing Animation should fail before runtime construction"
  );

  const invalidOverlay = loadMorningDressPreviewConfig();
  invalidOverlay.overlayId = "untrustedWardrobe";
  assertThrows(
    () => normalizeMorningDressPreviewConfig(invalidOverlay),
    "overlay",
    "unknown wardrobe overlay should fail before runtime construction"
  );

  const invalidPersistence = loadMorningDressPreviewConfig();
  invalidPersistence.persistence = "profile";
  assertThrows(
    () => normalizeMorningDressPreviewConfig(invalidPersistence),
    "persistence",
    "the placeholder must reject any wardrobe persistence claim"
  );
}

function testMorningDressConfigRejectsUntrustedPresentation() {
  const invalidAnimation = loadMorningDressPreviewConfig();
  invalidAnimation.phases[1].behaviors[1].animationId = "MissingDressClip";
  assertThrows(
    () => normalizeMorningDressPreviewConfig(invalidAnimation),
    "unknown Animation",
    "unknown dressing Animation should fail before runtime construction"
  );

  const invalidOverlay = loadMorningDressPreviewConfig();
  invalidOverlay.overlayId = "untrustedWardrobe";
  assertThrows(
    () => normalizeMorningDressPreviewConfig(invalidOverlay),
    "overlay",
    "unknown wardrobe overlay should fail before runtime construction"
  );

  const invalidPersistence = loadMorningDressPreviewConfig();
  invalidPersistence.persistence = "profile";
  assertThrows(
    () => normalizeMorningDressPreviewConfig(invalidPersistence),
    "persistence",
    "the placeholder must reject any wardrobe persistence claim"
  );
}

function testFullDayMealUsesThreeSemanticActivitiesAndOneSharedRecipe() {
  const runtime = createCoreDayActivityRuntime({
    mode: "preview",
    rate: 60,
    animationFacts: {
      Sleep: { frameCount: 10, fps: 14 },
      Fidget: { frameCount: 9, fps: 10 },
      GetUp: { frameCount: 9, fps: 10 },
      IdleReady: { frameCount: 9, fps: 8 },
      Sit: { frameCount: 9, fps: 8 },
      SitAlt: { frameCount: 9, fps: 8 },
      SitDown: { frameCount: 9, fps: 10 },
    },
    fullDayConfig: loadFullDaySkeletonPreviewConfig(),
  });

  let snapshot = runtime.startFullDayAnchor({
    anchorNumber: 2,
    simulatedTimeMs: 0,
    presentationTimeMs: 0,
  });
  assertEqual(snapshot.routineId, "breakfast", "meal should belong to the scheduled Breakfast Routine");
  assertEqual(snapshot.activityId, "prepare_breakfast", "Breakfast should begin with Prepare Breakfast");
  assertEqual(snapshot.phaseId, "preparing", "Prepare Breakfast should expose Preparing");
  assertEqual(snapshot.behaviorId, "prepare_breakfast", "Prepare Breakfast should own its Behavior");
  assertEqual(snapshot.animationId, "Fidget", "Prepare Breakfast should use the approved placeholder clip");
  assertEqual(snapshot.overlayId, "mealActivityPlaceholder", "meal Activities should share one reversible cue");
  assertEqual(snapshot.mealVariant, "breakfast", "meal semantics should retain the explicit variant");

  snapshot = runtime.advance({ simulatedTimeMs: 120000, presentationTimeMs: 3600 });
  assertEqual(snapshot.activityId, "eat_breakfast", "Prepare completion should enter Eat Breakfast");
  assertEqual(snapshot.phaseId, "eating", "Eat Breakfast should expose Eating");
  assertEqual(snapshot.animationId, "Sit", "Eat Breakfast should use the approved seated placeholder");

  snapshot = runtime.advance({ simulatedTimeMs: 420000, presentationTimeMs: 9225 });
  assertEqual(snapshot.activityId, "clean_up", "Eat completion should enter the shared Clean Up Activity");
  assertEqual(snapshot.behaviorId, "clean_breakfast_place", "Clean Up should retain Breakfast semantics");

  snapshot = runtime.advance({ simulatedTimeMs: 540000, presentationTimeMs: 12825 });
  assertEqual(snapshot.sessionStatus, "routine_complete_hold", "the finite meal should wait at its scheduler boundary");
  assertEqual(snapshot.outcome, "routine_complete_hold", "meal completion should emit the explicit preview hold");
  assertEqual(snapshot.overlayId, null, "routine completion should remove the session-owned meal cue");
  assertEqual(snapshot.nextLabel, "Morning Hobby/Work / Reading", "Breakfast should name the next scheduled Activity");
}

function testFullDaySustainedAndWindDownAuthorityEndsAtActualFinalSleep() {
  const runtime = createCoreDayActivityRuntime({
    mode: "preview",
    rate: 60,
    animationFacts: {
      Sleep: { frameCount: 10, fps: 14 },
      Fidget: { frameCount: 9, fps: 10 },
      GetUp: { frameCount: 9, fps: 10 },
      IdleReady: { frameCount: 9, fps: 8 },
      Sit: { frameCount: 9, fps: 8 },
      SitAlt: { frameCount: 9, fps: 8 },
      SitDown: { frameCount: 9, fps: 10 },
    },
    fullDayConfig: loadFullDaySkeletonPreviewConfig(),
  });

  let snapshot = runtime.startFullDayAnchor({
    anchorNumber: 3,
    simulatedTimeMs: 0,
    presentationTimeMs: 0,
  });
  assertEqual(snapshot.activityId, "reading", "Morning Hobby/Work should begin Reading");
  snapshot = runtime.advance({ simulatedTimeMs: 0, presentationTimeMs: 6750 });
  assertEqual(snapshot.sessionStatus, "running", "Reading confirmation must not complete its Routine directly");
  assertEqual(snapshot.confirmationFenceComplete, true, "six Sit loops should confirm visible Reading");
  assertEqual(snapshot.heldCondition, "routine_boundary", "Reading should remain owned by the scheduler boundary");

  snapshot = runtime.startFullDayAnchor({
    anchorNumber: 8,
    simulatedTimeMs: 1000000,
    presentationTimeMs: 10000,
  });
  assertEqual(snapshot.phaseId, "putting_day_away", "Wind-Down should begin Putting Day Away");
  snapshot = runtime.advance({ simulatedTimeMs: 1120000, presentationTimeMs: 13600 });
  assertEqual(snapshot.phaseId, "settling", "Wind-Down should continue into Settling");
  snapshot = runtime.advance({ simulatedTimeMs: 1240000, presentationTimeMs: 17200 });
  assertEqual(snapshot.phaseId, "ready", "Wind-Down should continue into Ready");
  snapshot = runtime.advance({ simulatedTimeMs: 1300000, presentationTimeMs: 20575 });
  assertEqual(snapshot.sessionStatus, "routine_complete_hold", "Wind-Down should hold for scheduler-owned Sleep entry");
  assertEqual(snapshot.nextLabel, "Sleep / Sleeping", "Wind-Down should name actual final Sleep next");

  snapshot = runtime.startFullDayAnchor({
    anchorNumber: 9,
    simulatedTimeMs: 2000000,
    presentationTimeMs: 30000,
  });
  assertEqual(snapshot.routineId, "sleep_block", "final Sleep should become the actual current Routine");
  assertEqual(snapshot.activityId, "sleeping", "final Sleep should expose the Sleeping Activity");
  snapshot = runtime.advance({ simulatedTimeMs: 2000000, presentationTimeMs: 35000 });
  assertEqual(snapshot.sessionStatus, "completed", "seven Sleep loops should complete the bounded preview");
  assertEqual(snapshot.outcome, "full_day_skeleton_preview_complete", "only actual final Sleep may complete the full day");
  assertEqual(snapshot.finalSleepEntered, true, "terminal truth should preserve that final Sleep was entered");
  assertEqual(snapshot.overlayId, null, "terminal completion should remove sleepZ and every session-owned cue");
}

function testFullDayMorningHandoffWaitsForScheduledBreakfast() {
  const runtime = createCoreDayActivityRuntime({
    mode: "preview",
    rate: 60,
    animationFacts: {
      Sleep: { frameCount: 10, fps: 14 },
      Fidget: { frameCount: 9, fps: 10 },
      GetUp: { frameCount: 9, fps: 10 },
      IdleReady: { frameCount: 9, fps: 8 },
      Sit: { frameCount: 9, fps: 8 },
      SitAlt: { frameCount: 9, fps: 8 },
      SitDown: { frameCount: 9, fps: 10 },
    },
    morningDressConfig: loadMorningDressPreviewConfig(),
    fullDayConfig: loadFullDaySkeletonPreviewConfig(),
  });
  runtime.startGettingDressed({ simulatedTimeMs: 0, presentationTimeMs: 0 });
  const steps = [
    [30000, 3375],
    [30000, 6975],
    [120000, 10350],
    [120000, 14850],
    [120000, 18225],
    [150000, 21825],
    [150000, 25200],
    [150000, 28575],
  ];
  let snapshot = null;
  for (const [simulatedTimeMs, presentationTimeMs] of steps) {
    snapshot = runtime.advance({ simulatedTimeMs, presentationTimeMs });
  }
  assertEqual(snapshot.sessionStatus, "routine_complete_hold", "full-day Morning should wait for scheduler-owned Breakfast");
  assertEqual(snapshot.outcome, "routine_complete_hold", "Morning handoff should remain an observable preview hold");
  assertEqual(snapshot.nextLabel, "Breakfast / Prepare Breakfast", "Morning handoff should name the first Breakfast Activity");
  assertEqual(snapshot.clothingPixelsChanged, false, "full-day handoff must preserve unchanged clothing pixels");
  assertEqual(snapshot.overlayId, null, "Morning handoff should remove the wardrobe cue");
}

function run({ quiet = false } = {}) {
  testMorningBrushConfigDefinesTheApprovedGraph();
  testMorningDressConfigDefinesTheApprovedPlaceholderGraph();
  testFullDayMealUsesThreeSemanticActivitiesAndOneSharedRecipe();
  testFullDaySustainedAndWindDownAuthorityEndsAtActualFinalSleep();
  testFullDayMorningHandoffWaitsForScheduledBreakfast();
  testSleepExposesTheCanonicalSemanticChain();
  testPreviewFencesSemanticProgressAtCompleteLoops();
  testNormalTimingWaitsForTheNextLoopWithoutPausingWallTime();
  testCancellationClearsSemanticFieldsAndCannotResume();
  testRejectedTimeInputCannotPartiallyMutateTheSession();
  testMorningBrushRunsRequiredBehaviorsAndPhaseTargets();
  testMorningDressRunsRequiredBehaviorsAndCompletesThePlaceholderRoutine();
  testMorningBrushCancellationRemovesStationAndCannotResume();
  testMorningDressCancellationClearsPresentationAndCannotResume();
  testMorningBrushConfigRejectsUnknownPresentationBeforeRuntimeMutation();
  testMorningDressConfigRejectsUntrustedPresentation();
  if (!quiet) {
    console.log("[core-day-activity-runtime] checks passed");
  }
}

if (require.main === module) {
  try {
    run();
  } catch (error) {
    console.error(`[core-day-activity-runtime] ${error.message || String(error)}`);
    process.exit(1);
  }
}

module.exports = {
  run,
};
