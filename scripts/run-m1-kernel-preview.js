"use strict";

const fs = require("fs");
const path = require("path");
const { SimulationClock } = require("../simulation-clock");
const {
  LifeScheduler,
  ROUTINE_STATES,
  buildDailyAgenda,
} = require("../life-scheduler");
const { run: runSimulationClockChecks } = require("./check-simulation-clock");
const { run: runLifeSchedulerChecks } = require("./check-life-scheduler");
const {
  StubMindConnector,
  validateMindSuggestion,
} = require("../mind-connector");
const {
  WORLD_EVENT_TYPES,
  normalizeWorldEvent,
} = require("../world-interaction-policy");
const { run: runMindConnectorChecks } = require("./check-mind-connector");
const { run: runWorldInteractionChecks } = require("./check-world-interaction-policy");
const {
  ContentPackRuntime,
  SECTION_KEYS,
} = require("../content-pack-runtime");
const { run: runContentPackChecks } = require("./check-content-pack-runtime");

const PREVIEW_DATE_KEY = "2026-08-28";
const PREVIEW_DAILY_SEED = "m1-r1-preview-seed";
const PREVIEW_DAY_START_MS = Date.UTC(2026, 7, 28, 8, 0, 0);
const PREVIEW_DURATION_SECONDS = 60;
const PACK_FIXTURE_PATH = path.join(
  __dirname,
  "..",
  "config",
  "content-packs",
  "m1-kernel-fixture",
  "pack.json"
);

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function loadPackFixture() {
  return JSON.parse(fs.readFileSync(PACK_FIXTURE_PATH, "utf8"));
}

function createTimeSource(initialMs) {
  let nowMs = initialMs;
  return {
    now: () => nowMs,
    advanceBy: (deltaMs) => {
      nowMs += deltaMs;
    },
  };
}

function createManualScheduler() {
  const tasks = [];
  return {
    schedule: (task) => tasks.push(task),
    flushNext: () => {
      const task = tasks.shift();
      if (task) task();
    },
    flushAll: () => {
      while (tasks.length > 0) {
        tasks.shift()();
      }
    },
  };
}

function createPreviewMindConnector(schedule) {
  let nowMs = Date.UTC(2026, 7, 28, 9, 0, 0);
  let conversationSequence = 0;
  let requestSequence = 0;
  return new StubMindConnector({
    nowMs: () => nowMs++,
    createConversationId: () => `preview-conversation-${++conversationSequence}`,
    createRequestId: () => `preview-request-${++requestSequence}`,
    schedule,
  });
}

function buildWorldPreviewFacts() {
  return [
    [WORLD_EVENT_TYPES.touchGesture, { gesture: "pat", targetId: "head" }],
    [WORLD_EVENT_TYPES.pickup, { targetId: "companion" }],
    [WORLD_EVENT_TYPES.drag, { targetId: "companion" }],
    [WORLD_EVENT_TYPES.release, { targetId: "companion" }],
    [WORLD_EVENT_TYPES.itemHeld, { itemId: "cookie" }],
    [WORLD_EVENT_TYPES.itemOffered, { itemId: "cookie", targetId: "companion" }],
    [WORLD_EVENT_TYPES.itemDropped, { itemId: "cookie" }],
    [WORLD_EVENT_TYPES.itemPickedUp, { itemId: "cookie", actorId: "companion" }],
    [WORLD_EVENT_TYPES.itemConsumed, { itemId: "cookie", actorId: "companion" }],
    [WORLD_EVENT_TYPES.activityPropAvailable, { propId: "easel", activityId: "sketching" }],
    [WORLD_EVENT_TYPES.activityEntered, { activityId: "sketching", propId: "easel" }],
    [WORLD_EVENT_TYPES.activityExited, { activityId: "sketching", propId: "easel" }],
    [WORLD_EVENT_TYPES.mediaSignal, { signal: "playing", value: "quiet-video", active: true }],
    [WORLD_EVENT_TYPES.musicSignal, { signal: "playing", value: "soft-song", active: true }],
    [WORLD_EVENT_TYPES.contextSignal, { signal: "foreground_app", value: "code-editor", active: true }],
    [WORLD_EVENT_TYPES.routineInterrupted, { routineId: "sketching", reason: "user_interaction" }],
    [WORLD_EVENT_TYPES.routineResumed, { routineId: "sketching", reason: "user_interaction_released" }],
  ];
}

