"use strict";

const {
  HOLD_PRIORITIES,
  LifeScheduler,
  ROUTINE_STATES,
  buildDailyAgenda,
  resolveHighestPriorityHold,
} = require("../life-scheduler");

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

function assertDeepEqual(actual, expected, message) {
  const actualJson = JSON.stringify(actual);
  const expectedJson = JSON.stringify(expected);
  if (actualJson !== expectedJson) {
    throw new Error(`${message} (expected ${expectedJson}, got ${actualJson})`);
  }
}

function assertThrows(callback, expectedText, message) {
  let caught = null;
  try {
    callback();
  } catch (error) {
    caught = error;
  }
  assert(caught, `${message} (expected an error)`);
  assert(
    String(caught.message || caught).includes(expectedText),
    `${message} (expected error containing "${expectedText}", got "${caught.message || caught}")`
  );
}

function buildAgendaFixture(overrides = {}) {
  return {
    dateKey: "2026-08-28",
    dailySeed: "m1-r1-seed",
    dayStartMs: 100000,
    anchors: [
      {
        id: "breakfast-anchor",
        startOffsetMs: 0,
        durationMs: 10000,
        routineId: "breakfast",
        interruptionPolicy: "resume",
      },
      {
        id: "focus-anchor",
        startOffsetMs: 15000,
        durationMs: 12000,
        poolId: "focus-pool",
        interruptionPolicy: "adapt",
      },
    ],
    routinePools: {
      "focus-pool": [
        { id: "sketching" },
        { id: "reading" },
        { id: "puzzle" },
      ],
    },
    ...overrides,
  };
}

function testDailyAgendaSelectionIsStable() {
  const first = buildDailyAgenda(buildAgendaFixture());
  const second = buildDailyAgenda(buildAgendaFixture());

  assertDeepEqual(first, second, "the same date and daily seed should build an identical agenda");
  assertEqual(first.items.length, 2, "agenda should include every fixed anchor");
  assertEqual(first.items[0].routineId, "breakfast", "fixed anchor should preserve its routine");
  assertEqual(first.items[0].selectionSource, "fixed", "fixed anchor should identify its source");
  assert(
    ["sketching", "reading", "puzzle"].includes(first.items[1].routineId),
    "flexible anchor should select one declared pool routine"
  );
  assertEqual(first.items[1].selectionSource, "daily_pool", "flexible choice should identify daily pool selection");
  assertEqual(first.items[1].poolId, "focus-pool", "flexible choice should preserve its pool identity");
  assert(
    first.items.every((item) => item.state === ROUTINE_STATES.planned),
    "new agenda entries should begin planned"
  );
  assertEqual(first.items[0].startAtMs, 100000, "anchor start should be relative to the injected day start");
  assertEqual(first.items[1].endAtMs, 127000, "anchor end should derive from injected offset and duration");
}

function testLifecycleAndSoftPriorityOutcomes() {
  const agenda = buildDailyAgenda({
    dateKey: "2026-08-28",
    dailySeed: "lifecycle-seed",
    dayStartMs: 0,
    anchors: [
      {
        id: "resume-anchor",
        startOffsetMs: 0,
        durationMs: 10000,
        routineId: "breakfast",
        interruptionPolicy: "resume",
      },
      {
        id: "adapt-anchor",
        startOffsetMs: 12000,
        durationMs: 10000,
        routineId: "creative-focus",
        interruptionPolicy: "adapt",
      },
      {
        id: "skip-anchor",
        startOffsetMs: 26000,
        durationMs: 10000,
        routineId: "media-break",
        interruptionPolicy: "skip",
      },
      {
        id: "complete-anchor",
        startOffsetMs: 40000,
        durationMs: 10000,
        routineId: "wind-down",
        interruptionPolicy: "resume",
      },
    ],
  });
  const scheduler = new LifeScheduler({ agenda });

  assertEqual(scheduler.advanceTo(0).activeRoutineId, "breakfast", "first due routine should activate");
  const userInterruption = scheduler.advanceTo(2000, {
    holds: ["media_context", "user_interaction"],
  });
  assertEqual(userInterruption.activeHold.kind, "user_interaction", "higher-priority user hold should win");
  assertEqual(userInterruption.items[0].state, ROUTINE_STATES.interrupted, "active routine should be interrupted");
  assertEqual(scheduler.advanceTo(4000).items[0].state, ROUTINE_STATES.resumed, "resume policy should resume after release");
  assertEqual(scheduler.advanceTo(10000).items[0].state, ROUTINE_STATES.completed, "resumed routine should complete");

  assertEqual(scheduler.advanceTo(12000).activeRoutineId, "creative-focus", "second anchor should activate");
  scheduler.advanceTo(14000, { holds: ["agent_work"] });
  const adapted = scheduler.advanceTo(17000);
  assertEqual(adapted.items[1].state, ROUTINE_STATES.adapted, "adapt policy should mark the released routine adapted");
  assertEqual(adapted.items[1].endAtMs, 25000, "adapt policy should extend by the interruption duration");
  assertEqual(scheduler.advanceTo(25000).items[1].state, ROUTINE_STATES.completed, "adapted routine should complete");

  scheduler.advanceTo(26000);
  scheduler.advanceTo(28000, { holds: ["safety_hold"] });
  const skipped = scheduler.advanceTo(30000);
  assertEqual(skipped.items[2].state, ROUTINE_STATES.skipped, "skip policy should skip after release");

  assertEqual(scheduler.advanceTo(40000).activeRoutineId, "wind-down", "later routine should remain reachable after skip");
  const finished = scheduler.advanceTo(50000);
  assertEqual(finished.items[3].state, ROUTINE_STATES.completed, "uninterrupted routine should complete");
  assertEqual(finished.activeRoutineId, null, "finished agenda should have no active routine");

  const observedStates = new Set(finished.timeline.map((entry) => entry.to));
  for (const state of Object.values(ROUTINE_STATES)) {
    assert(observedStates.has(state), `timeline should prove lifecycle state "${state}"`);
  }
  assertEqual(HOLD_PRIORITIES.safety_hold, 100, "safety hold should expose the highest soft priority");
  assertEqual(
    resolveHighestPriorityHold(["media_context", "agent_work", "safety_hold"]).kind,
    "safety_hold",
    "soft-priority resolver should choose the highest declared hold"
  );

  const mutableCopy = scheduler.getSnapshot();
  mutableCopy.items[0].state = "tampered";
  assertEqual(
    scheduler.getSnapshot().items[0].state,
    ROUTINE_STATES.completed,
    "scheduler snapshots should not expose mutable authority"
  );
}

