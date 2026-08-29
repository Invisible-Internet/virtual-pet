"use strict";

const {
  SAFE_EMOTIONS,
  SAFE_SUGGESTED_INTENTS,
  StubMindConnector,
  validateMindSuggestion,
} = require("../mind-connector");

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

function createConnector(overrides = {}) {
  let conversationSequence = 0;
  let requestSequence = 0;
  let nowMs = 1000;
  return new StubMindConnector({
    nowMs: () => nowMs++,
    createConversationId: () => `conversation-${++conversationSequence}`,
    createRequestId: () => `request-${++requestSequence}`,
    schedule: (task) => task(),
    ...overrides,
  });
}

function createManualScheduler() {
  const tasks = [];
  return {
    schedule: (task) => tasks.push(task),
    pending: () => tasks.length,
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

function createReverseScheduler() {
  const tasks = [];
  return {
    schedule: (task) => tasks.push(task),
    flushAll: () => {
      while (tasks.length > 0) {
        tasks.pop()();
      }
    },
  };
}

function testHealthSnapshotDeclaresAdvisoryCapabilities() {
  const connector = createConnector();
  const health = connector.getHealthSnapshot();

  assertEqual(health.status, "healthy", "stub connector should report healthy");
  assertEqual(health.connectorId, "m1-local-stub", "health should identify the deterministic stub");
  assertEqual(health.capabilities.conversationSend, true, "health should advertise conversation send");
  assertEqual(health.capabilities.responseStreaming, true, "health should advertise response streaming");
  assertEqual(health.capabilities.cancellation, true, "health should advertise cancellation");
  assertEqual(health.capabilities.runProgress, true, "health should advertise optional progress");
  assertEqual(health.capabilities.approvalRequests, false, "stub should not request approvals");
  assertEqual(health.capabilities.stateMutation, false, "Mind suggestions must not own state mutation");
  assertEqual(health.capabilities.fileAccess, false, "Mind suggestions must not own file access");
  assertEqual(health.capabilities.memoryWrite, false, "Mind suggestions must not own memory writes");
  assertEqual(health.capabilities.toolExecution, false, "Mind suggestions must not own tools");
  assertEqual(health.provider.id, "local-stub", "optional provider metadata should be present");

  health.provider.id = "tampered";
  assertEqual(
    connector.getHealthSnapshot().provider.id,
    "local-stub",
    "health snapshots should not expose mutable connector authority"
  );
}

function testStreamsWithinAStableConversation() {
  const scheduler = createManualScheduler();
  const connector = createConnector({ schedule: scheduler.schedule });
  const conversation = connector.createConversation({ conversationId: "conversation-preview" });
  const events = [];
  const request = connector.send({
    conversationId: conversation.conversationId,
    message: "Sit with me while I finish this task.",
    onEvent: (event) => events.push(event),
  });

  assertEqual(request.conversationId, "conversation-preview", "send should preserve conversation identity");
  assertEqual(request.status, "streaming", "scheduled response should begin streaming");
  assert(scheduler.pending() > 0, "send should use the injected stream scheduler");

  scheduler.flushAll();
  const chunks = events.filter((event) => event.type === "chunk");
  const final = events.find((event) => event.type === "final");
  assertEqual(
    chunks.map((event) => event.text).join(""),
    "I'm here. We can keep this little moment quiet.",
    "ordered chunks should reconstruct the bounded stub speech"
  );
  assert(final, "stream should emit one final response");
  assertEqual(final.suggestion.emotion, "warm", "final response should expose a validated emotion");
  assertEqual(final.suggestion.suggestedIntent, "acknowledge", "final response should expose a safe intent suggestion");
  assertEqual(final.authority, "advisory", "Mind output should identify itself as advisory");
  assertEqual(final.runProgress.status, "completed", "final response should expose optional run progress");
  assertEqual(final.approvalRequest, null, "stub should expose that no approval is requested");
  assertEqual(final.provider.id, "local-stub", "final response should include optional provider metadata");
  assertEqual(
    connector.getRequestSnapshot(request.requestId).status,
    "completed",
    "request snapshot should become completed after the final event"
  );

  const secondEvents = [];
  const secondRequest = connector.send({
    conversationId: conversation.conversationId,
    message: "Thanks.",
    onEvent: (event) => secondEvents.push(event),
  });
  scheduler.flushAll();
  assertEqual(secondRequest.conversationId, request.conversationId, "later sends should retain stable conversation identity");
  assertEqual(
    connector.getConversationSnapshot(conversation.conversationId).requestCount,
    2,
    "conversation snapshot should count both requests"
  );
}

function testStreamOrderingDoesNotDependOnSchedulerBatchOrder() {
  const scheduler = createReverseScheduler();
  const connector = createConnector({ schedule: scheduler.schedule });
  const conversation = connector.createConversation();
  const events = [];
  connector.send({
    conversationId: conversation.conversationId,
    message: "Keep the stream ordered.",
    onEvent: (event) => events.push(event),
  });
  scheduler.flushAll();

  assertEqual(
    events.map((event) => event.type).join(","),
    "progress,chunk,chunk,chunk,final",
    "connector should schedule each next event only after the previous event emits"
  );
  assertEqual(
    events.filter((event) => event.type === "chunk").map((event) => event.text).join(""),
    "I'm here. We can keep this little moment quiet.",
    "scheduler batch order must not reorder stream chunks"
  );
}

function testCancellationSuppressesLateOutput() {
  const scheduler = createManualScheduler();
  const connector = createConnector({ schedule: scheduler.schedule });
  const conversation = connector.createConversation();
  const events = [];
  const request = connector.send({
    conversationId: conversation.conversationId,
    message: "Start a response, then stop.",
    onEvent: (event) => events.push(event),
  });

  scheduler.flushNext();
  assertEqual(events.length, 1, "one scheduled progress event should emit before cancellation");
  const cancelled = connector.cancel({ requestId: request.requestId, reason: "owner_cancelled" });
  assertEqual(cancelled.cancelled, true, "active stream should report successful cancellation");
  assertEqual(cancelled.status, "cancelled", "cancel result should expose cancelled status");
  assertEqual(cancelled.reason, "owner_cancelled", "cancel result should preserve its bounded reason");

  scheduler.flushAll();
  assertEqual(events.length, 1, "queued chunks and final suggestion must not emit after cancellation");
  assert(
    !events.some((event) => event.type === "final"),
    "cancelled stream must not emit a late suggestion"
  );
  assertEqual(
    connector.getRequestSnapshot(request.requestId).status,
    "cancelled",
    "request snapshot should retain cancelled status"
  );
  assertEqual(
    connector.cancel({ requestId: request.requestId, reason: "again" }).cancelled,
    false,
    "repeat cancellation should be idempotent"
  );
}

function testSuggestionValidationRejectsAuthorityEscalation() {
  const valid = validateMindSuggestion({
    speech: "  Quiet company, coming right up.  ",
    emotion: "calm",
    suggestedIntent: "rest",
  });
  assertEqual(valid.speech, "Quiet company, coming right up.", "validator should trim bounded speech");
  assert(SAFE_EMOTIONS.includes(valid.emotion), "validator should expose the shared emotion vocabulary");
  assert(
    SAFE_SUGGESTED_INTENTS.includes(valid.suggestedIntent),
    "validator should expose the shared suggested-intent vocabulary"
  );

  const authoritativeState = { bodyState: "Idle", files: [], memory: [] };
  const before = JSON.stringify(authoritativeState);
  assertThrows(
    () => validateMindSuggestion({
      speech: "I will do it.",
      emotion: "warm",
      suggestedIntent: "delete_files",
    }),
    "suggestedIntent",
    "validator should reject tool-like authority escalation"
  );
  assertThrows(
    () => validateMindSuggestion({
      speech: "I changed state.",
      emotion: "warm",
      suggestedIntent: "acknowledge",
      stateMutation: authoritativeState,
    }),
    "exactly speech, emotion, and suggestedIntent",
    "validator should reject extra authority-bearing fields"
  );
  assertEqual(
    JSON.stringify(authoritativeState),
    before,
    "rejected suggestions must not mutate supplied authority objects"
  );
}

function run({ quiet = false } = {}) {
  testHealthSnapshotDeclaresAdvisoryCapabilities();
  testStreamsWithinAStableConversation();
  testStreamOrderingDoesNotDependOnSchedulerBatchOrder();
  testCancellationSuppressesLateOutput();
  testSuggestionValidationRejectsAuthorityEscalation();
  if (!quiet) {
    console.log("[mind-connector] checks passed");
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