function buildSyntheticAgenda() {
  return buildDailyAgenda({
    dateKey: PREVIEW_DATE_KEY,
    dailySeed: PREVIEW_DAILY_SEED,
    dayStartMs: PREVIEW_DAY_START_MS,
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
        startOffsetMs: 12000,
        durationMs: 10000,
        poolId: "focus-pool",
        interruptionPolicy: "adapt",
      },
      {
        id: "media-anchor",
        startOffsetMs: 27000,
        durationMs: 10000,
        routineId: "media-break",
        interruptionPolicy: "skip",
      },
      {
        id: "wind-down-anchor",
        startOffsetMs: 40000,
        durationMs: 12000,
        routineId: "wind-down",
        interruptionPolicy: "resume",
      },
    ],
    routinePools: {
      "focus-pool": [
        { id: "sketching" },
        { id: "reading" },
        { id: "puzzle" },
      ],
    },
  });
}

function holdsForSecond(second) {
  if (second >= 2 && second < 4) {
    return ["media_context", "user_interaction"];
  }
  if (second >= 14 && second < 17) {
    return ["agent_work"];
  }
  if (second >= 29 && second < 31) {
    return ["safety_hold"];
  }
  return [];
}

function buildClockControlProof() {
  const normalSource = createTimeSource(PREVIEW_DAY_START_MS);
  const normalClock = new SimulationClock({
    mode: "normal",
    sourceNow: normalSource.now,
  });
  const normalStart = normalClock.getSnapshot();
  normalSource.advanceBy(1000);
  const normalAdvanced = normalClock.getSnapshot();

  const previewSource = createTimeSource(5000);
  const previewClock = new SimulationClock({
    mode: "preview",
    sourceNow: previewSource.now,
    startTimeMs: PREVIEW_DAY_START_MS,
    rate: 20,
  });
  const previewStart = previewClock.getSnapshot();
  previewSource.advanceBy(100);
  const accelerated = previewClock.getSnapshot();
  const paused = previewClock.pause();
  previewSource.advanceBy(1000);
  const pausedAfterSourceAdvance = previewClock.getSnapshot();
  const manualAdvance = previewClock.advanceBy(1000);
  previewClock.setRate(10);
  const resumed = previewClock.resume();
  previewSource.advanceBy(100);
  const resumedAdvanced = previewClock.getSnapshot();

  const proof = {
    normalStart,
    normalAdvanced,
    previewStart,
    accelerated,
    paused,
    pausedAfterSourceAdvance,
    manualAdvance,
    resumed,
    resumedAdvanced,
  };

  assert(normalAdvanced.currentTimeMs - normalStart.currentTimeMs === 1000, "normal clock proof did not follow injected wall time");
  assert(accelerated.currentTimeMs - previewStart.currentTimeMs === 2000, "accelerated clock proof did not apply rate 20");
  assert(paused.paused, "clock control proof did not pause");
  assert(
    pausedAfterSourceAdvance.currentTimeMs === paused.currentTimeMs,
    "paused clock changed while its source advanced"
  );
  assert(manualAdvance.currentTimeMs - paused.currentTimeMs === 1000, "manual clock advance proof failed");
  assert(!resumed.paused, "clock control proof did not resume");
  assert(resumedAdvanced.currentTimeMs - resumed.currentTimeMs === 1000, "resumed clock did not apply replacement rate 10");

  return proof;
}

function runClockAgendaScenario() {
  const clockProof = buildClockControlProof();
  const agenda = buildSyntheticAgenda();
  const scheduler = new LifeScheduler({ agenda });
  const source = createTimeSource(0);
  const agendaClock = new SimulationClock({
    mode: "preview",
    sourceNow: source.now,
    startTimeMs: PREVIEW_DAY_START_MS,
    rate: 10,
  });

  scheduler.advanceTo(agendaClock.getSnapshot().currentTimeMs, {
    holds: holdsForSecond(0),
  });
  for (let second = 1; second <= PREVIEW_DURATION_SECONDS; second += 1) {
    source.advanceBy(100);
    scheduler.advanceTo(agendaClock.getSnapshot().currentTimeMs, {
      holds: holdsForSecond(second),
    });
  }

  const finalSnapshot = scheduler.getSnapshot();
  const observedStates = [...new Set(finalSnapshot.timeline.map((entry) => entry.to))];
  const finalStates = finalSnapshot.items.map((item) => ({
    routineId: item.routineId,
    state: item.state,
    startOffsetMs: item.startAtMs - PREVIEW_DAY_START_MS,
    endOffsetMs: item.endAtMs - PREVIEW_DAY_START_MS,
    interruptedMs: item.accumulatedInterruptedMs,
  }));
  const selectedFlexibleRoutine = agenda.items.find((item) => item.poolId === "focus-pool").routineId;

  for (const state of Object.values(ROUTINE_STATES)) {
    assert(observedStates.includes(state), `clock/agenda preview did not observe lifecycle state "${state}"`);
  }
  assert(
    finalSnapshot.items.every((item) => [ROUTINE_STATES.completed, ROUTINE_STATES.skipped].includes(item.state)),
    "clock/agenda preview left a nonterminal routine"
  );
  assert(finalSnapshot.activeRoutineId === null, "clock/agenda preview left an active routine");

  return {
    runId: "M1-R1",
    dateKey: PREVIEW_DATE_KEY,
    dailySeed: PREVIEW_DAILY_SEED,
    durationSeconds: PREVIEW_DURATION_SECONDS,
    clockProof,
    agenda: {
      selectedFlexibleRoutine,
      observedStates,
      transitionCount: finalSnapshot.timeline.length,
      finalStates,
      timeline: finalSnapshot.timeline,
    },
  };
}

