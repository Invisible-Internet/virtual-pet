"use strict";

const {
  buildFullDayFixtureAgenda,
  deriveFullDayPresentationLedger,
  loadFullDaySkeletonPreviewConfig,
  normalizeFullDaySkeletonPreviewConfig,
} = require("../core-day-full-day-policy");
const GIRL_MANIFEST = require("../assets/characters/girl/manifest.json");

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

function buildAnimationFacts() {
  return Object.fromEntries(
    ["IdleReady", "Fidget", "Sit", "SitAlt", "SitDown", "Sleep"].map((animationId) => {
      const definition = GIRL_MANIFEST.states[animationId];
      return [animationId, { frameCount: definition.frameCount, fps: definition.fps }];
    })
  );
}

function testApprovedFixtureLoadsWithExactScheduleAndTiming() {
  const config = loadFullDaySkeletonPreviewConfig();
  const agenda = buildFullDayFixtureAgenda({ config, dayStartMs: 0 });
  const ledger = deriveFullDayPresentationLedger(config, buildAnimationFacts());

  assertEqual(
    config.anchors.map((anchor) => anchor.routineLabel).join(" -> "),
    "Morning Routine -> Breakfast -> Morning Hobby/Work -> Lunch -> Afternoon Hobby/Rest -> Dinner -> Evening Leisure -> Wind-Down -> Sleep",
    "fixture should preserve the exact nine-anchor owner sequence"
  );
  assertEqual(agenda.items.length, 10, "fixture should contain one Prelude plus nine named anchors");
  assertEqual(
    agenda.items.map((item) => item.routineId).join(","),
    "sleep_prelude,morning_routine,breakfast,morning_hobby_work,lunch,afternoon_hobby_rest,dinner,evening_leisure,wind_down,sleep_block",
    "scheduler items should preserve the accepted Prelude and exact full-day order"
  );
  assertEqual(
    config.mealRecipe.variants.join(","),
    "breakfast,lunch,dinner",
    "all meals should share one recipe with three explicit semantic variants"
  );
  assertEqual(ledger.mealMs, 12825, "one meal should present for 12.825 seconds");
  assertEqual(ledger.sustainedMs, 6750, "each sustained daytime Activity should present for 6.75 seconds");
  assertEqual(ledger.windDownMs, 10575, "Wind-Down should present for 10.575 seconds");
  assertEqual(ledger.finalSleepMs, 5000, "final Sleep confirmation should present for five seconds");
  assertEqual(ledger.totalMs, 143200, "full preview should preserve the approved 143.2-second budget");
}

function testInvalidDeclarationsRefuseWithoutMutatingTheirSource() {
  const invalidAnimation = loadFullDaySkeletonPreviewConfig();
  invalidAnimation.mealRecipe.activities[0].animationId = "MissingMealClip";
  const animationBefore = JSON.stringify(invalidAnimation);
  assertThrows(
    () => normalizeFullDaySkeletonPreviewConfig(invalidAnimation),
    "unknown Animation",
    "meal recipe should reject unknown Animation declarations"
  );
  assertEqual(
    JSON.stringify(invalidAnimation),
    animationBefore,
    "rejected Animation input should remain byte-equivalent"
  );

  const invalidOverlay = loadFullDaySkeletonPreviewConfig();
  invalidOverlay.mealRecipe.overlayId = "persistentDiningTable";
  assertThrows(
    () => normalizeFullDaySkeletonPreviewConfig(invalidOverlay),
    "overlay",
    "meal recipe should reject any persistent or untrusted overlay"
  );

  const invalidVariant = loadFullDaySkeletonPreviewConfig();
  invalidVariant.anchors[3].mealVariant = "brunch";
  assertThrows(
    () => normalizeFullDaySkeletonPreviewConfig(invalidVariant),
    "meal variant",
    "meal anchors should reject variants outside the shared recipe"
  );

  const invalidBehavior = loadFullDaySkeletonPreviewConfig();
  invalidBehavior.anchors[2].activity.behaviorId = "write_a_fabricated_report";
  assertThrows(
    () => normalizeFullDaySkeletonPreviewConfig(invalidBehavior),
    "unknown Behavior",
    "sustained anchors should reject Behaviors outside the approved graph"
  );

  const overlapping = loadFullDaySkeletonPreviewConfig();
  overlapping.anchors[3].startOffsetMs = overlapping.anchors[1].startOffsetMs;
  const overlapBefore = JSON.stringify(overlapping);
  assertThrows(
    () => normalizeFullDaySkeletonPreviewConfig(overlapping),
    "overlaps",
    "fixture schedule should reject overlapping anchors"
  );
  assertEqual(
    JSON.stringify(overlapping),
    overlapBefore,
    "rejected schedule input should remain byte-equivalent"
  );
}

function run({ quiet = false } = {}) {
  testApprovedFixtureLoadsWithExactScheduleAndTiming();
  testInvalidDeclarationsRefuseWithoutMutatingTheirSource();
  if (!quiet) {
    console.log("[core-day-full-day-policy] checks passed");
  }
}

if (require.main === module) {
  try {
    run();
  } catch (error) {
    console.error(`[core-day-full-day-policy] ${error.message || String(error)}`);
    process.exit(1);
  }
}

module.exports = {
  run,
};
