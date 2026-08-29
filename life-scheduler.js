"use strict";

const ROUTINE_STATES = Object.freeze({
  planned: "planned",
  active: "active",
  interrupted: "interrupted",
  resumed: "resumed",
  adapted: "adapted",
  skipped: "skipped",
  completed: "completed",
});

const HOLD_PRIORITIES = Object.freeze({
  media_context: 40,
  agent_work: 60,
  user_interaction: 80,
  safety_hold: 100,
});

const INTERRUPTION_POLICIES = Object.freeze(["resume", "adapt", "skip"]);

const ACTIVE_ROUTINE_STATES = new Set([
  ROUTINE_STATES.active,
  ROUTINE_STATES.interrupted,
  ROUTINE_STATES.resumed,
  ROUTINE_STATES.adapted,
]);

function cloneJson(value) {
  return value == null ? value : JSON.parse(JSON.stringify(value));
}

function requireText(value, label) {
  if (typeof value !== "string" || value.trim().length <= 0) {
    throw new Error(`${label} must be a non-empty string.`);
  }
  return value.trim();
}

function requireFiniteNumber(value, label) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    throw new Error(`${label} must be a finite number.`);
  }
  return numeric;
}

function stableHash(text) {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function resolveHighestPriorityHold(holds = []) {
  if (!Array.isArray(holds)) {
    throw new Error("holds must be an array of soft-priority hold kinds.");
  }
  let winner = null;
  for (const rawKind of holds) {
    const kind = requireText(rawKind, "hold kind");
    if (!Object.prototype.hasOwnProperty.call(HOLD_PRIORITIES, kind)) {
      throw new Error(`Unknown soft-priority hold "${kind}".`);
    }
    const candidate = { kind, priority: HOLD_PRIORITIES[kind] };
    if (!winner || candidate.priority > winner.priority) {
      winner = candidate;
    }
  }
  return winner;
}

function normalizePoolEntry(entry, label) {
  if (typeof entry === "string") {
    return { id: requireText(entry, label) };
  }
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
    throw new Error(`${label} must be a routine id or object.`);
  }
  return {
    ...entry,
    id: requireText(entry.id, `${label}.id`),
  };
}

