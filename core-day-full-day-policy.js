"use strict";

const fs = require("fs");
const path = require("path");
const { buildDailyAgenda } = require("./life-scheduler");

const DEFAULT_FULL_DAY_SKELETON_CONFIG_PATH = path.join(
  __dirname,
  "config",
  "core-day",
  "full-day-skeleton-preview.json"
);
const FULL_DAY_ROUTINE_LABELS = Object.freeze([
  "Morning Routine",
  "Breakfast",
  "Morning Hobby/Work",
  "Lunch",
  "Afternoon Hobby/Rest",
  "Dinner",
  "Evening Leisure",
  "Wind-Down",
  "Sleep",
]);
const FULL_DAY_ROUTINE_IDS = Object.freeze([
  "morning_routine",
  "breakfast",
  "morning_hobby_work",
  "lunch",
  "afternoon_hobby_rest",
  "dinner",
  "evening_leisure",
  "wind_down",
  "sleep_block",
]);
const FULL_DAY_ACTIVITY_KINDS = Object.freeze([
  "accepted_morning",
  "meal",
  "sustained",
  "meal",
  "sustained",
  "meal",
  "sustained",
  "sequence",
  "terminal_sustained",
]);
const FULL_DAY_ANIMATION_IDS = Object.freeze([
  "IdleReady",
  "Fidget",
  "Sit",
  "SitAlt",
  "SitDown",
  "Sleep",
]);
const FULL_DAY_OVERLAY_IDS = Object.freeze([
  "mealActivityPlaceholder",
  "book",
  "headphones",
  "sleepZ",
]);
const MEAL_VARIANTS = Object.freeze(["breakfast", "lunch", "dinner"]);

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function requireText(value, label) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`${label} must be a non-empty string.`);
  }
  return value.trim();
}

function requirePositiveInteger(value, label) {
  const numeric = Number(value);
  if (!Number.isInteger(numeric) || numeric <= 0) {
    throw new Error(`${label} must be a positive integer.`);
  }
  return numeric;
}

function requireNonNegativeNumber(value, label) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric < 0) {
    throw new Error(`${label} must be a finite number at least zero.`);
  }
  return numeric;
}

function normalizeAnchor(rawAnchor, index) {
  const anchor = rawAnchor && typeof rawAnchor === "object" ? clone(rawAnchor) : {};
  return {
    ...anchor,
    anchorNumber: requirePositiveInteger(anchor.anchorNumber, `anchors[${index}].anchorNumber`),
    id: requireText(anchor.id, `anchors[${index}].id`),
    routineId: requireText(anchor.routineId, `anchors[${index}].routineId`),
    routineLabel: requireText(anchor.routineLabel, `anchors[${index}].routineLabel`),
    startOffsetMs: requireNonNegativeNumber(
      anchor.startOffsetMs,
      `anchors[${index}].startOffsetMs`
    ),
    durationMs: requirePositiveInteger(anchor.durationMs, `anchors[${index}].durationMs`),
    activityKind: requireText(anchor.activityKind, `anchors[${index}].activityKind`),
  };
}

function validateAnimationId(value, label) {
  const animationId = requireText(value, label);
  if (!FULL_DAY_ANIMATION_IDS.includes(animationId)) {
    throw new Error(`Full-Day Skeleton references unknown Animation "${animationId}".`);
  }
  return animationId;
}

function validateOverlayId(value, expected, label) {
  if (expected == null && value == null) return null;
  const overlayId = requireText(value, label);
  if (!FULL_DAY_OVERLAY_IDS.includes(overlayId) || overlayId !== expected) {
    throw new Error(`Full-Day Skeleton overlay "${overlayId}" is not allowed for ${label}.`);
  }
  return overlayId;
}

function validateFiniteDefinition(definition, label) {
  const value = definition && typeof definition === "object" ? definition : {};
  requireText(value.phaseId, `${label}.phaseId`);
  requireText(value.phaseLabel, `${label}.phaseLabel`);
  requireText(value.behaviorId || value.behaviorIdTemplate, `${label}.behaviorId`);
  requireText(value.behaviorLabel || value.behaviorLabelTemplate, `${label}.behaviorLabel`);
  validateAnimationId(value.animationId, `${label}.animationId`);
  if (requireText(value.behaviorClass, `${label}.behaviorClass`) !== "finite_repeated") {
    throw new Error(`${label}.behaviorClass must be finite_repeated.`);
  }
  requirePositiveInteger(value.semanticTargetMs, `${label}.semanticTargetMs`);
  requirePositiveInteger(value.requiredLoops, `${label}.requiredLoops`);
}