function testMalformedAgendaInputsFailExplicitly() {
  assertThrows(() => buildDailyAgenda(), "dateKey", "agenda should require a date key");
  assertThrows(
    () => buildDailyAgenda(buildAgendaFixture({ dailySeed: "" })),
    "dailySeed",
    "agenda should require a daily seed"
  );
  assertThrows(
    () => buildDailyAgenda(buildAgendaFixture({ anchors: [] })),
    "anchors",
    "agenda should require at least one anchor"
  );
  assertThrows(
    () => buildDailyAgenda(buildAgendaFixture({
      anchors: [
        { id: "duplicate", startOffsetMs: 0, durationMs: 1000, routineId: "one" },
        { id: "duplicate", startOffsetMs: 2000, durationMs: 1000, routineId: "two" },
      ],
    })),
    "Duplicate anchor",
    "agenda should reject duplicate anchor ids"
  );
  assertThrows(
    () => buildDailyAgenda(buildAgendaFixture({
      anchors: [
        { id: "one", startOffsetMs: 0, durationMs: 3000, routineId: "one" },
        { id: "two", startOffsetMs: 2000, durationMs: 3000, routineId: "two" },
      ],
    })),
    "overlaps",
    "agenda should reject overlapping fixed anchors"
  );
  assertThrows(
    () => buildDailyAgenda(buildAgendaFixture({
      anchors: [
        {
          id: "bad-policy",
          startOffsetMs: 0,
          durationMs: 1000,
          routineId: "one",
          interruptionPolicy: "teleport",
        },
      ],
    })),
    "interruptionPolicy",
    "agenda should reject unknown interruption policies"
  );
  assertThrows(
    () => buildDailyAgenda(buildAgendaFixture({
      anchors: [
        { id: "missing-pool", startOffsetMs: 0, durationMs: 1000, poolId: "nope" },
      ],
    })),
    "missing pool",
    "agenda should reject missing flexible pools"
  );

  const agenda = buildDailyAgenda(buildAgendaFixture());
  const scheduler = new LifeScheduler({ agenda });
  scheduler.advanceTo(agenda.dayStartMs + 1000);
  assertThrows(
    () => scheduler.advanceTo(agenda.dayStartMs),
    "cannot move backward",
    "scheduler should reject backward time"
  );
  const beforeInvalidHold = scheduler.getSnapshot();
  assertThrows(
    () => scheduler.advanceTo(agenda.dayStartMs + 2000, { holds: ["mystery_hold"] }),
    "Unknown soft-priority hold",
    "scheduler should reject unknown hold kinds"
  );
  assertDeepEqual(
    scheduler.getSnapshot(),
    beforeInvalidHold,
    "rejected hold input should not partially advance scheduler authority"
  );
}

function run({ quiet = false } = {}) {
  testDailyAgendaSelectionIsStable();
  testLifecycleAndSoftPriorityOutcomes();
  testMalformedAgendaInputsFailExplicitly();
  if (!quiet) {
    console.log("[life-scheduler] checks passed");
  }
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