function runMindWorldScenario() {
  const scheduler = createManualScheduler();
  const connector = createPreviewMindConnector(scheduler.schedule);
  const health = connector.getHealthSnapshot();
  const conversation = connector.createConversation({ conversationId: "m1-r2-preview" });
  const streamEvents = [];
  const request = connector.send({
    conversationId: conversation.conversationId,
    message: "Keep me company while I finish this task.",
    onEvent: (event) => streamEvents.push(event),
  });
  scheduler.flushAll();

  const chunks = streamEvents.filter((event) => event.type === "chunk");
  const final = streamEvents.find((event) => event.type === "final");
  assert(final, "Mind preview did not emit a final suggestion");
  assert(
    chunks.map((event) => event.text).join("") === final.suggestion.speech,
    "Mind preview chunks did not reconstruct the final speech"
  );
  assert(final.authority === "advisory", "Mind preview output gained non-advisory authority");

  const cancelledEvents = [];
  const cancelledRequest = connector.send({
    conversationId: conversation.conversationId,
    message: "Cancel this response.",
    onEvent: (event) => cancelledEvents.push(event),
  });
  scheduler.flushNext();
  const eventCountAtCancel = cancelledEvents.length;
  const cancellation = connector.cancel({
    requestId: cancelledRequest.requestId,
    reason: "preview_cancelled",
  });
  scheduler.flushAll();
  const lateEventCount = cancelledEvents.length - eventCountAtCancel;
  assert(cancellation.cancelled, "Mind preview did not cancel an active request");
  assert(lateEventCount === 0, "Mind preview emitted late output after cancellation");
  assert(
    connector.getConversationSnapshot(conversation.conversationId).requestCount === 2,
    "Mind preview did not retain stable conversation identity"
  );

  const worldEvents = buildWorldPreviewFacts().map(([type, payload], index) =>
    normalizeWorldEvent({ type, payload }, {
      timestampMs: Date.UTC(2026, 7, 28, 9, 5, 0) + index,
      correlationId: `m1-r2-world-${String(index + 1).padStart(2, "0")}`,
    })
  );
  assert(worldEvents.length === 17, "World preview did not cover every required fact type");
  assert(worldEvents.every((event) => event.authority === "fact"), "World preview emitted an authoritative event");

  return {
    runId: "M1-R2",
    mind: {
      health,
      conversationId: conversation.conversationId,
      requestId: request.requestId,
      streamEvents,
      finalSuggestion: final.suggestion,
      finalProgress: final.runProgress,
      approvalRequest: final.approvalRequest,
      cancellation: {
        requestId: cancelledRequest.requestId,
        cancelled: cancellation.cancelled,
        reason: cancellation.reason,
        eventsBeforeCancel: eventCountAtCancel,
        lateEventCount,
      },
    },
    world: {
      eventCount: worldEvents.length,
      events: worldEvents,
    },
  };
}