function validateSustainedActivity(activity, expected, label) {
  const value = activity && typeof activity === "object" ? activity : {};
  if (requireText(value.activityId, `${label}.activityId`) !== expected.activityId) {
    throw new Error(`${label} references unknown Activity "${value.activityId}".`);
  }
  requireText(value.activityLabel, `${label}.activityLabel`);
  const phaseId = requireText(value.phaseId, `${label}.phaseId`);
  if (phaseId !== expected.phaseId) {
    throw new Error(`${label} references unknown Phase "${phaseId}".`);
  }
  requireText(value.phaseLabel, `${label}.phaseLabel`);
  const behaviorId = requireText(value.behaviorId, `${label}.behaviorId`);
  if (behaviorId !== expected.behaviorId) {
    throw new Error(`${label} references unknown Behavior "${behaviorId}".`);
  }
  requireText(value.behaviorLabel, `${label}.behaviorLabel`);
  const animationId = validateAnimationId(value.animationId, `${label}.animationId`);
  if (animationId !== expected.animationId) {
    throw new Error(`${label} Animation must be "${expected.animationId}".`);
  }
  if (requireText(value.behaviorClass, `${label}.behaviorClass`) !== "sustained") {
    throw new Error(`${label}.behaviorClass must be sustained.`);
  }
  const requiredLoops = requirePositiveInteger(value.requiredLoops, `${label}.requiredLoops`);
  if (requiredLoops !== expected.requiredLoops) {
    throw new Error(`${label}.requiredLoops must be ${expected.requiredLoops}.`);
  }
  validateOverlayId(value.overlayId, expected.overlayId, `${label}.overlayId`);
  requireText(value.presentationStateId, `${label}.presentationStateId`);
  requireText(value.presentationNote, `${label}.presentationNote`);
}

function validateFullDayDeclarations(config) {
  if (config.prelude.routineId !== "sleep_prelude") {
    throw new Error(`Full-Day Skeleton Prelude references unknown Routine "${config.prelude.routineId}".`);
  }
  if (config.anchors.map((anchor) => anchor.routineId).join(",") !== FULL_DAY_ROUTINE_IDS.join(",")) {
    throw new Error("Full-Day Skeleton Routine ids do not match the approved order.");
  }
  if (config.anchors.map((anchor) => anchor.activityKind).join(",") !== FULL_DAY_ACTIVITY_KINDS.join(",")) {
    throw new Error("Full-Day Skeleton Activity kinds do not match the approved order.");
  }

  const mealAnchors = config.anchors.filter((anchor) => anchor.activityKind === "meal");
  for (let index = 0; index < mealAnchors.length; index += 1) {
    if (mealAnchors[index].mealVariant !== MEAL_VARIANTS[index]) {
      throw new Error(
        `Full-Day Skeleton meal variant "${mealAnchors[index].mealVariant}" is not allowed for ${mealAnchors[index].routineLabel}.`
      );
    }
  }
  if (requireText(config.mealRecipe.targetId, "mealRecipe.targetId") !== "meal_activity_placeholder") {
    throw new Error("Full-Day Skeleton meal target is not allowed.");
  }
  requireText(config.mealRecipe.targetLabel, "mealRecipe.targetLabel");
  validateOverlayId(
    config.mealRecipe.overlayId,
    "mealActivityPlaceholder",
    "mealRecipe.overlayId"
  );
  requireText(config.mealRecipe.presentationStateId, "mealRecipe.presentationStateId");
  requireText(config.mealRecipe.presentationNote, "mealRecipe.presentationNote");
  const expectedMealRoles = ["prepare", "eat", "clean"];
  const expectedMealPhases = ["preparing", "eating", "finishing"];
  for (let index = 0; index < config.mealRecipe.activities.length; index += 1) {
    const activity = config.mealRecipe.activities[index];
    if (requireText(activity.role, `mealRecipe.activities[${index}].role`) !== expectedMealRoles[index]) {
      throw new Error("Full-Day Skeleton meal recipe must remain Prepare, Eat, Clean Up.");
    }
    if (activity.phaseId !== expectedMealPhases[index]) {
      throw new Error(`Full-Day Skeleton meal Phase "${activity.phaseId}" is not allowed.`);
    }
    requireText(activity.activityIdTemplate, `mealRecipe.activities[${index}].activityIdTemplate`);
    requireText(activity.activityLabelTemplate, `mealRecipe.activities[${index}].activityLabelTemplate`);
    validateFiniteDefinition(activity, `mealRecipe.activities[${index}]`);
  }

  validateSustainedActivity(
    config.anchors[2].activity,
    {
      activityId: "reading",
      phaseId: "engaged",
      behaviorId: "read_quietly",
      animationId: "Sit",
      requiredLoops: 6,
      overlayId: "book",
    },
    "Morning Hobby/Work"
  );
  validateSustainedActivity(
    config.anchors[4].activity,
    {
      activityId: "resting",
      phaseId: "engaged",
      behaviorId: "afternoon_rest",
      animationId: "SitAlt",
      requiredLoops: 6,
      overlayId: null,
    },
    "Afternoon Hobby/Rest"
  );
  validateSustainedActivity(
    config.anchors[6].activity,
    {
      activityId: "listening",
      phaseId: "engaged",
      behaviorId: "listen_quietly",
      animationId: "IdleReady",
      requiredLoops: 6,
      overlayId: "headphones",
    },
    "Evening Leisure"
  );

  const windDown = config.anchors[7].activity || {};
  if (requireText(windDown.activityId, "Wind-Down.activityId") !== "getting_ready_for_sleep") {
    throw new Error(`Wind-Down references unknown Activity "${windDown.activityId}".`);
  }
  requireText(windDown.activityLabel, "Wind-Down.activityLabel");
  requireText(windDown.presentationStateId, "Wind-Down.presentationStateId");
  validateOverlayId(windDown.overlayId, null, "Wind-Down.overlayId");
  requireText(windDown.presentationNote, "Wind-Down.presentationNote");
  if (!Array.isArray(windDown.phases) || windDown.phases.length !== 3) {
    throw new Error("Wind-Down must define exactly three Phases.");
  }
  const windDownPhaseIds = ["putting_day_away", "settling", "ready"];
  windDown.phases.forEach((phase, index) => {
    if (phase.phaseId !== windDownPhaseIds[index]) {
      throw new Error(`Wind-Down Phase "${phase.phaseId}" is not allowed.`);
    }
    validateFiniteDefinition(phase, `Wind-Down.phases[${index}]`);
  });

  validateSustainedActivity(
    config.anchors[8].activity,
    {
      activityId: "sleeping",
      phaseId: "sustained",
      behaviorId: "sleep",
      animationId: "Sleep",
      requiredLoops: 7,
      overlayId: "sleepZ",
    },
    "Sleep"
  );
}

