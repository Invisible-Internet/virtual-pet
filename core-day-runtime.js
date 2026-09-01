"use strict";

const { SimulationClock } = require("./simulation-clock");
const { LifeScheduler, buildDailyAgenda } = require("./life-scheduler");
const {
  createCoreDayActivityRuntime,
  loadMorningDressPreviewConfig,
  loadMorningBrushPreviewConfig,
} = require("./core-day-activity-runtime");
const {
  buildFullDayFixtureAgenda,
  loadFullDaySkeletonPreviewConfig,
} = require("./core-day-full-day-policy");
const GIRL_MANIFEST = require("./assets/characters/girl/manifest.json");

const CORE_DAY_PREVIEW_MODES = Object.freeze({
  wake: "wake_preview",
  morningBrush: "morning_brush_preview",
  morningDress: "morning_dress_preview",
  fullDaySkeleton: "full_day_skeleton_preview",
});
const CORE_DAY_ROUTINE_IDS = Object.freeze({
  sleep: "sleep_block",
  wakeGetReady: "morning_routine",
});
const WAKE_PREVIEW_RATE = 60;
const WAKE_PREVIEW_START_TIME_MS = Date.UTC(2026, 7, 29, 5, 55, 0);
const CORE_DAY_MOVEMENT_MODES = Object.freeze({
  ambient: "ambient",
  stationary: "stationary",
});
const CORE_DAY_ANIMATION_IDS = Object.freeze([
  "Sleep",
  "Fidget",
  "GetUp",
  "IdleReady",
  "Sit",
  "SitAlt",
  "SitDown",
]);