function runContentPackScenario() {
  const runtime = new ContentPackRuntime({
    appVersion: "0.0.1",
    contentPackApiVersion: "1.0",
  });
  const source = loadPackFixture();
  const validated = runtime.validate(source);
  const initialCount = runtime.getSnapshot().count;
  const loaded = runtime.load(source);
  const loadedSnapshot = runtime.getSnapshot();
  const duplicate = runtime.load(source);
  const unloaded = runtime.unload(validated.id);
  const repeatedUnload = runtime.unload(validated.id);
  const residueCount = runtime.getSnapshot().count;
  const sectionCounts = Object.fromEntries(
    SECTION_KEYS.map((sectionKey) => [sectionKey, validated[sectionKey].length])
  );

  assert(initialCount === 0, "Content Pack preview did not begin with an empty registry");
  assert(loaded.loaded && loaded.count === 1, "Content Pack preview did not load exactly one pack");
  assert(loadedSnapshot.count === 1, "Content Pack snapshot did not expose one loaded pack");
  assert(!duplicate.loaded && duplicate.count === 1, "Content Pack repeat load was not idempotent");
  assert(unloaded.unloaded && unloaded.count === 0, "Content Pack unload did not return to zero records");
  assert(!repeatedUnload.unloaded && repeatedUnload.count === 0, "Content Pack repeat unload was not idempotent");
  assert(residueCount === 0, "Content Pack preview retained registry residue");
  assert(
    Object.values(sectionCounts).every((count) => count > 0),
    "Content Pack fixture did not represent every declarative section"
  );

  return {
    runId: "M1-R3-pack",
    pack: {
      id: validated.id,
      name: validated.name,
      version: validated.version,
      compatibility: validated.compatibility,
      sectionCounts,
      routineReferences: validated.routineTemplates.map((routine) => ({
        id: routine.id,
        requiredPropIds: routine.requiredPropIds,
        animationStateIds: routine.animationStateIds,
        dialogueFragmentIds: routine.dialogueFragmentIds,
      })),
    },
    lifecycle: {
      initialCount,
      loadedCount: loaded.count,
      duplicateLoadCount: duplicate.count,
      unloadCount: unloaded.count,
      repeatedUnloadCount: repeatedUnload.count,
      residueCount,
    },
  };
}

function runCombinedScenario() {
  return {
    runId: "M1-R3",
    clockAgenda: runClockAgendaScenario(),
    mindWorld: runMindWorldScenario(),
    contentPack: runContentPackScenario(),
  };
}

function expectRefusal(label, callback, expectedText) {
  let error = null;
  try {
    callback();
  } catch (caught) {
    error = caught;
  }
  assert(error, `${label} was not refused`);
  const message = String(error.message || error);
  assert(message.includes(expectedText), `${label} refusal did not include "${expectedText}": ${message}`);
  return { label, refused: true, error: message };
}

function runClockAgendaInvalidFixtures() {
  const refusals = [];
  refusals.push(expectRefusal(
    "invalid clock rate",
    () => new SimulationClock({ mode: "preview", sourceNow: () => 0, startTimeMs: 0, rate: 0 }),
    "greater than zero"
  ));
  refusals.push(expectRefusal(
    "non-finite injected time",
    () => new SimulationClock({ mode: "normal", sourceNow: () => Number.NaN }),
    "finite number"
  ));
  refusals.push(expectRefusal(
    "overlapping agenda anchors",
    () => buildDailyAgenda({
      dateKey: PREVIEW_DATE_KEY,
      dailySeed: PREVIEW_DAILY_SEED,
      dayStartMs: PREVIEW_DAY_START_MS,
      anchors: [
        { id: "one", startOffsetMs: 0, durationMs: 5000, routineId: "one" },
        { id: "two", startOffsetMs: 4000, durationMs: 5000, routineId: "two" },
      ],
    }),
    "overlaps"
  ));

  const scheduler = new LifeScheduler({ agenda: buildSyntheticAgenda() });
  const before = scheduler.getSnapshot();
  refusals.push(expectRefusal(
    "unknown scheduler hold",
    () => scheduler.advanceTo(PREVIEW_DAY_START_MS + 1000, { holds: ["mystery_hold"] }),
    "Unknown soft-priority hold"
  ));
  assert(
    JSON.stringify(scheduler.getSnapshot()) === JSON.stringify(before),
    "invalid scheduler fixture partially mutated authority"
  );

  return {
    runId: "M1-R1-invalid",
    refused: refusals.length,
    total: refusals.length,
    refusals,
  };
}

function runMindWorldInvalidFixtures() {
  const refusals = [];
  refusals.push(expectRefusal(
    "unsafe Mind intent suggestion",
    () => validateMindSuggestion({
      speech: "I will delete it.",
      emotion: "warm",
      suggestedIntent: "delete_files",
    }),
    "suggestedIntent"
  ));
  refusals.push(expectRefusal(
    "unknown World event type",
    () => normalizeWorldEvent({ type: "WORLD_TELEPORT", payload: {} }, {
      timestampMs: 1,
      correlationId: "m1-r2-invalid-type",
    }),
    "Unknown World event type"
  ));
  refusals.push(expectRefusal(
    "malformed World event payload",
    () => normalizeWorldEvent({
      type: WORLD_EVENT_TYPES.mediaSignal,
      payload: { signal: "playing", value: "video", active: "yes" },
    }, {
      timestampMs: 2,
      correlationId: "m1-r2-invalid-payload",
    }),
    "must be a boolean"
  ));
  return {
    runId: "M1-R2-invalid",
    refused: refusals.length,
    total: refusals.length,
    refusals,
  };
}