function normalizeFullDaySkeletonPreviewConfig(rawConfig) {
  const source = rawConfig && typeof rawConfig === "object" && !Array.isArray(rawConfig)
    ? clone(rawConfig)
    : {};
  const anchors = Array.isArray(source.anchors)
    ? source.anchors.map((anchor, index) => normalizeAnchor(anchor, index))
    : [];
  if (anchors.length !== FULL_DAY_ROUTINE_LABELS.length) {
    throw new Error("Full-Day Skeleton must define exactly nine named anchors.");
  }
  if (anchors.map((anchor) => anchor.anchorNumber).join(",") !== "1,2,3,4,5,6,7,8,9") {
    throw new Error("Full-Day Skeleton anchor numbers must be 1 through 9 in order.");
  }
  if (anchors.map((anchor) => anchor.routineLabel).join(",") !== FULL_DAY_ROUTINE_LABELS.join(",")) {
    throw new Error("Full-Day Skeleton Routine labels do not match the approved order.");
  }

  const preludeSource = source.prelude && typeof source.prelude === "object"
    ? clone(source.prelude)
    : {};
  const prelude = {
    ...preludeSource,
    id: requireText(preludeSource.id, "prelude.id"),
    routineId: requireText(preludeSource.routineId, "prelude.routineId"),
    routineLabel: requireText(preludeSource.routineLabel, "prelude.routineLabel"),
    startOffsetMs: requireNonNegativeNumber(preludeSource.startOffsetMs, "prelude.startOffsetMs"),
    durationMs: requirePositiveInteger(preludeSource.durationMs, "prelude.durationMs"),
  };

  const mealRecipe = source.mealRecipe && typeof source.mealRecipe === "object"
    ? clone(source.mealRecipe)
    : {};
  if (!Array.isArray(mealRecipe.variants) || mealRecipe.variants.join(",") !== MEAL_VARIANTS.join(",")) {
    throw new Error("Full-Day Skeleton meal variants must be breakfast, lunch, dinner in order.");
  }
  if (!Array.isArray(mealRecipe.activities) || mealRecipe.activities.length !== 3) {
    throw new Error("Full-Day Skeleton meal recipe must define Prepare, Eat, and Clean Up Activities.");
  }

  const normalized = {
    ...source,
    version: requirePositiveInteger(source.version, "version"),
    dateKey: requireText(source.dateKey, "dateKey"),
    dailySeed: requireText(source.dailySeed, "dailySeed"),
    previewRate: requirePositiveInteger(source.previewRate, "previewRate"),
    acceptedMorningPresentationMs: requirePositiveInteger(
      source.acceptedMorningPresentationMs,
      "acceptedMorningPresentationMs"
    ),
    declaredPresentationBudgetMs: requirePositiveInteger(
      source.declaredPresentationBudgetMs,
      "declaredPresentationBudgetMs"
    ),
    prelude,
    anchors,
    mealRecipe,
  };

  validateFullDayDeclarations(normalized);
  buildFullDayFixtureAgenda({ config: normalized, dayStartMs: 0, alreadyNormalized: true });
  return normalized;
}