function buildDailyAgenda({
  dateKey,
  dailySeed,
  dayStartMs,
  anchors,
  routinePools = {},
} = {}) {
  const normalizedDateKey = requireText(dateKey, "dateKey");
  const normalizedDailySeed = requireText(dailySeed, "dailySeed");
  const normalizedDayStartMs = requireFiniteNumber(dayStartMs, "dayStartMs");
  if (!Array.isArray(anchors) || anchors.length <= 0) {
    throw new Error("anchors must contain at least one daily anchor.");
  }

  const anchorIds = new Set();
  const items = anchors.map((rawAnchor, index) => {
    if (!rawAnchor || typeof rawAnchor !== "object" || Array.isArray(rawAnchor)) {
      throw new Error(`anchor #${index + 1} must be an object.`);
    }
    const anchorId = requireText(rawAnchor.id, `anchor #${index + 1}.id`);
    if (anchorIds.has(anchorId)) {
      throw new Error(`Duplicate anchor id "${anchorId}".`);
    }
    anchorIds.add(anchorId);
    const startOffsetMs = requireFiniteNumber(
      rawAnchor.startOffsetMs,
      `anchor "${anchorId}".startOffsetMs`
    );
    const durationMs = requireFiniteNumber(rawAnchor.durationMs, `anchor "${anchorId}".durationMs`);
    if (startOffsetMs < 0) {
      throw new Error(`anchor "${anchorId}".startOffsetMs must be zero or greater.`);
    }
    if (durationMs <= 0) {
      throw new Error(`anchor "${anchorId}".durationMs must be greater than zero.`);
    }
    const interruptionPolicy = rawAnchor.interruptionPolicy || "resume";
    if (!INTERRUPTION_POLICIES.includes(interruptionPolicy)) {
      throw new Error(
        `anchor "${anchorId}".interruptionPolicy must be resume, adapt, or skip.`
      );
    }

    const fixedRoutineId = typeof rawAnchor.routineId === "string" && rawAnchor.routineId.trim()
      ? rawAnchor.routineId.trim()
      : null;
    const poolId = typeof rawAnchor.poolId === "string" && rawAnchor.poolId.trim()
      ? rawAnchor.poolId.trim()
      : null;
    if (Boolean(fixedRoutineId) === Boolean(poolId)) {
      throw new Error(`anchor "${anchorId}" must define exactly one of routineId or poolId.`);
    }

    let routineId = fixedRoutineId;
    let selectionSource = "fixed";
    if (poolId) {
      const pool = routinePools && Array.isArray(routinePools[poolId])
        ? routinePools[poolId]
        : [];
      if (pool.length <= 0) {
        throw new Error(`anchor "${anchorId}" references empty or missing pool "${poolId}".`);
      }
      const entries = pool.map((entry, poolIndex) =>
        normalizePoolEntry(entry, `routinePools.${poolId}[${poolIndex}]`)
      );
      const selectionIndex = stableHash(
        `${normalizedDailySeed}:${normalizedDateKey}:${anchorId}:${poolId}`
      ) % entries.length;
      routineId = entries[selectionIndex].id;
      selectionSource = "daily_pool";
    }

    const startAtMs = normalizedDayStartMs + startOffsetMs;
    return {
      id: anchorId,
      anchorId,
      routineId,
      selectionSource,
      poolId,
      startAtMs,
      endAtMs: startAtMs + durationMs,
      durationMs,
      interruptionPolicy,
      state: ROUTINE_STATES.planned,
    };
  });

  items.sort((left, right) => left.startAtMs - right.startAtMs);
  for (let index = 1; index < items.length; index += 1) {
    const previous = items[index - 1];
    const current = items[index];
    if (current.startAtMs < previous.endAtMs) {
      throw new Error(
        `anchor "${current.anchorId}" overlaps anchor "${previous.anchorId}".`
      );
    }
  }

  return {
    dateKey: normalizedDateKey,
    dailySeed: normalizedDailySeed,
    dayStartMs: normalizedDayStartMs,
    items,
  };
}

class LifeScheduler {
  constructor({ agenda } = {}) {
    if (!agenda || typeof agenda !== "object" || !Array.isArray(agenda.items)) {
      throw new Error("LifeScheduler requires a built daily agenda.");
    }
    this._dateKey = requireText(agenda.dateKey, "agenda.dateKey");
    this._dailySeed = requireText(agenda.dailySeed, "agenda.dailySeed");
    this._dayStartMs = requireFiniteNumber(agenda.dayStartMs, "agenda.dayStartMs");
    this._items = cloneJson(agenda.items)
      .sort((left, right) => left.startAtMs - right.startAtMs)
      .map((item) => ({
        ...item,
        originalEndAtMs: item.endAtMs,
        interruptionStartedAtMs: null,
        interruptedBy: null,
        accumulatedInterruptedMs: 0,
      }));
    this._nowMs = this._dayStartMs;
    this._activeHold = null;
    this._timeline = this._items.map((item) => ({
      atMs: this._dayStartMs,
      anchorId: item.anchorId,
      routineId: item.routineId,
      from: null,
      to: ROUTINE_STATES.planned,
      reason: "agenda_built",
      holdKind: null,
      holdPriority: null,
    }));
  }

  _findActiveItem() {
    return this._items.find((item) => ACTIVE_ROUTINE_STATES.has(item.state)) || null;
  }

  _recordTransition(item, nextState, reason, hold = null) {
    const previousState = item.state;
    item.state = nextState;
    this._timeline.push({
      atMs: this._nowMs,
      anchorId: item.anchorId,
      routineId: item.routineId,
      from: previousState,
      to: nextState,
      reason,
      holdKind: hold ? hold.kind : null,
      holdPriority: hold ? hold.priority : null,
    });
  }