function runContentPackInvalidFixtures() {
  const runtime = new ContentPackRuntime({
    appVersion: "0.0.1",
    contentPackApiVersion: "1.0",
  });
  const refusals = [];

  const malformedCompatibility = loadPackFixture();
  malformedCompatibility.compatibility.minimumAppVersion = "soon-ish";
  refusals.push(expectRefusal(
    "malformed pack compatibility",
    () => runtime.load(malformedCompatibility),
    "semantic version"
  ));

  const traversal = loadPackFixture();
  traversal.outfits[0].assetPath = "../outside/outfit.json";
  refusals.push(expectRefusal(
    "pack path traversal",
    () => runtime.load(traversal),
    "contained relative path"
  ));

  const executableField = loadPackFixture();
  executableField.routineTemplates[0].script = "require('node:fs').rmSync('.')";
  refusals.push(expectRefusal(
    "code-like pack field",
    () => runtime.load(executableField),
    "forbidden executable field"
  ));

  const residueCount = runtime.getSnapshot().count;
  assert(residueCount === 0, "invalid Content Pack fixtures retained registry records");
  return {
    runId: "M1-R3-pack-invalid",
    refused: refusals.length,
    total: refusals.length,
    residueCount,
    refusals,
  };
}

function runCombinedInvalidFixtures() {
  const clockAgenda = runClockAgendaInvalidFixtures();
  const mindWorld = runMindWorldInvalidFixtures();
  const contentPack = runContentPackInvalidFixtures();
  const refusals = [
    ...clockAgenda.refusals,
    ...mindWorld.refusals,
    ...contentPack.refusals,
  ];
  return {
    runId: "M1-R3-invalid",
    refused: refusals.length,
    total: refusals.length,
    packResidueCount: contentPack.residueCount,
    refusals,
  };
}

function formatIso(ms) {
  return new Date(ms).toISOString();
}

function formatTimelineLine(entry) {
  const offsetSeconds = Math.round((entry.atMs - PREVIEW_DAY_START_MS) / 1000);
  const offset = String(offsetSeconds).padStart(2, "0");
  const transition = entry.from ? `${entry.from} -> ${entry.to}` : entry.to;
  const hold = entry.holdKind ? ` hold=${entry.holdKind}:${entry.holdPriority}` : "";
  return `T+${offset}s ${entry.routineId}: ${transition} (${entry.reason})${hold}`;
}

function renderClockAgenda(result, verification) {
  const lines = [
    "M1 KERNEL PREVIEW",
    "mode=clock-agenda checkpoint=M1-R1",
    "",
    "CLOCK",
    `normal mode=${result.clockProof.normalStart.mode} start=${formatIso(result.clockProof.normalStart.currentTimeMs)} advancedMs=${result.clockProof.normalAdvanced.currentTimeMs - result.clockProof.normalStart.currentTimeMs}`,
    `preview mode=${result.clockProof.previewStart.mode} rate=${result.clockProof.previewStart.rate} paused=${result.clockProof.previewStart.paused} start=${formatIso(result.clockProof.previewStart.currentTimeMs)}`,
    `pauseResume pausedStable=${result.clockProof.paused.currentTimeMs === result.clockProof.pausedAfterSourceAdvance.currentTimeMs} manualAdvanceMs=${result.clockProof.manualAdvance.currentTimeMs - result.clockProof.paused.currentTimeMs} resumedRate=${result.clockProof.resumed.rate}`,
    "",
    `AGENDA date=${result.dateKey} seed=${result.dailySeed} selectedFlexibleRoutine=${result.agenda.selectedFlexibleRoutine}`,
  ];
  lines.push(...result.agenda.timeline.map(formatTimelineLine));
  lines.push("", "FINAL ROUTINES");
  for (const item of result.agenda.finalStates) {
    lines.push(
      `${item.routineId}: state=${item.state} start=${item.startOffsetMs / 1000}s end=${item.endOffsetMs / 1000}s interrupted=${item.interruptedMs / 1000}s`
    );
  }
  lines.push(
    "",
    `VERIFY clock=${verification.clock ? "PASS" : "SKIP"} scheduler=${verification.scheduler ? "PASS" : "SKIP"} deterministicRepeat=${verification.deterministicRepeat ? "PASS" : "SKIP"}`
  );
  const summary = {
    runId: result.runId,
    durationSeconds: result.durationSeconds,
    selectedFlexibleRoutine: result.agenda.selectedFlexibleRoutine,
    observedStates: result.agenda.observedStates,
    finalStates: result.agenda.finalStates.map((item) => `${item.routineId}:${item.state}`),
    transitionCount: result.agenda.transitionCount,
    verification,
  };
  lines.push(`SUMMARY ${JSON.stringify(summary)}`, "M1-R1 CLOCK + AGENDA PASS");
  return lines.join("\n");
}