function loadFullDaySkeletonPreviewConfig(configPath = DEFAULT_FULL_DAY_SKELETON_CONFIG_PATH) {
  let rawConfig;
  try {
    rawConfig = JSON.parse(fs.readFileSync(configPath, "utf8"));
  } catch (error) {
    throw new Error(`Failed to load Full-Day Skeleton config: ${error.message || String(error)}`);
  }
  return normalizeFullDaySkeletonPreviewConfig(rawConfig);
}

function buildFullDayFixtureAgenda({ config, dayStartMs, alreadyNormalized = false } = {}) {
  const normalized = alreadyNormalized
    ? config
    : normalizeFullDaySkeletonPreviewConfig(config);
  return buildDailyAgenda({
    dateKey: normalized.dateKey,
    dailySeed: normalized.dailySeed,
    dayStartMs,
    anchors: [normalized.prelude, ...normalized.anchors].map((anchor) => ({
      id: anchor.id,
      routineId: anchor.routineId,
      startOffsetMs: anchor.startOffsetMs,
      durationMs: anchor.durationMs,
    })),
  });
}

function animationLoopMs(animationFacts, animationId) {
  const facts = animationFacts?.[animationId] || {};
  const frameCount = Number(facts.frameCount);
  const fps = Number(facts.fps);
  if (!Number.isFinite(frameCount) || frameCount <= 0 || !Number.isFinite(fps) || fps <= 0) {
    throw new Error(`Animation facts for "${animationId}" must define positive frameCount and fps.`);
  }
  return 1000 * frameCount / fps;
}

function finiteBlockMs(definition, rate, animationFacts) {
  return Math.max(
    Number(definition.semanticTargetMs) / rate,
    Number(definition.requiredLoops) * animationLoopMs(animationFacts, definition.animationId)
  );
}

function sustainedBlockMs(definition, animationFacts) {
  return Number(definition.requiredLoops) * animationLoopMs(animationFacts, definition.animationId);
}

function deriveFullDayPresentationLedger(config, animationFacts) {
  const normalized = normalizeFullDaySkeletonPreviewConfig(config);
  const mealMs = normalized.mealRecipe.activities.reduce(
    (total, activity) => total + finiteBlockMs(activity, normalized.previewRate, animationFacts),
    0
  );
  const daytimeSustained = normalized.anchors.filter(
    (anchor) => anchor.activityKind === "sustained"
  );
  const sustainedBlocks = daytimeSustained.map((anchor) =>
    sustainedBlockMs(anchor.activity, animationFacts)
  );
  const windDown = normalized.anchors.find((anchor) => anchor.activityKind === "sequence");
  const windDownMs = windDown.activity.phases.reduce(
    (total, phase) => total + finiteBlockMs(phase, normalized.previewRate, animationFacts),
    0
  );
  const finalSleep = normalized.anchors.find(
    (anchor) => anchor.activityKind === "terminal_sustained"
  );
  const finalSleepMs = sustainedBlockMs(finalSleep.activity, animationFacts);
  const sustainedTotalMs = sustainedBlocks.reduce((total, blockMs) => total + blockMs, 0);
  const totalMs =
    normalized.acceptedMorningPresentationMs +
    mealMs * MEAL_VARIANTS.length +
    sustainedTotalMs +
    windDownMs +
    finalSleepMs;
  if (Math.abs(totalMs - normalized.declaredPresentationBudgetMs) > 1e-6) {
    throw new Error(
      `Full-Day Skeleton presentation budget mismatch: declared ${normalized.declaredPresentationBudgetMs}, derived ${totalMs}.`
    );
  }
  return {
    acceptedMorningMs: normalized.acceptedMorningPresentationMs,
    mealMs,
    mealsTotalMs: mealMs * MEAL_VARIANTS.length,
    sustainedMs: sustainedBlocks[0] || 0,
    sustainedBlocks,
    sustainedTotalMs,
    windDownMs,
    finalSleepMs,
    totalMs,
  };
}

module.exports = {
  DEFAULT_FULL_DAY_SKELETON_CONFIG_PATH,
  FULL_DAY_ANIMATION_IDS,
  FULL_DAY_ROUTINE_IDS,
  FULL_DAY_ROUTINE_LABELS,
  MEAL_VARIANTS,
  buildFullDayFixtureAgenda,
  deriveFullDayPresentationLedger,
  loadFullDaySkeletonPreviewConfig,
  normalizeFullDaySkeletonPreviewConfig,
};
