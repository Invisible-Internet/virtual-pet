"use strict";

const fs = require("fs");
const path = require("path");
const { normalizeFullDaySkeletonPreviewConfig } = require("./core-day-full-day-policy");

const DEFAULT_MORNING_BRUSH_CONFIG_PATH = path.join(
  __dirname,
  "config",
  "core-day",
  "morning-brush-preview.json"
);
const DEFAULT_MORNING_DRESS_CONFIG_PATH = path.join(
  __dirname,
  "config",
  "core-day",
  "morning-dress-preview.json"
);
const SUPPORTED_BEHAVIOR_CLASSES = Object.freeze(["finite_repeated", "one_shot_bridge"]);
const MORNING_BRUSH_ANIMATION_IDS = Object.freeze(["IdleReady", "Fidget"]);
const MORNING_BRUSH_OVERLAY_ID = "hygieneStationPlaceholder";
const MORNING_DRESS_ANIMATION_IDS = Object.freeze(["IdleReady", "Fidget"]);
const MORNING_DRESS_OVERLAY_ID = "wardrobeStationPlaceholder";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function formatMealTemplate(template, variant) {
  const mealLabel = `${variant.charAt(0).toUpperCase()}${variant.slice(1)}`;
  return String(template)
    .replaceAll("{variant}", variant)
    .replaceAll("{Meal}", mealLabel);
}

function resolveAnchorFirstActivityLabel(config, anchor) {
  if (!anchor) return "Ambient";
  if (anchor.activityKind === "meal") {
    return formatMealTemplate(
      config.mealRecipe.activities[0].activityLabelTemplate,
      anchor.mealVariant
    );
  }
  return anchor.activity?.activityLabel || anchor.routineLabel;
}

function buildFullDayAnchorSteps(config, anchor) {
  const nextAnchor = config.anchors[anchor.anchorNumber] || null;
  const finalNextLabel = nextAnchor
    ? `${nextAnchor.routineLabel} / ${resolveAnchorFirstActivityLabel(config, nextAnchor)}`
    : "Ambient";
  if (anchor.activityKind === "meal") {
    return config.mealRecipe.activities.map((activity) => ({
      routineId: anchor.routineId,
      routineLabel: anchor.routineLabel,
      anchorNumber: anchor.anchorNumber,
      activityId: formatMealTemplate(activity.activityIdTemplate, anchor.mealVariant),
      activityLabel: formatMealTemplate(activity.activityLabelTemplate, anchor.mealVariant),
      phaseId: activity.phaseId,
      phaseLabel: activity.phaseLabel,
      behaviorId: formatMealTemplate(activity.behaviorIdTemplate, anchor.mealVariant),
      behaviorLabel: formatMealTemplate(activity.behaviorLabelTemplate, anchor.mealVariant),
      animationId: activity.animationId,
      behaviorClass: activity.behaviorClass,
      semanticTargetMs: activity.semanticTargetMs,
      requiredLoops: activity.requiredLoops,
      targetId: config.mealRecipe.targetId,
      targetLabel: config.mealRecipe.targetLabel,
      overlayId: config.mealRecipe.overlayId,
      presentationStateId: config.mealRecipe.presentationStateId,
      presentationNote: config.mealRecipe.presentationNote,
      mealVariant: anchor.mealVariant,
      terminal: false,
      finalNextLabel,
    }));
  }
  if (anchor.activityKind === "sequence") {
    return anchor.activity.phases.map((phase) => ({
      routineId: anchor.routineId,
      routineLabel: anchor.routineLabel,
      anchorNumber: anchor.anchorNumber,
      activityId: anchor.activity.activityId,
      activityLabel: anchor.activity.activityLabel,
      phaseId: phase.phaseId,
      phaseLabel: phase.phaseLabel,
      behaviorId: phase.behaviorId,
      behaviorLabel: phase.behaviorLabel,
      animationId: phase.animationId,
      behaviorClass: phase.behaviorClass,
      semanticTargetMs: phase.semanticTargetMs,
      requiredLoops: phase.requiredLoops,
      targetId: null,
      targetLabel: null,
      overlayId: anchor.activity.overlayId,
      presentationStateId: anchor.activity.presentationStateId,
      presentationNote: anchor.activity.presentationNote,
      mealVariant: null,
      terminal: false,
      finalNextLabel,
    }));
  }
  if (anchor.activityKind === "sustained" || anchor.activityKind === "terminal_sustained") {
    return [{
      routineId: anchor.routineId,
      routineLabel: anchor.activityKind === "terminal_sustained" ? "Sleep Block" : anchor.routineLabel,
      anchorNumber: anchor.anchorNumber,
      ...clone(anchor.activity),
      semanticTargetMs: null,
      targetId: null,
      targetLabel: null,
      mealVariant: null,
      terminal: anchor.activityKind === "terminal_sustained",
      finalNextLabel,
    }];
  }
  throw new Error(`Full-Day Skeleton anchor ${anchor.anchorNumber} is not a generic Activity anchor.`);
}

const WAKING_PHASES = Object.freeze([
  Object.freeze({
    phaseId: "stirring",
    phaseLabel: "Stirring",
    behaviorId: "stir_awake",
    behaviorLabel: "Stir Awake",
    animationId: "Fidget",
    behaviorClass: "finite_repeated",
    semanticTargetMs: 90000,
    previewMinLoops: 3,
    nextLabel: "Rising / Get Up",
  }),
  Object.freeze({
    phaseId: "rising",
    phaseLabel: "Rising",
    behaviorId: "get_up",
    behaviorLabel: "Get Up",
    animationId: "GetUp",
    behaviorClass: "one_shot_bridge",
    semanticTargetMs: 0,
    previewMinLoops: 1,
    nextLabel: "Settling / Settle Ready",
  }),
  Object.freeze({
    phaseId: "settling",
    phaseLabel: "Settling",
    behaviorId: "settle_ready",
    behaviorLabel: "Settle Ready",
    animationId: "IdleReady",
    behaviorClass: "finite_repeated",
    semanticTargetMs: 90000,
    previewMinLoops: 2,
    nextLabel: "Preview scope complete",
  }),
]);

function calculateAnimationLoopMs(animationFacts, animationId) {
  const facts = animationFacts?.[animationId];
  return 1000 * Number(facts.frameCount) / Number(facts.fps);
}