  _releaseInterruptedItem(item) {
    const interruptedBy = item.interruptedBy;
    const hold = interruptedBy
      ? { kind: interruptedBy, priority: HOLD_PRIORITIES[interruptedBy] }
      : null;
    const interruptedMs = Math.max(0, this._nowMs - item.interruptionStartedAtMs);
    item.accumulatedInterruptedMs += interruptedMs;

    if (item.interruptionPolicy === "skip") {
      this._recordTransition(item, ROUTINE_STATES.skipped, "interruption_released_skip", hold);
    } else if (item.interruptionPolicy === "adapt") {
      item.endAtMs += interruptedMs;
      this._recordTransition(item, ROUTINE_STATES.adapted, "interruption_released_adapt", hold);
    } else {
      this._recordTransition(item, ROUTINE_STATES.resumed, "interruption_released_resume", hold);
    }
    item.interruptionStartedAtMs = null;
    item.interruptedBy = null;
  }

  _activateNextDueItem() {
    for (const item of this._items) {
      if (item.state !== ROUTINE_STATES.planned || item.startAtMs > this._nowMs) {
        continue;
      }
      if (this._nowMs >= item.endAtMs) {
        this._recordTransition(
          item,
          ROUTINE_STATES.skipped,
          this._activeHold ? "anchor_blocked_by_hold" : "anchor_missed",
          this._activeHold
        );
        continue;
      }
      if (this._activeHold) {
        return;
      }
      this._recordTransition(item, ROUTINE_STATES.active, "anchor_reached");
      return;
    }
  }

  advanceTo(nowMs, { holds = [] } = {}) {
    const normalizedNowMs = requireFiniteNumber(nowMs, "nowMs");
    if (normalizedNowMs < this._nowMs) {
      throw new Error("LifeScheduler time cannot move backward.");
    }
    const activeHold = resolveHighestPriorityHold(holds);
    this._nowMs = normalizedNowMs;
    this._activeHold = activeHold;

    let activeItem = this._findActiveItem();
    if (activeItem) {
      if (activeItem.state === ROUTINE_STATES.interrupted) {
        if (this._activeHold) {
          activeItem.interruptedBy = this._activeHold.kind;
        } else {
          this._releaseInterruptedItem(activeItem);
        }
      } else if (this._activeHold) {
        activeItem.interruptionStartedAtMs = this._nowMs;
        activeItem.interruptedBy = this._activeHold.kind;
        this._recordTransition(
          activeItem,
          ROUTINE_STATES.interrupted,
          "soft_priority_preempted",
          this._activeHold
        );
      } else if (this._nowMs >= activeItem.endAtMs) {
        this._recordTransition(activeItem, ROUTINE_STATES.completed, "routine_window_completed");
      }
    }

    activeItem = this._findActiveItem();
    if (
      activeItem &&
      activeItem.state !== ROUTINE_STATES.interrupted &&
      this._nowMs >= activeItem.endAtMs
    ) {
      this._recordTransition(activeItem, ROUTINE_STATES.completed, "routine_window_completed");
    }

    if (!this._findActiveItem()) {
      this._activateNextDueItem();
    }
    return this.getSnapshot();
  }

  getSnapshot() {
    const activeItem = this._findActiveItem();
    const nextItem = this._items.find((item) => item.state === ROUTINE_STATES.planned) || null;
    return cloneJson({
      dateKey: this._dateKey,
      dailySeed: this._dailySeed,
      dayStartMs: this._dayStartMs,
      nowMs: this._nowMs,
      activeRoutineId: activeItem ? activeItem.routineId : null,
      nextRoutineId: nextItem ? nextItem.routineId : null,
      activeHold: this._activeHold,
      items: this._items,
      timeline: this._timeline,
    });
  }
}

module.exports = {
  HOLD_PRIORITIES,
  INTERRUPTION_POLICIES,
  LifeScheduler,
  ROUTINE_STATES,
  buildDailyAgenda,
  resolveHighestPriorityHold,
};