function renderMindWorld(result, verification) {
  const lines = [
    "M1 KERNEL PREVIEW",
    "mode=mind-world checkpoint=M1-R2",
    "",
    "MIND",
    `health=${result.mind.health.status} connector=${result.mind.health.connectorId} provider=${result.mind.health.provider.id}`,
    `conversation=${result.mind.conversationId} request=${result.mind.requestId}`,
  ];
  for (const event of result.mind.streamEvents) {
    if (event.type === "progress") {
      lines.push(`STREAM #${event.sequence} progress=${event.runProgress.status}:${event.runProgress.percent}%`);
    } else if (event.type === "chunk") {
      lines.push(`STREAM #${event.sequence} chunk=${JSON.stringify(event.text)}`);
    } else if (event.type === "final") {
      lines.push(
        `STREAM #${event.sequence} final speech=${JSON.stringify(event.suggestion.speech)} emotion=${event.suggestion.emotion} suggestedIntent=${event.suggestion.suggestedIntent} authority=${event.authority}`
      );
    }
  }
  lines.push(
    `progress=${result.mind.finalProgress.status}:${result.mind.finalProgress.percent}% approvalRequest=${result.mind.approvalRequest}`,
    `cancel request=${result.mind.cancellation.requestId} cancelled=${result.mind.cancellation.cancelled} reason=${result.mind.cancellation.reason} lateEvents=${result.mind.cancellation.lateEventCount}`,
    "",
    `WORLD FACTS count=${result.world.eventCount}`
  );
  for (const event of result.world.events) {
    const detail = Object.entries(event.payload)
      .map(([key, value]) => `${key}=${value}`)
      .join(" ");
    lines.push(`${event.correlationId} ${event.type} authority=${event.authority} ${detail}`);
  }
  lines.push(
    "",
    `VERIFY mind=${verification.mind ? "PASS" : "SKIP"} world=${verification.world ? "PASS" : "SKIP"} deterministicRepeat=${verification.deterministicRepeat ? "PASS" : "SKIP"}`
  );
  const summary = {
    runId: result.runId,
    conversationId: result.mind.conversationId,
    chunkCount: result.mind.streamEvents.filter((event) => event.type === "chunk").length,
    suggestion: result.mind.finalSuggestion,
    cancellation: result.mind.cancellation,
    worldEventCount: result.world.eventCount,
    worldEventTypes: result.world.events.map((event) => event.type),
    verification,
  };
  lines.push(`SUMMARY ${JSON.stringify(summary)}`, "M1-R2 MIND + WORLD PASS");
  return lines.join("\n");
}

function renderClockAgendaInvalidFixtures(result, verification) {
  const lines = [
    "M1 KERNEL PREVIEW",
    "mode=clock-agenda checkpoint=M1-R1 fixture=invalid",
    "",
  ];
  for (const refusal of result.refusals) {
    lines.push(`REFUSED ${refusal.label}: ${refusal.error}`);
  }
  lines.push(
    "",
    `VERIFY clock=${verification.clock ? "PASS" : "SKIP"} scheduler=${verification.scheduler ? "PASS" : "SKIP"}`,
    `SUMMARY ${JSON.stringify({ runId: result.runId, refused: result.refused, total: result.total, verification })}`,
    `INVALID FIXTURES PASS (${result.refused}/${result.total} refused)`
  );
  return lines.join("\n");
}

function renderMindWorldInvalidFixtures(result, verification) {
  const lines = [
    "M1 KERNEL PREVIEW",
    "mode=mind-world checkpoint=M1-R2 fixture=invalid",
    "",
  ];
  for (const refusal of result.refusals) {
    lines.push(`REFUSED ${refusal.label}: ${refusal.error}`);
  }
  lines.push(
    "",
    `VERIFY mind=${verification.mind ? "PASS" : "SKIP"} world=${verification.world ? "PASS" : "SKIP"}`,
    `SUMMARY ${JSON.stringify({ runId: result.runId, refused: result.refused, total: result.total, verification })}`,
    `INVALID MIND/WORLD FIXTURES PASS (${result.refused}/${result.total} refused)`
  );
  return lines.join("\n");
}