function resolveRequiredLoops({ mode, rate, phase, animationLoopMs }) {
  if (phase.behaviorClass === "one_shot_bridge") return 1;
  const semanticWallMs = phase.semanticTargetMs / rate;
  const semanticBoundaryLoops = Math.ceil(semanticWallMs / animationLoopMs - 1e-9);
  return mode === "preview"
    ? Math.max(phase.previewMinLoops, semanticBoundaryLoops)
    : semanticBoundaryLoops;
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

function normalizeMorningBrushPreviewConfig(rawConfig) {
  const config = rawConfig && typeof rawConfig === "object" ? rawConfig : {};
  const phases = Array.isArray(config.phases)
    ? config.phases.map((rawPhase, phaseIndex) => {
        const phaseId = requireText(rawPhase?.phaseId, `phases[${phaseIndex}].phaseId`);
        const behaviors = Array.isArray(rawPhase?.behaviors)
          ? rawPhase.behaviors.map((rawBehavior, behaviorIndex) => {
              const behaviorClass = requireText(
                rawBehavior?.behaviorClass,
                `${phaseId}.behaviors[${behaviorIndex}].behaviorClass`
              );
              if (!SUPPORTED_BEHAVIOR_CLASSES.includes(behaviorClass)) {
                throw new Error(`Unsupported Morning Brush behavior class "${behaviorClass}".`);
              }
              const animationId = requireText(
                rawBehavior?.animationId,
                `${phaseId}.behaviors[${behaviorIndex}].animationId`
              );
              if (!MORNING_BRUSH_ANIMATION_IDS.includes(animationId)) {
                throw new Error(`Morning Brush references unknown Animation "${animationId}".`);
              }
              return {
                behaviorId: requireText(
                  rawBehavior?.behaviorId,
                  `${phaseId}.behaviors[${behaviorIndex}].behaviorId`
                ),
                behaviorLabel: requireText(
                  rawBehavior?.behaviorLabel,
                  `${phaseId}.behaviors[${behaviorIndex}].behaviorLabel`
                ),
                animationId,
                behaviorClass,
                requiredLoops: requirePositiveInteger(
                  rawBehavior?.requiredLoops,
                  `${phaseId}.behaviors[${behaviorIndex}].requiredLoops`
                ),
              };
            })
          : [];
        if (behaviors.length === 0) {
          throw new Error(`Morning Brush phase "${phaseId}" must define Behaviors.`);
        }
        return {
          phaseId,
          phaseLabel: requireText(rawPhase?.phaseLabel, `${phaseId}.phaseLabel`),
          semanticTargetMs: requirePositiveInteger(
            rawPhase?.semanticTargetMs,
            `${phaseId}.semanticTargetMs`
          ),
          behaviors,
        };
      })
    : [];
  if (phases.map((phase) => phase.phaseId).join(",") !== "preparing,engaged,finishing") {
    throw new Error("Morning Brush phases must be preparing, engaged, finishing in order.");
  }
  const semanticTargetMs = requirePositiveInteger(config.semanticTargetMs, "semanticTargetMs");
  if (phases.reduce((total, phase) => total + phase.semanticTargetMs, 0) !== semanticTargetMs) {
    throw new Error("Morning Brush Phase targets must equal the Activity semantic target.");
  }
  const overlayId = requireText(config.overlayId, "overlayId");
  if (overlayId !== MORNING_BRUSH_OVERLAY_ID) {
    throw new Error(`Morning Brush overlay "${overlayId}" is not allowed.`);
  }
  return {
    version: requirePositiveInteger(config.version, "version"),
    activityId: requireText(config.activityId, "activityId"),
    activityLabel: requireText(config.activityLabel, "activityLabel"),
    routineId: requireText(config.routineId, "routineId"),
    semanticTargetMs,
    targetId: requireText(config.targetId, "targetId"),
    targetLabel: requireText(config.targetLabel, "targetLabel"),
    overlayId,
    presentationNote: requireText(config.presentationNote, "presentationNote"),
    phases,
  };
}

function loadMorningBrushPreviewConfig(configPath = DEFAULT_MORNING_BRUSH_CONFIG_PATH) {
  let rawConfig = null;
  try {
    rawConfig = JSON.parse(fs.readFileSync(configPath, "utf8"));
  } catch (error) {
    throw new Error(`Failed to load Morning Brush config: ${error.message || String(error)}`);
  }
  return normalizeMorningBrushPreviewConfig(rawConfig);
}

function normalizeMorningDressPreviewConfig(rawConfig) {
  const config = rawConfig && typeof rawConfig === "object" ? rawConfig : {};
  const phases = Array.isArray(config.phases)
    ? config.phases.map((rawPhase, phaseIndex) => {
        const phaseId = requireText(rawPhase?.phaseId, `phases[${phaseIndex}].phaseId`);
        const behaviors = Array.isArray(rawPhase?.behaviors)
          ? rawPhase.behaviors.map((rawBehavior, behaviorIndex) => {
              const behaviorClass = requireText(
                rawBehavior?.behaviorClass,
                `${phaseId}.behaviors[${behaviorIndex}].behaviorClass`
              );
              if (!SUPPORTED_BEHAVIOR_CLASSES.includes(behaviorClass)) {
                throw new Error(`Unsupported Morning Dress behavior class "${behaviorClass}".`);
              }
              const animationId = requireText(
                rawBehavior?.animationId,
                `${phaseId}.behaviors[${behaviorIndex}].animationId`
              );
              if (!MORNING_DRESS_ANIMATION_IDS.includes(animationId)) {
                throw new Error(`Morning Dress references unknown Animation "${animationId}".`);
              }
              return {
                behaviorId: requireText(
                  rawBehavior?.behaviorId,
                  `${phaseId}.behaviors[${behaviorIndex}].behaviorId`
                ),
                behaviorLabel: requireText(
                  rawBehavior?.behaviorLabel,
                  `${phaseId}.behaviors[${behaviorIndex}].behaviorLabel`
                ),
                animationId,
                behaviorClass,
                requiredLoops: requirePositiveInteger(
                  rawBehavior?.requiredLoops,
                  `${phaseId}.behaviors[${behaviorIndex}].requiredLoops`
                ),
              };
            })
          : [];
        if (behaviors.length === 0) {
          throw new Error(`Morning Dress phase "${phaseId}" must define Behaviors.`);
        }
        return {
          phaseId,
          phaseLabel: requireText(rawPhase?.phaseLabel, `${phaseId}.phaseLabel`),
          semanticTargetMs: requirePositiveInteger(
            rawPhase?.semanticTargetMs,
            `${phaseId}.semanticTargetMs`
          ),
          behaviors,
        };
      })
    : [];
  if (phases.map((phase) => phase.phaseId).join(",") !== "preparing,changing,finishing") {
    throw new Error("Morning Dress phases must be preparing, changing, finishing in order.");
  }
  const semanticTargetMs = requirePositiveInteger(config.semanticTargetMs, "semanticTargetMs");
  if (phases.reduce((total, phase) => total + phase.semanticTargetMs, 0) !== semanticTargetMs) {
    throw new Error("Morning Dress Phase targets must equal the Activity semantic target.");
  }
  const activityId = requireText(config.activityId, "activityId");
  if (activityId !== "get_dressed") {
    throw new Error(`Morning Dress Activity "${activityId}" is not allowed.`);
  }
  const routineId = requireText(config.routineId, "routineId");
  if (routineId !== "morning_routine") {
    throw new Error(`Morning Dress Routine "${routineId}" is not allowed.`);
  }
  const overlayId = requireText(config.overlayId, "overlayId");
  if (overlayId !== MORNING_DRESS_OVERLAY_ID) {
    throw new Error(`Morning Dress overlay "${overlayId}" is not allowed.`);
  }
  const outfitChangeState = requireText(config.outfitChangeState, "outfitChangeState");
  if (outfitChangeState !== "placeholder_only") {
    throw new Error('Morning Dress outfitChangeState must be "placeholder_only".');
  }
  if (config.clothingPixelsChanged !== false) {
    throw new Error("Morning Dress clothingPixelsChanged must be false.");
  }
  const persistence = requireText(config.persistence, "persistence");
  if (persistence !== "none") {
    throw new Error('Morning Dress persistence must be "none".');
  }
  return {
    version: requirePositiveInteger(config.version, "version"),
    activityId,
    activityLabel: requireText(config.activityLabel, "activityLabel"),
    routineId,
    semanticTargetMs,
    targetId: requireText(config.targetId, "targetId"),
    targetLabel: requireText(config.targetLabel, "targetLabel"),
    overlayId,
    presentationNote: requireText(config.presentationNote, "presentationNote"),
    outfitChangeState,
    clothingPixelsChanged: false,
    persistence,
    fromOutfitLabel: requireText(config.fromOutfitLabel, "fromOutfitLabel"),
    toOutfitLabel: requireText(config.toOutfitLabel, "toOutfitLabel"),
    phases,
  };
}

function loadMorningDressPreviewConfig(configPath = DEFAULT_MORNING_DRESS_CONFIG_PATH) {
  let rawConfig = null;
  try {
    rawConfig = JSON.parse(fs.readFileSync(configPath, "utf8"));
  } catch (error) {
    throw new Error(`Failed to load Morning Dress config: ${error.message || String(error)}`);
  }
  return normalizeMorningDressPreviewConfig(rawConfig);
}

class CoreDayActivityRuntime {
  constructor({
    mode,
    rate,
    animationFacts,
    morningBrushConfig = null,
    morningDressConfig = null,
    fullDayConfig = null,
  }) {
    this._mode = mode;
    this._rate = rate;
    this._animationFacts = clone(animationFacts);
    this._morningBrushConfig = morningBrushConfig
      ? normalizeMorningBrushPreviewConfig(morningBrushConfig)
      : null;
    this._morningDressConfig = morningDressConfig
      ? normalizeMorningDressPreviewConfig(morningDressConfig)
      : null;
    this._fullDayConfig = fullDayConfig
      ? normalizeFullDaySkeletonPreviewConfig(fullDayConfig)
      : null;
    this._snapshot = null;
    this._revision = 0;
    this._phaseIndex = -1;
    this._activityStartedAtPresentationMs = null;
    this._phaseStartedAtPresentationMs = null;
    this._phaseStartedAtSimulatedMs = null;
    this._lastPresentationTimeMs = null;
    this._lastSimulatedTimeMs = null;
    this._brushPhaseIndex = -1;
    this._brushBehaviorIndex = -1;
    this._brushStartedAtPresentationMs = null;
    this._brushPhaseStartedAtSimulatedMs = null;
    this._brushBehaviorStartedAtPresentationMs = null;
    this._brushCompletedSemanticMs = 0;
    this._dressPhaseIndex = -1;
    this._dressBehaviorIndex = -1;
    this._dressStartedAtPresentationMs = null;
    this._dressPhaseStartedAtSimulatedMs = null;
    this._dressBehaviorStartedAtPresentationMs = null;
    this._dressCompletedSemanticMs = 0;
    this._fullDayAnchor = null;
    this._fullDaySteps = [];
    this._fullDayStepIndex = -1;
    this._fullDayAnchorStartedAtPresentationMs = null;
    this._fullDayStepStartedAtPresentationMs = null;
    this._fullDayStepStartedAtSimulatedMs = null;
  }

  startSleep({ simulatedTimeMs, presentationTimeMs }) {
    this._acceptTimes({ simulatedTimeMs, presentationTimeMs });
    this._revision += 1;
    this._snapshot = {
      sessionStatus: "running",
      routineId: "sleep_block",
      routineLabel: "Sleep Block",
      activityId: "sleeping",
      activityLabel: "Sleeping",
      phaseId: "sustained",
      phaseLabel: "Sustained",
      behaviorId: "sleep",
      behaviorLabel: "Sleep",
      animationId: "Sleep",
      behaviorClass: "sustained",
      heldCondition: "routine_boundary",
      simulatedTimeMs,
      presentationElapsedMs: 0,
      animationLoopMs: calculateAnimationLoopMs(this._animationFacts, "Sleep"),
      previewTimePaused: false,
      revision: this._revision,
      nextLabel: "Morning Routine / Waking Up",
      enteredAtPresentationMs: presentationTimeMs,
      mode: this._mode,
      rate: this._rate,
    };
    return this.getSnapshot();
  }

  startWakingUp({ simulatedTimeMs, presentationTimeMs }) {
    this._acceptTimes({ simulatedTimeMs, presentationTimeMs });
    this._activityStartedAtPresentationMs = presentationTimeMs;
    this._phaseIndex = 0;
    return this._enterWakingPhase({ simulatedTimeMs, presentationTimeMs });
  }

  startBrushingTeeth({ simulatedTimeMs, presentationTimeMs }) {
    if (!this._morningBrushConfig) {
      throw new Error("Morning Brush config is unavailable.");
    }
    this._acceptTimes({ simulatedTimeMs, presentationTimeMs });
    this._activityStartedAtPresentationMs = presentationTimeMs;
    this._brushStartedAtPresentationMs = presentationTimeMs;
    this._brushCompletedSemanticMs = 0;
    this._brushPhaseIndex = 0;
    this._brushBehaviorIndex = 0;
    return this._enterBrushBehavior({ simulatedTimeMs, presentationTimeMs, phaseChanged: true });
  }

  startGettingDressed({ simulatedTimeMs, presentationTimeMs }) {
    if (!this._morningDressConfig) {
      throw new Error("Morning Dress config is unavailable.");
    }
    this._acceptTimes({ simulatedTimeMs, presentationTimeMs });
    this._activityStartedAtPresentationMs = presentationTimeMs;
    this._dressStartedAtPresentationMs = presentationTimeMs;
    this._dressCompletedSemanticMs = 0;
    this._dressPhaseIndex = 0;
    this._dressBehaviorIndex = 0;
    return this._enterDressBehavior({ simulatedTimeMs, presentationTimeMs, phaseChanged: true });
  }

  startFullDayAnchor({ anchorNumber, simulatedTimeMs, presentationTimeMs }) {
    if (!this._fullDayConfig) {
      throw new Error("Full-Day Skeleton config is unavailable.");
    }
    const anchor = this._fullDayConfig.anchors.find(
      (candidate) => candidate.anchorNumber === Number(anchorNumber)
    );
    if (!anchor) {
      throw new Error(`Full-Day Skeleton anchor "${anchorNumber}" is unavailable.`);
    }
    const steps = buildFullDayAnchorSteps(this._fullDayConfig, anchor);
    this._acceptTimes({ simulatedTimeMs, presentationTimeMs });
    this._activityStartedAtPresentationMs = presentationTimeMs;
    this._fullDayAnchor = anchor;
    this._fullDaySteps = steps;
    this._fullDayStepIndex = 0;
    this._fullDayAnchorStartedAtPresentationMs = presentationTimeMs;
    return this._enterFullDayStep({ simulatedTimeMs, presentationTimeMs });
  }

  advance({ simulatedTimeMs, presentationTimeMs }) {
    if (!this._snapshot || this._snapshot.sessionStatus !== "running") {
      return this.getSnapshot();
    }
    if (this._snapshot.fullDayActivity) {
      this._acceptTimes({ simulatedTimeMs, presentationTimeMs });
      return this._advanceFullDayActivity({ simulatedTimeMs, presentationTimeMs });
    }
    if (this._snapshot.activityId === "brush_teeth") {
      this._acceptTimes({ simulatedTimeMs, presentationTimeMs });
      return this._advanceBrushingTeeth({ simulatedTimeMs, presentationTimeMs });
    }
    if (this._snapshot.activityId === "get_dressed") {
      this._acceptTimes({ simulatedTimeMs, presentationTimeMs });
      return this._advanceGettingDressed({ simulatedTimeMs, presentationTimeMs });
    }
    if (this._snapshot.activityId !== "waking_up") {
      return this.getSnapshot();
    }

    this._acceptTimes({ simulatedTimeMs, presentationTimeMs });

    const phase = WAKING_PHASES[this._phaseIndex];
    const animationLoopMs = calculateAnimationLoopMs(this._animationFacts, phase.animationId);
    const requiredLoops = resolveRequiredLoops({
      mode: this._mode,
      rate: this._rate,
      phase,
      animationLoopMs,
    });
    const semanticElapsedMs = Math.max(0, simulatedTimeMs - this._phaseStartedAtSimulatedMs);
    const behaviorPresentationElapsedMs = Math.max(
      0,
      presentationTimeMs - this._phaseStartedAtPresentationMs
    );
    const completedLoops = Math.floor(behaviorPresentationElapsedMs / animationLoopMs + 1e-9);
    const semanticEligible =
      phase.semanticTargetMs === 0 || semanticElapsedMs >= phase.semanticTargetMs;
    const visualEligible = completedLoops >= requiredLoops;

    if (semanticEligible && visualEligible) {
      if (this._phaseIndex >= WAKING_PHASES.length - 1) {
        if (this._morningBrushConfig) {
          return this.startBrushingTeeth({ simulatedTimeMs, presentationTimeMs });
        }
        this._revision += 1;
        this._snapshot = {
          sessionStatus: "completed",
          outcome: "preview_scope_complete",
          routineId: null,
          routineLabel: null,
          activityId: null,
          activityLabel: null,
          phaseId: null,
          phaseLabel: null,
          behaviorId: null,
          behaviorLabel: null,
          animationId: null,
          behaviorClass: null,
          heldCondition: null,
          simulatedTimeMs,
          semanticElapsedMs: 180000,
          semanticTargetMs: 180000,
          presentationElapsedMs: presentationTimeMs - this._activityStartedAtPresentationMs,
          behaviorPresentationElapsedMs,
          animationLoopMs,
          completedLoops,
          requiredLoops,
          previewTimePaused: false,
          revision: this._revision,
          nextLabel: "Ambient",
          mode: this._mode,
          rate: this._rate,
        };
        return this.getSnapshot();
      }

      this._phaseIndex += 1;
      return this._enterWakingPhase({ simulatedTimeMs, presentationTimeMs });
    }

    const previewTimePaused =
      this._mode === "preview" &&
      (phase.behaviorClass === "one_shot_bridge" || (semanticEligible && !visualEligible));
    this._snapshot = this._buildWakingSnapshot({
      simulatedTimeMs,
      presentationTimeMs,
      semanticElapsedMs,
      behaviorPresentationElapsedMs,
      animationLoopMs,
      completedLoops,
      requiredLoops,
      previewTimePaused,
    });
    return this.getSnapshot();
  }

  _advanceBrushingTeeth({ simulatedTimeMs, presentationTimeMs }) {
    const phase = this._morningBrushConfig.phases[this._brushPhaseIndex];
    const behavior = phase.behaviors[this._brushBehaviorIndex];
    const animationLoopMs = calculateAnimationLoopMs(this._animationFacts, behavior.animationId);
    const phaseSemanticElapsedMs = Math.max(
      0,
      simulatedTimeMs - this._brushPhaseStartedAtSimulatedMs
    );
    const behaviorPresentationElapsedMs = Math.max(
      0,
      presentationTimeMs - this._brushBehaviorStartedAtPresentationMs
    );
    const completedLoops = Math.floor(behaviorPresentationElapsedMs / animationLoopMs + 1e-9);
    const behaviorComplete = completedLoops >= behavior.requiredLoops;
    const phaseSemanticEligible = phaseSemanticElapsedMs >= phase.semanticTargetMs;

    if (behaviorComplete) {
      if (this._brushBehaviorIndex < phase.behaviors.length - 1) {
        this._brushBehaviorIndex += 1;
        return this._enterBrushBehavior({
          simulatedTimeMs,
          presentationTimeMs,
          phaseChanged: false,
        });
      }
      if (phaseSemanticEligible) {
        this._brushCompletedSemanticMs += phase.semanticTargetMs;
        if (this._brushPhaseIndex < this._morningBrushConfig.phases.length - 1) {
          this._brushPhaseIndex += 1;
          this._brushBehaviorIndex = 0;
          return this._enterBrushBehavior({
            simulatedTimeMs,
            presentationTimeMs,
            phaseChanged: true,
          });
        }
        return this._completeBrushingTeeth({
          simulatedTimeMs,
          presentationTimeMs,
          behaviorPresentationElapsedMs,
          animationLoopMs,
          completedLoops,
          requiredLoops: behavior.requiredLoops,
        });
      }
    }

    const previewTimePaused = this._mode === "preview" && phaseSemanticEligible;
    this._snapshot = this._buildBrushSnapshot({
      simulatedTimeMs,
      presentationTimeMs,
      phaseSemanticElapsedMs,
      behaviorPresentationElapsedMs,
      animationLoopMs,
      completedLoops,
      previewTimePaused,
    });
    return this.getSnapshot();
  }

  _enterBrushBehavior({ simulatedTimeMs, presentationTimeMs, phaseChanged }) {
    if (phaseChanged) {
      this._brushPhaseStartedAtSimulatedMs = simulatedTimeMs;
    }
    const phaseSemanticElapsedMs = Math.max(
      0,
      simulatedTimeMs - this._brushPhaseStartedAtSimulatedMs
    );
    this._brushBehaviorStartedAtPresentationMs = presentationTimeMs;
    this._revision += 1;
    this._snapshot = this._buildBrushSnapshot({
      simulatedTimeMs,
      presentationTimeMs,
      phaseSemanticElapsedMs,
      behaviorPresentationElapsedMs: 0,
      animationLoopMs: calculateAnimationLoopMs(
        this._animationFacts,
        this._morningBrushConfig.phases[this._brushPhaseIndex].behaviors[
          this._brushBehaviorIndex
        ].animationId
      ),
      completedLoops: 0,
      previewTimePaused:
        !phaseChanged &&
        this._mode === "preview" &&
        simulatedTimeMs - this._brushPhaseStartedAtSimulatedMs >=
          this._morningBrushConfig.phases[this._brushPhaseIndex].semanticTargetMs,
    });
    return this.getSnapshot();
  }

  _buildBrushSnapshot({
    simulatedTimeMs,
    presentationTimeMs,
    phaseSemanticElapsedMs,
    behaviorPresentationElapsedMs,
    animationLoopMs,
    completedLoops,
    previewTimePaused,
  }) {
    const config = this._morningBrushConfig;
    const phase = config.phases[this._brushPhaseIndex];
    const behavior = phase.behaviors[this._brushBehaviorIndex];
    const nextBehavior = phase.behaviors[this._brushBehaviorIndex + 1];
    const nextPhase = config.phases[this._brushPhaseIndex + 1];
    return {
      sessionStatus: "running",
      outcome: null,
      routineId: config.routineId,
      routineLabel: "Morning Routine",
      activityId: config.activityId,
      activityLabel: config.activityLabel,
      phaseId: phase.phaseId,
      phaseLabel: phase.phaseLabel,
      behaviorId: behavior.behaviorId,
      behaviorLabel: behavior.behaviorLabel,
      animationId: behavior.animationId,
      animationLabel: `${behavior.animationId} (placeholder for ${behavior.behaviorLabel})`,
      behaviorClass: behavior.behaviorClass,
      heldCondition: previewTimePaused ? "presentation_fence" : null,
      targetId: config.targetId,
      targetLabel: config.targetLabel,
      targetAcquired: true,
      stationActive: true,
      overlayId: config.overlayId,
      presentationNote: config.presentationNote,
      simulatedTimeMs,
      semanticElapsedMs:
        this._brushCompletedSemanticMs + Math.min(phaseSemanticElapsedMs, phase.semanticTargetMs),
      semanticTargetMs: config.semanticTargetMs,
      phaseSemanticElapsedMs: Math.min(phaseSemanticElapsedMs, phase.semanticTargetMs),
      phaseSemanticTargetMs: phase.semanticTargetMs,
      presentationElapsedMs: presentationTimeMs - this._brushStartedAtPresentationMs,
      behaviorPresentationElapsedMs,
      animationLoopMs,
      completedLoops,
      requiredLoops: behavior.requiredLoops,
      previewTimePaused,
      revision: this._revision,
      nextLabel: nextBehavior
        ? nextBehavior.behaviorLabel
        : nextPhase
          ? `${nextPhase.phaseLabel} / ${nextPhase.behaviors[0].behaviorLabel}`
          : "Getting Dressed not in this run -> Ambient",
      mode: this._mode,
      rate: this._rate,
    };
  }

  _completeBrushingTeeth({
    simulatedTimeMs,
    presentationTimeMs,
    behaviorPresentationElapsedMs,
    animationLoopMs,
    completedLoops,
    requiredLoops,
  }) {
    if (this._morningDressConfig) {
      return this.startGettingDressed({ simulatedTimeMs, presentationTimeMs });
    }
    this._revision += 1;
    this._snapshot = {
      sessionStatus: "completed",
      outcome: "preview_scope_complete",
      routineId: null,
      routineLabel: null,
      activityId: null,
      activityLabel: null,
      phaseId: null,
      phaseLabel: null,
      behaviorId: null,
      behaviorLabel: null,
      animationId: null,
      animationLabel: null,
      behaviorClass: null,
      heldCondition: null,
      targetId: null,
      targetLabel: null,
      targetAcquired: false,
      stationActive: false,
      overlayId: null,
      presentationNote: null,
      simulatedTimeMs,
      semanticElapsedMs: this._morningBrushConfig.semanticTargetMs,
      semanticTargetMs: this._morningBrushConfig.semanticTargetMs,
      presentationElapsedMs: presentationTimeMs - this._brushStartedAtPresentationMs,
      behaviorPresentationElapsedMs,
      animationLoopMs,
      completedLoops,
      requiredLoops,
      previewTimePaused: false,
      revision: this._revision,
      nextLabel: "Getting Dressed not in this run -> Ambient",
      mode: this._mode,
      rate: this._rate,
    };
    return this.getSnapshot();
  }

  _advanceGettingDressed({ simulatedTimeMs, presentationTimeMs }) {
    const phase = this._morningDressConfig.phases[this._dressPhaseIndex];
    const behavior = phase.behaviors[this._dressBehaviorIndex];
    const animationLoopMs = calculateAnimationLoopMs(this._animationFacts, behavior.animationId);
    const phaseSemanticElapsedMs = Math.max(
      0,
      simulatedTimeMs - this._dressPhaseStartedAtSimulatedMs
    );
    const behaviorPresentationElapsedMs = Math.max(
      0,
      presentationTimeMs - this._dressBehaviorStartedAtPresentationMs
    );
    const completedLoops = Math.floor(behaviorPresentationElapsedMs / animationLoopMs + 1e-9);
    const behaviorComplete = completedLoops >= behavior.requiredLoops;
    const phaseSemanticEligible = phaseSemanticElapsedMs >= phase.semanticTargetMs;

    if (behaviorComplete) {
      if (this._dressBehaviorIndex < phase.behaviors.length - 1) {
        this._dressBehaviorIndex += 1;
        return this._enterDressBehavior({
          simulatedTimeMs,
          presentationTimeMs,
          phaseChanged: false,
        });
      }
      if (phaseSemanticEligible) {
        this._dressCompletedSemanticMs += phase.semanticTargetMs;
        if (this._dressPhaseIndex < this._morningDressConfig.phases.length - 1) {
          this._dressPhaseIndex += 1;
          this._dressBehaviorIndex = 0;
          return this._enterDressBehavior({
            simulatedTimeMs,
            presentationTimeMs,
            phaseChanged: true,
          });
        }
        return this._completeGettingDressed({
          simulatedTimeMs,
          presentationTimeMs,
          behaviorPresentationElapsedMs,
          animationLoopMs,
          completedLoops,
          requiredLoops: behavior.requiredLoops,
        });
      }
    }

    const previewTimePaused = this._mode === "preview" && phaseSemanticEligible;
    this._snapshot = this._buildDressSnapshot({
      simulatedTimeMs,
      presentationTimeMs,
      phaseSemanticElapsedMs,
      behaviorPresentationElapsedMs,
      animationLoopMs,
      completedLoops,
      previewTimePaused,
    });
    return this.getSnapshot();
  }

  _enterDressBehavior({ simulatedTimeMs, presentationTimeMs, phaseChanged }) {
    if (phaseChanged) {
      this._dressPhaseStartedAtSimulatedMs = simulatedTimeMs;
    }
    const phaseSemanticElapsedMs = Math.max(
      0,
      simulatedTimeMs - this._dressPhaseStartedAtSimulatedMs
    );
    this._dressBehaviorStartedAtPresentationMs = presentationTimeMs;
    this._revision += 1;
    this._snapshot = this._buildDressSnapshot({
      simulatedTimeMs,
      presentationTimeMs,
      phaseSemanticElapsedMs,
      behaviorPresentationElapsedMs: 0,
      animationLoopMs: calculateAnimationLoopMs(
        this._animationFacts,
        this._morningDressConfig.phases[this._dressPhaseIndex].behaviors[
          this._dressBehaviorIndex
        ].animationId
      ),
      completedLoops: 0,
      previewTimePaused:
        !phaseChanged &&
        this._mode === "preview" &&
        simulatedTimeMs - this._dressPhaseStartedAtSimulatedMs >=
          this._morningDressConfig.phases[this._dressPhaseIndex].semanticTargetMs,
    });
    return this.getSnapshot();
  }

  _buildDressSnapshot({
    simulatedTimeMs,
    presentationTimeMs,
    phaseSemanticElapsedMs,
    behaviorPresentationElapsedMs,
    animationLoopMs,
    completedLoops,
    previewTimePaused,
  }) {
    const config = this._morningDressConfig;
    const phase = config.phases[this._dressPhaseIndex];
    const behavior = phase.behaviors[this._dressBehaviorIndex];
    const nextBehavior = phase.behaviors[this._dressBehaviorIndex + 1];
    const nextPhase = config.phases[this._dressPhaseIndex + 1];
    return {
      sessionStatus: "running",
      outcome: null,
      routineId: config.routineId,
      routineLabel: "Morning Routine",
      activityId: config.activityId,
      activityLabel: config.activityLabel,
      phaseId: phase.phaseId,
      phaseLabel: phase.phaseLabel,
      behaviorId: behavior.behaviorId,
      behaviorLabel: behavior.behaviorLabel,
      animationId: behavior.animationId,
      animationLabel: `${behavior.animationId} (placeholder for ${behavior.behaviorLabel})`,
      behaviorClass: behavior.behaviorClass,
      heldCondition: previewTimePaused ? "presentation_fence" : null,
      targetId: config.targetId,
      targetLabel: config.targetLabel,
      targetAcquired: true,
      stationActive: true,
      overlayId: config.overlayId,
      presentationNote: config.presentationNote,
      outfitChangeState: config.outfitChangeState,
      clothingPixelsChanged: config.clothingPixelsChanged,
      persistence: config.persistence,
      fromOutfitLabel: config.fromOutfitLabel,
      toOutfitLabel: config.toOutfitLabel,
      simulatedTimeMs,
      semanticElapsedMs:
        this._dressCompletedSemanticMs + Math.min(phaseSemanticElapsedMs, phase.semanticTargetMs),
      semanticTargetMs: config.semanticTargetMs,
      phaseSemanticElapsedMs: Math.min(phaseSemanticElapsedMs, phase.semanticTargetMs),
      phaseSemanticTargetMs: phase.semanticTargetMs,
      presentationElapsedMs: presentationTimeMs - this._dressStartedAtPresentationMs,
      behaviorPresentationElapsedMs,
      animationLoopMs,
      completedLoops,
      requiredLoops: behavior.requiredLoops,
      previewTimePaused,
      revision: this._revision,
      nextLabel: nextBehavior
        ? nextBehavior.behaviorLabel
        : nextPhase
          ? `${nextPhase.phaseLabel} / ${nextPhase.behaviors[0].behaviorLabel}`
          : "Breakfast not in this run -> Ambient",
      mode: this._mode,
      rate: this._rate,
    };
  }

  _completeGettingDressed({
    simulatedTimeMs,
    presentationTimeMs,
    behaviorPresentationElapsedMs,
    animationLoopMs,
    completedLoops,
    requiredLoops,
  }) {
    if (this._fullDayConfig) {
      this._revision += 1;
      this._snapshot = {
        sessionStatus: "routine_complete_hold",
        outcome: "routine_complete_hold",
        completionLabel: "Morning Routine placeholder preview complete -> Breakfast",
        fullDayActivity: true,
        anchorNumber: 1,
        anchorCount: 9,
        routineId: "morning_routine",
        routineLabel: "Morning Routine",
        activityId: "get_dressed",
        activityLabel: "Getting Dressed",
        phaseId: "finishing",
        phaseLabel: "Finishing",
        behaviorId: "ready_for_breakfast",
        behaviorLabel: "Ready For Breakfast",
        animationId: null,
        animationLabel: null,
        behaviorClass: "finite_repeated",
        heldCondition: "routine_complete_hold",
        targetId: null,
        targetLabel: null,
        targetAcquired: false,
        stationActive: false,
        overlayId: null,
        presentationNote: "placeholder wardrobe presentation; clothing appearance unchanged",
        outfitChangeState: this._morningDressConfig.outfitChangeState,
        clothingPixelsChanged: this._morningDressConfig.clothingPixelsChanged,
        persistence: this._morningDressConfig.persistence,
        fromOutfitLabel: this._morningDressConfig.fromOutfitLabel,
        toOutfitLabel: this._morningDressConfig.toOutfitLabel,
        simulatedTimeMs,
        semanticElapsedMs: this._morningDressConfig.semanticTargetMs,
        semanticTargetMs: this._morningDressConfig.semanticTargetMs,
        presentationElapsedMs: presentationTimeMs - this._dressStartedAtPresentationMs,
        behaviorPresentationElapsedMs,
        animationLoopMs,
        completedLoops,
        requiredLoops,
        previewTimePaused: true,
        revision: this._revision,
        nextLabel: "Breakfast / Prepare Breakfast",
        mode: this._mode,
        rate: this._rate,
      };
      return this.getSnapshot();
    }
    this._revision += 1;
    this._snapshot = {
      sessionStatus: "completed",
      outcome: "morning_routine_preview_complete",
      completionLabel: "Morning Routine placeholder preview complete -> Ambient",
      routineId: null,
      routineLabel: null,
      activityId: null,
      activityLabel: null,
      phaseId: null,
      phaseLabel: null,
      behaviorId: null,
      behaviorLabel: null,
      animationId: null,
      animationLabel: null,
      behaviorClass: null,
      heldCondition: null,
      targetId: null,
      targetLabel: null,
      targetAcquired: false,
      stationActive: false,
      overlayId: null,
      presentationNote: null,
      outfitChangeState: this._morningDressConfig.outfitChangeState,
      clothingPixelsChanged: this._morningDressConfig.clothingPixelsChanged,
      persistence: this._morningDressConfig.persistence,
      fromOutfitLabel: this._morningDressConfig.fromOutfitLabel,
      toOutfitLabel: this._morningDressConfig.toOutfitLabel,
      simulatedTimeMs,
      semanticElapsedMs: this._morningDressConfig.semanticTargetMs,
      semanticTargetMs: this._morningDressConfig.semanticTargetMs,
      presentationElapsedMs: presentationTimeMs - this._dressStartedAtPresentationMs,
      behaviorPresentationElapsedMs,
      animationLoopMs,
      completedLoops,
      requiredLoops,
      previewTimePaused: false,
      revision: this._revision,
      nextLabel: "Breakfast not in this run -> Ambient",
      mode: this._mode,
      rate: this._rate,
    };
    return this.getSnapshot();
  }

  _enterFullDayStep({ simulatedTimeMs, presentationTimeMs }) {
    this._fullDayStepStartedAtSimulatedMs = simulatedTimeMs;
    this._fullDayStepStartedAtPresentationMs = presentationTimeMs;
    this._revision += 1;
    this._snapshot = this._buildFullDayStepSnapshot({
      simulatedTimeMs,
      presentationTimeMs,
      semanticElapsedMs: 0,
      behaviorPresentationElapsedMs: 0,
      completedLoops: 0,
      previewTimePaused: false,
      confirmationFenceComplete: false,
    });
    return this.getSnapshot();
  }

  _advanceFullDayActivity({ simulatedTimeMs, presentationTimeMs }) {
    const step = this._fullDaySteps[this._fullDayStepIndex];
    const animationLoopMs = calculateAnimationLoopMs(this._animationFacts, step.animationId);
    const behaviorPresentationElapsedMs = Math.max(
      0,
      presentationTimeMs - this._fullDayStepStartedAtPresentationMs
    );
    const completedLoops = Math.floor(behaviorPresentationElapsedMs / animationLoopMs + 1e-9);
    const visualEligible = completedLoops >= step.requiredLoops;

    if (step.behaviorClass === "sustained") {
      if (visualEligible) {
        if (step.terminal) {
          return this._completeFullDayPreview({
            simulatedTimeMs,
            presentationTimeMs,
            behaviorPresentationElapsedMs,
            animationLoopMs,
            completedLoops,
          });
        }
        this._snapshot = this._buildFullDayStepSnapshot({
          simulatedTimeMs,
          presentationTimeMs,
          semanticElapsedMs: null,
          behaviorPresentationElapsedMs,
          completedLoops,
          previewTimePaused: true,
          confirmationFenceComplete: true,
        });
        return this.getSnapshot();
      }
      this._snapshot = this._buildFullDayStepSnapshot({
        simulatedTimeMs,
        presentationTimeMs,
        semanticElapsedMs: null,
        behaviorPresentationElapsedMs,
        completedLoops,
        previewTimePaused: false,
        confirmationFenceComplete: false,
      });
      return this.getSnapshot();
    }

    const semanticElapsedMs = Math.max(
      0,
      simulatedTimeMs - this._fullDayStepStartedAtSimulatedMs
    );
    const semanticEligible = semanticElapsedMs >= step.semanticTargetMs;
    if (semanticEligible && visualEligible) {
      if (this._fullDayStepIndex < this._fullDaySteps.length - 1) {
        this._fullDayStepIndex += 1;
        return this._enterFullDayStep({ simulatedTimeMs, presentationTimeMs });
      }
      return this._holdFullDayRoutineComplete({
        simulatedTimeMs,
        presentationTimeMs,
        behaviorPresentationElapsedMs,
        animationLoopMs,
        completedLoops,
      });
    }

    this._snapshot = this._buildFullDayStepSnapshot({
      simulatedTimeMs,
      presentationTimeMs,
      semanticElapsedMs,
      behaviorPresentationElapsedMs,
      completedLoops,
      previewTimePaused: this._mode === "preview" && semanticEligible,
      confirmationFenceComplete: false,
    });
    return this.getSnapshot();
  }

  _completeFullDayPreview({
    simulatedTimeMs,
    presentationTimeMs,
    behaviorPresentationElapsedMs,
    animationLoopMs,
    completedLoops,
  }) {
    const step = this._fullDaySteps[this._fullDayStepIndex];
    this._revision += 1;
    this._snapshot = {
      sessionStatus: "completed",
      outcome: "full_day_skeleton_preview_complete",
      completionLabel: "Full-Day Skeleton preview complete -> Ambient",
      finalSleepEntered: true,
      placeholderSummary: "meal/activity/outfit art remains placeholder",
      fullDayActivity: true,
      anchorNumber: 9,
      anchorCount: 9,
      routineId: null,
      routineLabel: null,
      activityId: null,
      activityLabel: null,
      phaseId: null,
      phaseLabel: null,
      behaviorId: null,
      behaviorLabel: null,
      animationId: null,
      animationLabel: null,
      behaviorClass: null,
      heldCondition: null,
      confirmationFenceComplete: true,
      targetId: null,
      targetLabel: null,
      targetAcquired: false,
      stationActive: false,
      overlayId: null,
      presentationStateId: null,
      presentationNote: "final Sleep entered; overnight duration and next-day rollover not simulated",
      mealVariant: null,
      clothingPixelsChanged: false,
      persistence: "none",
      simulatedTimeMs,
      semanticElapsedMs: null,
      semanticTargetMs: null,
      phaseSemanticElapsedMs: null,
      phaseSemanticTargetMs: null,
      presentationElapsedMs: presentationTimeMs - this._fullDayAnchorStartedAtPresentationMs,
      behaviorPresentationElapsedMs,
      animationLoopMs,
      completedLoops,
      requiredLoops: step.requiredLoops,
      previewTimePaused: false,
      revision: this._revision,
      nextLabel: "Ambient",
      mode: this._mode,
      rate: this._rate,
    };
    return this.getSnapshot();
  }

  _buildFullDayStepSnapshot({
    simulatedTimeMs,
    presentationTimeMs,
    semanticElapsedMs,
    behaviorPresentationElapsedMs,
    completedLoops,
    previewTimePaused,
    confirmationFenceComplete,
  }) {
    const step = this._fullDaySteps[this._fullDayStepIndex];
    const nextStep = this._fullDaySteps[this._fullDayStepIndex + 1] || null;
    const animationLoopMs = calculateAnimationLoopMs(this._animationFacts, step.animationId);
    return {
      sessionStatus: "running",
      outcome: null,
      fullDayActivity: true,
      anchorNumber: step.anchorNumber,
      anchorCount: 9,
      routineId: step.routineId,
      routineLabel: step.routineLabel,
      activityId: step.activityId,
      activityLabel: step.activityLabel,
      phaseId: step.phaseId,
      phaseLabel: step.phaseLabel,
      behaviorId: step.behaviorId,
      behaviorLabel: step.behaviorLabel,
      animationId: step.animationId,
      animationLabel: `${step.animationId} (placeholder for ${step.behaviorLabel})`,
      behaviorClass: step.behaviorClass,
      heldCondition: confirmationFenceComplete
        ? "routine_boundary"
        : previewTimePaused
          ? "presentation_fence"
          : null,
      confirmationFenceComplete,
      targetId: step.targetId,
      targetLabel: step.targetLabel,
      targetAcquired: Boolean(step.targetId),
      stationActive: Boolean(step.targetId),
      overlayId: step.overlayId,
      presentationStateId: step.presentationStateId,
      presentationNote: step.presentationNote,
      mealVariant: step.mealVariant,
      clothingPixelsChanged: false,
      persistence: "none",
      simulatedTimeMs,
      semanticElapsedMs:
        semanticElapsedMs == null ? null : Math.min(semanticElapsedMs, step.semanticTargetMs),
      semanticTargetMs: step.semanticTargetMs,
      phaseSemanticElapsedMs:
        semanticElapsedMs == null ? null : Math.min(semanticElapsedMs, step.semanticTargetMs),
      phaseSemanticTargetMs: step.semanticTargetMs,
      presentationElapsedMs: presentationTimeMs - this._fullDayAnchorStartedAtPresentationMs,
      behaviorPresentationElapsedMs,
      animationLoopMs,
      completedLoops,
      requiredLoops: step.requiredLoops,
      previewTimePaused,
      revision: this._revision,
      nextLabel: nextStep
        ? nextStep.activityId === step.activityId
          ? `${nextStep.phaseLabel} / ${nextStep.behaviorLabel}`
          : nextStep.activityLabel
        : step.finalNextLabel,
      mode: this._mode,
      rate: this._rate,
    };
  }

  _holdFullDayRoutineComplete({
    simulatedTimeMs,
    presentationTimeMs,
    behaviorPresentationElapsedMs,
    animationLoopMs,
    completedLoops,
  }) {
    const step = this._fullDaySteps[this._fullDayStepIndex];
    this._revision += 1;
    this._snapshot = {
      ...this._buildFullDayStepSnapshot({
        simulatedTimeMs,
        presentationTimeMs,
        semanticElapsedMs: step.semanticTargetMs,
        behaviorPresentationElapsedMs,
        completedLoops,
        previewTimePaused: true,
        confirmationFenceComplete: true,
      }),
      sessionStatus: "routine_complete_hold",
      outcome: "routine_complete_hold",
      heldCondition: "routine_complete_hold",
      targetId: null,
      targetLabel: null,
      targetAcquired: false,
      stationActive: false,
      overlayId: null,
      animationLoopMs,
      revision: this._revision,
      nextLabel: step.finalNextLabel,
    };
    return this.getSnapshot();
  }

  cancel(reason = "manual_stop", { simulatedTimeMs, presentationTimeMs } = {}) {
    if (!this._snapshot || this._snapshot.sessionStatus !== "running") {
      return this.getSnapshot();
    }
    this._acceptTimes({ simulatedTimeMs, presentationTimeMs });
    const terminalOutfitFacts = {
      outfitChangeState: this._snapshot.outfitChangeState || null,
      clothingPixelsChanged:
        typeof this._snapshot.clothingPixelsChanged === "boolean"
          ? this._snapshot.clothingPixelsChanged
          : null,
      persistence: this._snapshot.persistence || null,
      fromOutfitLabel: this._snapshot.fromOutfitLabel || null,
      toOutfitLabel: this._snapshot.toOutfitLabel || null,
    };
    this._revision += 1;
    this._snapshot = {
      sessionStatus: "cancelled",
      outcome: "cancelled",
      cancelReason: reason,
      routineId: null,
      routineLabel: null,
      activityId: null,
      activityLabel: null,
      phaseId: null,
      phaseLabel: null,
      behaviorId: null,
      behaviorLabel: null,
      animationId: null,
      animationLabel: null,
      behaviorClass: null,
      heldCondition: null,
      targetId: null,
      targetLabel: null,
      targetAcquired: false,
      stationActive: false,
      overlayId: null,
      presentationNote: null,
      ...terminalOutfitFacts,
      simulatedTimeMs,
      semanticElapsedMs: null,
      semanticTargetMs: null,
      presentationElapsedMs:
        this._activityStartedAtPresentationMs == null
          ? 0
          : presentationTimeMs - this._activityStartedAtPresentationMs,
      behaviorPresentationElapsedMs: null,
      animationLoopMs: null,
      completedLoops: null,
      requiredLoops: null,
      previewTimePaused: false,
      revision: this._revision,
      nextLabel: "Ambient",
      mode: this._mode,
      rate: this._rate,
    };
    return this.getSnapshot();
  }

  _acceptTimes({ simulatedTimeMs, presentationTimeMs }) {
    if (!Number.isFinite(Number(simulatedTimeMs)) || !Number.isFinite(Number(presentationTimeMs))) {
      throw new Error("Core Day semantic times must be finite numbers.");
    }
    if (
      this._lastSimulatedTimeMs != null &&
      Number(simulatedTimeMs) < this._lastSimulatedTimeMs
    ) {
      throw new Error("Core Day simulated time cannot move backwards.");
    }
    if (
      this._lastPresentationTimeMs != null &&
      Number(presentationTimeMs) < this._lastPresentationTimeMs
    ) {
      throw new Error("Core Day presentation time cannot move backwards.");
    }
    this._lastSimulatedTimeMs = Number(simulatedTimeMs);
    this._lastPresentationTimeMs = Number(presentationTimeMs);
  }

  _enterWakingPhase({ simulatedTimeMs, presentationTimeMs }) {
    this._phaseStartedAtSimulatedMs = simulatedTimeMs;
    this._phaseStartedAtPresentationMs = presentationTimeMs;
    this._revision += 1;
    this._snapshot = this._buildWakingSnapshot({
      simulatedTimeMs,
      presentationTimeMs,
      semanticElapsedMs: 0,
      behaviorPresentationElapsedMs: 0,
      animationLoopMs: calculateAnimationLoopMs(
        this._animationFacts,
        WAKING_PHASES[this._phaseIndex].animationId
      ),
      completedLoops: 0,
      requiredLoops: resolveRequiredLoops({
        mode: this._mode,
        rate: this._rate,
        phase: WAKING_PHASES[this._phaseIndex],
        animationLoopMs: calculateAnimationLoopMs(
          this._animationFacts,
          WAKING_PHASES[this._phaseIndex].animationId
        ),
      }),
      previewTimePaused:
        this._mode === "preview" &&
        WAKING_PHASES[this._phaseIndex].behaviorClass === "one_shot_bridge",
    });
    return this.getSnapshot();
  }

  _buildWakingSnapshot({
    simulatedTimeMs,
    presentationTimeMs,
    semanticElapsedMs,
    behaviorPresentationElapsedMs,
    animationLoopMs,
    completedLoops,
    requiredLoops,
    previewTimePaused,
  }) {
    const phase = WAKING_PHASES[this._phaseIndex];
    const priorSemanticMs = this._phaseIndex >= 2 ? 90000 : 0;
    return {
      sessionStatus: "running",
      outcome: null,
      routineId: "morning_routine",
      routineLabel: "Morning Routine",
      activityId: "waking_up",
      activityLabel: "Waking Up",
      phaseId: phase.phaseId,
      phaseLabel: phase.phaseLabel,
      behaviorId: phase.behaviorId,
      behaviorLabel: phase.behaviorLabel,
      animationId: phase.animationId,
      behaviorClass: phase.behaviorClass,
      heldCondition: previewTimePaused ? "presentation_fence" : null,
      simulatedTimeMs,
      semanticElapsedMs: priorSemanticMs + Math.min(semanticElapsedMs, phase.semanticTargetMs),
      semanticTargetMs: 180000,
      presentationElapsedMs: presentationTimeMs - this._activityStartedAtPresentationMs,
      behaviorPresentationElapsedMs,
      animationLoopMs,
      completedLoops,
      requiredLoops,
      previewTimePaused,
      revision: this._revision,
      nextLabel: phase.nextLabel,
      mode: this._mode,
      rate: this._rate,
    };
  }

  getSnapshot() {
    return this._snapshot ? clone(this._snapshot) : null;
  }
}

function createCoreDayActivityRuntime(options = {}) {
  return new CoreDayActivityRuntime(options);
}

module.exports = {
  CoreDayActivityRuntime,
  createCoreDayActivityRuntime,
  loadMorningDressPreviewConfig,
  loadMorningBrushPreviewConfig,
  normalizeMorningDressPreviewConfig,
  normalizeMorningBrushPreviewConfig,
};