function buildCoreDayAnimationFacts(manifest = GIRL_MANIFEST) {
  return Object.fromEntries(
    CORE_DAY_ANIMATION_IDS.map((animationId) => {
      const definition = manifest?.states?.[animationId] || {};
      return [
        animationId,
        {
          frameCount: Number(definition.frameCount),
          fps: Number(definition.fps),
        },
      ];
    })
  );
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function resolveCoreDayMovementMode(snapshot) {
  if (
    snapshot?.status === "running" &&
    snapshot?.semantic?.sessionStatus === "running"
  ) {
    return CORE_DAY_MOVEMENT_MODES.stationary;
  }
  return CORE_DAY_MOVEMENT_MODES.ambient;
}

function buildCoreDayPresentationContext(snapshot, semantic) {
  return {
    coreDayMode: snapshot.mode,
    coreDayRoutineId: semantic.routineId,
    coreDayLabel: semantic.routineLabel,
    coreDayNextLabel: snapshot.nextRoutineLabel,
    coreDayActivityId: semantic.activityId,
    coreDayActivityLabel: semantic.activityLabel,
    coreDayPhaseId: semantic.phaseId,
    coreDayPhaseLabel: semantic.phaseLabel,
    coreDayBehaviorId: semantic.behaviorId,
    coreDayBehaviorLabel: semantic.behaviorLabel,
    coreDayTargetId: semantic.targetId,
    coreDayTargetLabel: semantic.targetLabel,
    coreDayPresentationNote: semantic.presentationNote,
    coreDayOutfitChangeState: semantic.outfitChangeState,
    coreDayClothingPixelsChanged: semantic.clothingPixelsChanged,
    coreDayPersistence: semantic.persistence,
    coreDayFromOutfitLabel: semantic.fromOutfitLabel,
    coreDayToOutfitLabel: semantic.toOutfitLabel,
    coreDayMealVariant: semantic.mealVariant,
    coreDayAnchorNumber: snapshot.anchorNumber,
    coreDayAnchorCount: snapshot.anchorCount,
    coreDayAnchorPosition: snapshot.anchorPositionLabel,
    coreDayAnchorAdvanceReason: snapshot.anchorAdvanceReason,
  };
}

function resolveCoreDayPresentation(snapshot) {
  const semantic = snapshot?.semantic;
  if (!semantic) return null;
  const movementMode = resolveCoreDayMovementMode(snapshot);
  if (semantic.sessionStatus === "routine_complete_hold") {
    return {
      stateId: "Idle",
      movementMode,
      holdUntilReactivated: true,
      visualOverrides: {
        clip: "IdleReady",
        fallbackClip: "IdleReady",
        overlay: null,
        direction: "Down",
        label: `${semantic.activityLabel} - ${semantic.behaviorLabel} complete`,
      },
      context: buildCoreDayPresentationContext(snapshot, semantic),
    };
  }
  if (semantic.sessionStatus !== "running" || !semantic.animationId) return null;
  const isSleep = semantic.activityId === "sleeping";
  const isHygiene = semantic.activityId === "brush_teeth";
  const isDressing = semantic.activityId === "get_dressed";
  return {
    stateId:
      semantic.presentationStateId ||
      (isSleep ? "Sleep" : isHygiene ? "Hygiene" : isDressing ? "Dressing" : "WakeUp"),
    movementMode,
    holdUntilReactivated: true,
    visualOverrides: {
      clip: semantic.animationId,
      fallbackClip: "IdleReady",
      overlay: semantic.fullDayActivity
        ? semantic.overlayId || null
        : isSleep || semantic.phaseId === "stirring"
          ? "sleepZ"
          : isHygiene || isDressing
            ? semantic.overlayId
            : null,
      direction: "Down",
      label:
        semantic.animationLabel || `${semantic.activityLabel} - ${semantic.behaviorLabel}`,
    },
    context: buildCoreDayPresentationContext(snapshot, semantic),
  };
}

class CoreDayRuntime {
  constructor({
    clock,
    scheduler,
    activityRuntime,
    sourceNow,
    mode,
    routineLabels,
    fullDayConfig = null,
  }) {
    this._clock = clock;
    this._scheduler = scheduler;
    this._activityRuntime = activityRuntime;
    this._sourceNow = sourceNow;
    this._mode = mode;
    this._routineLabels = { ...routineLabels };
    this._fullDayConfig = fullDayConfig;
    this._status = "idle";
    this._currentRoutineId = null;
    this._revision = 0;
    this._semanticRevision = 0;
    this._lastTransition = null;
    this._transitions = [];
    this._snapshot = null;
    this._outcome = null;
  }

  advance() {
    if (this._status === "completed" || this._status === "cancelled") {
      return this.getSnapshot();
    }
    const presentationTimeMs = Number(this._sourceNow());
    let clockSnapshot = this._clock.getSnapshot();
    if (this._status === "idle") {
      this._status = "running";
    }

    let semantic = this._activityRuntime.getSnapshot();
    let agendaSnapshot;
    let scheduledRoutineId;
    let anchorAdvance = null;
    const fullDayAdvanceReady =
      this._fullDayConfig &&
      semantic &&
      ((semantic.sessionStatus === "routine_complete_hold" && semantic.anchorNumber < 9) ||
        (semantic.sessionStatus === "running" &&
          semantic.confirmationFenceComplete === true &&
          semantic.anchorNumber < 9));

    if (fullDayAdvanceReady) {
      const nextAnchor = this._fullDayConfig.anchors[semantic.anchorNumber];
      const schedulerItem = this._scheduler
        .getSnapshot()
        .items.find((item) => item.id === nextAnchor?.id);
      if (!nextAnchor || !schedulerItem) {
        throw new Error("Full-day preview cannot resolve its next scheduler anchor.");
      }
      const jumpMs = schedulerItem.startAtMs - clockSnapshot.currentTimeMs;
      if (jumpMs < 0) {
        throw new Error("Full-day preview anchor advance cannot move backward.");
      }
      this._clock.pause();
      if (jumpMs > 0) {
        this._clock.advanceBy(jumpMs);
      }
      clockSnapshot = this._clock.getSnapshot();
      agendaSnapshot = this._scheduler.advanceTo(clockSnapshot.currentTimeMs);
      scheduledRoutineId = agendaSnapshot.activeRoutineId;
      if (scheduledRoutineId !== nextAnchor.routineId) {
        throw new Error(`Full-day preview expected scheduler Routine ${nextAnchor.routineId}.`);
      }
      semantic = this._activityRuntime.startFullDayAnchor({
        anchorNumber: nextAnchor.anchorNumber,
        simulatedTimeMs: clockSnapshot.currentTimeMs,
        presentationTimeMs,
      });
      anchorAdvance = {
        reason: "preview anchor advance",
        fromAnchorNumber: semantic.anchorNumber - 1,
        toAnchorNumber: semantic.anchorNumber,
      };
    } else {
      agendaSnapshot = this._scheduler.advanceTo(clockSnapshot.currentTimeMs);
      scheduledRoutineId = agendaSnapshot.activeRoutineId;
      if (this._fullDayConfig) {
        if (scheduledRoutineId === this._fullDayConfig.prelude.routineId) {
          if (semantic?.activityId !== "sleeping" || semantic.sessionStatus !== "running") {
            semantic = this._activityRuntime.startSleep({
              simulatedTimeMs: clockSnapshot.currentTimeMs,
              presentationTimeMs,
            });
          }
        } else if (scheduledRoutineId === CORE_DAY_ROUTINE_IDS.wakeGetReady) {
          if (!semantic || semantic.activityId === "sleeping") {
            semantic = this._activityRuntime.startWakingUp({
              simulatedTimeMs: clockSnapshot.currentTimeMs,
              presentationTimeMs,
            });
          } else if (semantic.sessionStatus === "running") {
            semantic = this._activityRuntime.advance({
              simulatedTimeMs: clockSnapshot.currentTimeMs,
              presentationTimeMs,
            });
          }
        } else {
          const anchor = this._fullDayConfig.anchors.find(
            (candidate) => candidate.routineId === scheduledRoutineId
          );
          if (!anchor) {
            throw new Error(`Full-day preview does not recognize Routine ${scheduledRoutineId}.`);
          }
          if (!semantic || semantic.routineId !== scheduledRoutineId) {
            semantic = this._activityRuntime.startFullDayAnchor({
              anchorNumber: anchor.anchorNumber,
              simulatedTimeMs: clockSnapshot.currentTimeMs,
              presentationTimeMs,
            });
          } else if (semantic.sessionStatus === "running") {
            semantic = this._activityRuntime.advance({
              simulatedTimeMs: clockSnapshot.currentTimeMs,
              presentationTimeMs,
            });
          }
        }
      } else if (scheduledRoutineId === CORE_DAY_ROUTINE_IDS.sleep) {
        if (semantic?.activityId !== "sleeping") {
          semantic = this._activityRuntime.startSleep({
            simulatedTimeMs: clockSnapshot.currentTimeMs,
            presentationTimeMs,
          });
        }
      } else if (scheduledRoutineId === CORE_DAY_ROUTINE_IDS.wakeGetReady) {
        if (!semantic || semantic.activityId === "sleeping") {
          semantic = this._activityRuntime.startWakingUp({
            simulatedTimeMs: clockSnapshot.currentTimeMs,
            presentationTimeMs,
          });
        } else if (semantic.sessionStatus === "running") {
          semantic = this._activityRuntime.advance({
            simulatedTimeMs: clockSnapshot.currentTimeMs,
            presentationTimeMs,
          });
        }
      }
    }

    if (semantic?.sessionStatus === "completed") {
      this._clock.pause();
      this._status = "completed";
      this._outcome = semantic.outcome;
    } else if (semantic?.previewTimePaused) {
      this._clock.pause();
    } else {
      this._clock.resume();
    }
    clockSnapshot = this._clock.getSnapshot();

    const currentRoutineId =
      this._status === "running"
        ? this._fullDayConfig
          ? scheduledRoutineId || null
          : semantic?.routineId || null
        : null;

    if (semantic && semantic.revision !== this._semanticRevision) {
      this._revision += 1;
      this._lastTransition = {
        revision: this._revision,
        fromRoutineId: this._currentRoutineId,
        toRoutineId: currentRoutineId,
        activityId: semantic.activityId,
        phaseId: semantic.phaseId,
        behaviorId: semantic.behaviorId,
        animationId: semantic.animationId,
        anchorNumber: semantic.anchorNumber || null,
        anchorAdvanceReason: anchorAdvance?.reason || null,
        atMs: clockSnapshot.currentTimeMs,
        outcome: semantic.outcome || null,
      };
      this._transitions.push(this._lastTransition);
      this._semanticRevision = semantic.revision;
    }

    const nextRoutineId = this._fullDayConfig
      ? this._status === "running"
        ? agendaSnapshot.nextRoutineId || null
        : null
      : this._status === "running" && currentRoutineId === CORE_DAY_ROUTINE_IDS.sleep
        ? CORE_DAY_ROUTINE_IDS.wakeGetReady
        : null;
    const currentAnchor = this._fullDayConfig
      ? this._fullDayConfig.anchors.find((anchor) => anchor.routineId === scheduledRoutineId) || null
      : null;
    const currentAnchorLabel = currentAnchor
      ? currentAnchor.routineLabel
      : this._fullDayConfig && scheduledRoutineId === this._fullDayConfig.prelude.routineId
        ? "Prelude"
        : null;
    this._currentRoutineId = currentRoutineId;
    this._snapshot = {
      status: this._status,
      outcome: this._outcome,
      mode: this._mode,
      rate: clockSnapshot.rate,
      clockPaused: clockSnapshot.paused,
      simulatedTimeMs: clockSnapshot.currentTimeMs,
      currentRoutineId,
      currentRoutineLabel: currentRoutineId ? this._routineLabels[currentRoutineId] : null,
      nextRoutineId,
      nextRoutineLabel: nextRoutineId ? this._routineLabels[nextRoutineId] : null,
      currentAnchorLabel,
      anchorNumber: currentAnchor?.anchorNumber || null,
      anchorCount: this._fullDayConfig ? 9 : null,
      anchorPositionLabel: this._fullDayConfig
        ? currentAnchor
          ? `Anchor ${currentAnchor.anchorNumber}/9`
          : "Prelude"
        : null,
      anchorAdvanceReason: anchorAdvance?.reason || null,
      revision: this._revision,
      lastTransition: this._lastTransition,
      transitions: this._transitions,
      semantic,
    };
    return this.getSnapshot();
  }

  cancel(reason = "manual_stop") {
    if (this._status === "completed" || this._status === "cancelled") {
      return this.getSnapshot();
    }
    if (this._status === "idle") {
      this.advance();
    }
    const clockSnapshot = this._clock.pause();
    const semantic = this._activityRuntime.cancel(reason, {
      simulatedTimeMs: clockSnapshot.currentTimeMs,
      presentationTimeMs: Number(this._sourceNow()),
    });
    this._status = "cancelled";
    this._outcome = "cancelled";
    this._revision += 1;
    this._semanticRevision = semantic.revision;
    this._lastTransition = {
      revision: this._revision,
      fromRoutineId: this._currentRoutineId,
      toRoutineId: null,
      atMs: clockSnapshot.currentTimeMs,
      reason,
      outcome: "cancelled",
    };
    this._transitions.push(this._lastTransition);
    this._currentRoutineId = null;
    this._snapshot = {
      ...this._snapshot,
      status: this._status,
      outcome: this._outcome,
      clockPaused: true,
      currentRoutineId: null,
      currentRoutineLabel: null,
      nextRoutineId: null,
      nextRoutineLabel: null,
      currentAnchorLabel: null,
      anchorNumber: null,
      anchorPositionLabel: null,
      anchorAdvanceReason: null,
      revision: this._revision,
      lastTransition: this._lastTransition,
      transitions: this._transitions,
      cancelReason: reason,
      semantic,
    };
    return this.getSnapshot();
  }

  getSnapshot() {
    return this._snapshot ? clone(this._snapshot) : null;
  }
}

function createCoreDayPreview({
  sourceNow,
  startTimeMs,
  rate,
  mode,
  dailySeed,
  morningBrushConfig = null,
  morningDressConfig = null,
  fullDayConfig = null,
}) {
  const clock = new SimulationClock({
    mode: "preview",
    sourceNow,
    startTimeMs,
    rate,
  });
  const agenda = fullDayConfig
    ? buildFullDayFixtureAgenda({ config: fullDayConfig, dayStartMs: startTimeMs })
    : buildDailyAgenda({
        dateKey: "2026-08-29",
        dailySeed,
        dayStartMs: startTimeMs,
        anchors: [
          {
            id: "sleep-anchor",
            startOffsetMs: 0,
            durationMs: 300000,
            routineId: CORE_DAY_ROUTINE_IDS.sleep,
          },
          {
            id: "wake-anchor",
            startOffsetMs: 300000,
            durationMs: morningDressConfig ? 510000 : 360000,
            routineId: CORE_DAY_ROUTINE_IDS.wakeGetReady,
          },
        ],
      });
  const routineLabels = fullDayConfig
    ? Object.fromEntries([
        [fullDayConfig.prelude.routineId, fullDayConfig.prelude.routineLabel],
        ...fullDayConfig.anchors.map((anchor) => [
          anchor.routineId,
          anchor.anchorNumber === 9 ? "Sleep Block" : anchor.routineLabel,
        ]),
      ])
    : {
        [CORE_DAY_ROUTINE_IDS.sleep]: "Sleep Block",
        [CORE_DAY_ROUTINE_IDS.wakeGetReady]: "Morning Routine",
      };
  return new CoreDayRuntime({
    clock,
    scheduler: new LifeScheduler({ agenda }),
    activityRuntime: createCoreDayActivityRuntime({
      mode: "preview",
      rate,
      animationFacts: buildCoreDayAnimationFacts(),
      morningBrushConfig,
      morningDressConfig,
      fullDayConfig,
    }),
    sourceNow,
    mode,
    routineLabels,
    fullDayConfig,
  });
}

function createCoreDayWakePreview({
  sourceNow,
  startTimeMs = WAKE_PREVIEW_START_TIME_MS,
  rate = WAKE_PREVIEW_RATE,
} = {}) {
  return createCoreDayPreview({
    sourceNow,
    startTimeMs,
    rate,
    mode: CORE_DAY_PREVIEW_MODES.wake,
    dailySeed: "m2-r1-wake-preview",
  });
}

function createCoreDayMorningBrushPreview({
  sourceNow,
  startTimeMs = WAKE_PREVIEW_START_TIME_MS,
  rate = WAKE_PREVIEW_RATE,
} = {}) {
  return createCoreDayPreview({
    sourceNow,
    startTimeMs,
    rate,
    mode: CORE_DAY_PREVIEW_MODES.morningBrush,
    dailySeed: "m2-r2-morning-brush-preview",
    morningBrushConfig: loadMorningBrushPreviewConfig(),
  });
}

function createCoreDayMorningDressPreview({
  sourceNow,
  startTimeMs = WAKE_PREVIEW_START_TIME_MS,
  rate = WAKE_PREVIEW_RATE,
} = {}) {
  return createCoreDayPreview({
    sourceNow,
    startTimeMs,
    rate,
    mode: CORE_DAY_PREVIEW_MODES.morningDress,
    dailySeed: "m2-r3-morning-dress-preview",
    morningBrushConfig: loadMorningBrushPreviewConfig(),
    morningDressConfig: loadMorningDressPreviewConfig(),
  });
}

function createCoreDayFullDaySkeletonPreview({
  sourceNow,
  startTimeMs = WAKE_PREVIEW_START_TIME_MS,
  rate,
} = {}) {
  const fullDayConfig = loadFullDaySkeletonPreviewConfig();
  return createCoreDayPreview({
    sourceNow,
    startTimeMs,
    rate: rate === undefined ? fullDayConfig.previewRate : rate,
    mode: CORE_DAY_PREVIEW_MODES.fullDaySkeleton,
    dailySeed: fullDayConfig.dailySeed,
    morningBrushConfig: loadMorningBrushPreviewConfig(),
    morningDressConfig: loadMorningDressPreviewConfig(),
    fullDayConfig,
  });
}

module.exports = {
  CORE_DAY_MOVEMENT_MODES,
  CORE_DAY_PREVIEW_MODES,
  CORE_DAY_ROUTINE_IDS,
  CoreDayRuntime,
  WAKE_PREVIEW_RATE,
  WAKE_PREVIEW_START_TIME_MS,
  buildCoreDayAnimationFacts,
  createCoreDayFullDaySkeletonPreview,
  createCoreDayMorningDressPreview,
  createCoreDayMorningBrushPreview,
  createCoreDayWakePreview,
  resolveCoreDayMovementMode,
  resolveCoreDayPresentation,
};