function renderCombined(result, verification) {
  const clockAgenda = result.clockAgenda;
  const mindWorld = result.mindWorld;
  const contentPack = result.contentPack;
  const lines = [
    "M1 KERNEL PREVIEW",
    "mode=combined checkpoint=M1-R3",
    "",
    "CLOCK + AGENDA",
    `mode=${clockAgenda.clockProof.previewStart.mode} rate=${clockAgenda.clockProof.previewStart.rate} paused=${clockAgenda.clockProof.previewStart.paused} start=${formatIso(clockAgenda.clockProof.previewStart.currentTimeMs)}`,
    `date=${clockAgenda.dateKey} seed=${clockAgenda.dailySeed} selectedFlexibleRoutine=${clockAgenda.agenda.selectedFlexibleRoutine}`,
  ];
  lines.push(...clockAgenda.agenda.timeline.map(formatTimelineLine));
  lines.push(
    "",
    "MIND",
    `health=${mindWorld.mind.health.status} connector=${mindWorld.mind.health.connectorId} conversation=${mindWorld.mind.conversationId}`
  );
  for (const event of mindWorld.mind.streamEvents) {
    if (event.type === "progress") {
      lines.push(`STREAM #${event.sequence} progress=${event.runProgress.status}:${event.runProgress.percent}%`);
    } else if (event.type === "chunk") {
      lines.push(`STREAM #${event.sequence} chunk=${JSON.stringify(event.text)}`);
    } else if (event.type === "final") {
      lines.push(
        `STREAM #${event.sequence} final emotion=${event.suggestion.emotion} suggestedIntent=${event.suggestion.suggestedIntent} authority=${event.authority}`
      );
    }
  }
  lines.push(
    `cancelled=${mindWorld.mind.cancellation.cancelled} lateEvents=${mindWorld.mind.cancellation.lateEventCount} approvalRequest=${mindWorld.mind.approvalRequest}`,
    "",
    `WORLD FACTS count=${mindWorld.world.eventCount}`
  );
  for (const event of mindWorld.world.events) {
    lines.push(`${event.correlationId} ${event.type} authority=${event.authority}`);
  }
  lines.push(
    "",
    "CONTENT PACK V1",
    `pack=${contentPack.pack.id} name=${JSON.stringify(contentPack.pack.name)} version=${contentPack.pack.version} api=${contentPack.pack.compatibility.contentPackApi}`,
    `sections=${SECTION_KEYS.map((key) => `${key}:${contentPack.pack.sectionCounts[key]}`).join(" ")}`,
    `load count=${contentPack.lifecycle.loadedCount} duplicateLoadCount=${contentPack.lifecycle.duplicateLoadCount}`,
    `unload count=${contentPack.lifecycle.unloadCount} repeatedUnloadCount=${contentPack.lifecycle.repeatedUnloadCount} residue=${contentPack.lifecycle.residueCount}`,
    "",
    `VERIFY clock=${verification.clock ? "PASS" : "SKIP"} scheduler=${verification.scheduler ? "PASS" : "SKIP"} mind=${verification.mind ? "PASS" : "SKIP"} world=${verification.world ? "PASS" : "SKIP"} contentPack=${verification.contentPack ? "PASS" : "SKIP"} deterministicRepeat=${verification.deterministicRepeat ? "PASS" : "SKIP"}`
  );
  const summary = {
    runId: result.runId,
    clockAgenda: {
      durationSeconds: clockAgenda.durationSeconds,
      observedStates: clockAgenda.agenda.observedStates,
      transitionCount: clockAgenda.agenda.transitionCount,
    },
    mind: {
      chunkCount: mindWorld.mind.streamEvents.filter((event) => event.type === "chunk").length,
      suggestion: mindWorld.mind.finalSuggestion,
      cancellation: mindWorld.mind.cancellation,
    },
    worldEventCount: mindWorld.world.eventCount,
    contentPack: {
      id: contentPack.pack.id,
      version: contentPack.pack.version,
      sectionCounts: contentPack.pack.sectionCounts,
      loadedCount: contentPack.lifecycle.loadedCount,
      residueCount: contentPack.lifecycle.residueCount,
    },
    verification,
  };
  lines.push(`SUMMARY ${JSON.stringify(summary)}`, "M1-R3 COMBINED KERNEL PASS");
  return lines.join("\n");
}

function renderCombinedInvalidFixtures(result, verification) {
  const lines = [
    "M1 KERNEL PREVIEW",
    "mode=combined checkpoint=M1-R3 fixture=invalid",
    "",
  ];
  for (const refusal of result.refusals) {
    lines.push(`REFUSED ${refusal.label}: ${refusal.error}`);
  }
  lines.push(
    "",
    `PACK RESIDUE count=${result.packResidueCount}`,
    `VERIFY clock=${verification.clock ? "PASS" : "SKIP"} scheduler=${verification.scheduler ? "PASS" : "SKIP"} mind=${verification.mind ? "PASS" : "SKIP"} world=${verification.world ? "PASS" : "SKIP"} contentPack=${verification.contentPack ? "PASS" : "SKIP"}`,
    `SUMMARY ${JSON.stringify({ runId: result.runId, refused: result.refused, total: result.total, packResidueCount: result.packResidueCount, verification })}`,
    `INVALID M1 FIXTURES PASS (${result.refused}/${result.total} refused)`
  );
  return lines.join("\n");
}

function parseArguments(args) {
  const clockAgenda = args.includes("--clock-agenda");
  const mindWorld = args.includes("--mind-world");
  const verify = args.includes("--verify");
  const fixtureIndex = args.indexOf("--fixture");
  const fixture = fixtureIndex >= 0 ? args[fixtureIndex + 1] : null;
  const selectedModes = [
    clockAgenda ? "clock-agenda" : null,
    mindWorld ? "mind-world" : null,
  ].filter(Boolean);
  if (selectedModes.length > 1) {
    throw new Error("Select at most one checkpoint mode: --clock-agenda or --mind-world.");
  }
  if (fixtureIndex >= 0 && fixture !== "invalid") {
    throw new Error("--fixture currently supports only \"invalid\".");
  }
  return { mode: selectedModes[0] || "combined", verify, fixture };
}

function main(args = process.argv.slice(2)) {
  const options = parseArguments(args);
  const verification = {
    clock: false,
    scheduler: false,
    mind: false,
    world: false,
    deterministicRepeat: false,
  };
  if (options.mode === "combined") {
    verification.contentPack = false;
  }
  if (options.verify) {
    if (["clock-agenda", "combined"].includes(options.mode)) {
      runSimulationClockChecks({ quiet: true });
      runLifeSchedulerChecks({ quiet: true });
      verification.clock = true;
      verification.scheduler = true;
    }
    if (["mind-world", "combined"].includes(options.mode)) {
      runMindConnectorChecks({ quiet: true });
      runWorldInteractionChecks({ quiet: true });
      verification.mind = true;
      verification.world = true;
    }
    if (options.mode === "combined") {
      runContentPackChecks({ quiet: true });
      verification.contentPack = true;
    }
  }

  if (options.fixture === "invalid") {
    if (options.mode === "clock-agenda") {
      const result = runClockAgendaInvalidFixtures();
      console.log(renderClockAgendaInvalidFixtures(result, verification));
    } else if (options.mode === "mind-world") {
      const result = runMindWorldInvalidFixtures();
      console.log(renderMindWorldInvalidFixtures(result, verification));
    } else {
      const result = runCombinedInvalidFixtures();
      console.log(renderCombinedInvalidFixtures(result, verification));
    }
    return;
  }

  const runScenario = {
    "clock-agenda": runClockAgendaScenario,
    "mind-world": runMindWorldScenario,
    combined: runCombinedScenario,
  }[options.mode];
  const result = runScenario();
  if (options.verify) {
    const repeat = runScenario();
    assert(JSON.stringify(repeat) === JSON.stringify(result), `${options.mode} preview repeat output changed`);
    verification.deterministicRepeat = true;
  }
  const rendered = options.mode === "clock-agenda"
    ? renderClockAgenda(result, verification)
    : options.mode === "mind-world"
      ? renderMindWorld(result, verification)
      : renderCombined(result, verification);
  console.log(rendered);
}

if (require.main === module) {
  try {
    main();
  } catch (error) {
    console.error(error.message || String(error));
    process.exit(1);
  }
}

module.exports = {
  buildSyntheticAgenda,
  buildWorldPreviewFacts,
  loadPackFixture,
  main,
  runClockAgendaScenario,
  runClockAgendaInvalidFixtures,
  runCombinedInvalidFixtures,
  runCombinedScenario,
  runContentPackInvalidFixtures,
  runContentPackScenario,
  runMindWorldInvalidFixtures,
  runMindWorldScenario,
};
