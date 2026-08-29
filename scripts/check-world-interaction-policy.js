"use strict";

const {
  WORLD_EVENT_TYPES,
  normalizeWorldEvent,
} = require("../world-interaction-policy");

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

function testNormalizesTouchAsAnInjectedFactEnvelope() {
  const input = {
    type: WORLD_EVENT_TYPES.touchGesture,
    payload: {
      gesture: "pat",
      targetId: "head",
    },
  };
  const event = normalizeWorldEvent(input, {
    timestampMs: 1234,
    correlationId: "world-touch-1",
  });

  assertEqual(event.schemaVersion, "1.0", "World event should expose its schema version");
  assertEqual(event.type, "WORLD_TOUCH_GESTURE", "World event should preserve the normalized fact type");
  assertEqual(event.correlationId, "world-touch-1", "World event should use injected correlation identity");
  assertEqual(event.ts, 1234, "World event should use the injected timestamp");
  assertEqual(event.source, "local", "World event should default to the local fact source");
  assertEqual(event.authority, "fact", "World event should identify itself as non-authoritative fact");
  assertEqual(event.payload.gesture, "pat", "touch event should preserve the normalized gesture");
  assertEqual(event.payload.targetId, "head", "touch event should preserve the bounded target");
}

function testNormalizesEveryRequiredVocabularyFamily() {
  const cases = [
    [WORLD_EVENT_TYPES.touchGesture, { gesture: "poke", targetId: "shoulder" }],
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

  assertEqual(cases.length, 17, "fixture should cover every required normalized World fact");
  assertEqual(
    new Set(Object.values(WORLD_EVENT_TYPES)).size,
    cases.length,
    "World vocabulary should expose one unique type for every fixture"
  );
  cases.forEach(([type, payload], index) => {
    const normalized = normalizeWorldEvent({ type, payload }, {
      timestampMs: 2000 + index,
      correlationId: `world-${index + 1}`,
    });
    assertEqual(normalized.type, type, `World type ${type} should normalize`);
    assertEqual(normalized.authority, "fact", `World type ${type} should remain fact-only`);
    assertDeepEqual(normalized.payload, payload, `World type ${type} should preserve its bounded payload`);
  });
}

function testInvalidFactsFailWithoutMutationOrAuthorityLeakage() {
  const source = {
    type: WORLD_EVENT_TYPES.itemOffered,
    payload: {
      itemId: "cookie",
      targetId: "companion",
      stateMutation: "force_eating",
    },
  };
  const before = JSON.stringify(source);
  const normalized = normalizeWorldEvent(source, {
    timestampMs: 9000,
    correlationId: "world-safe-1",
  });
  assertEqual(
    Object.prototype.hasOwnProperty.call(normalized.payload, "stateMutation"),
    false,
    "unknown authority-bearing payload fields should be ignored"
  );
  normalized.payload.itemId = "tampered";
  assertEqual(source.payload.itemId, "cookie", "normalized payload should not expose mutable source data");
  assertEqual(JSON.stringify(source), before, "normalization should not mutate the source fact");

  assertThrows(
    () => normalizeWorldEvent({ type: "WORLD_TELEPORT", payload: {} }, {
      timestampMs: 1,
      correlationId: "world-invalid-type",
    }),
    "Unknown World event type",
    "unknown World event types should fail explicitly"
  );
  assertThrows(
    () => normalizeWorldEvent({ type: WORLD_EVENT_TYPES.touchGesture, payload: { gesture: "pat" } }, {
      timestampMs: 1,
      correlationId: "world-missing-payload",
    }),
    "targetId",
    "missing required payload fields should fail explicitly"
  );
  assertThrows(
    () => normalizeWorldEvent({
      type: WORLD_EVENT_TYPES.mediaSignal,
      payload: { signal: "playing", value: "video", active: "yes" },
    }, {
      timestampMs: 1,
      correlationId: "world-invalid-boolean",
    }),
    "must be a boolean",
    "invalid payload field types should fail explicitly"
  );
  assertThrows(
    () => normalizeWorldEvent({ type: WORLD_EVENT_TYPES.pickup, payload: { targetId: "companion" } }, {
      timestampMs: Number.NaN,
      correlationId: "world-invalid-time",
    }),
    "finite number",
    "non-finite injected timestamps should fail explicitly"
  );
  assertThrows(
    () => normalizeWorldEvent({ type: WORLD_EVENT_TYPES.pickup, payload: { targetId: "companion" } }, {
      timestampMs: -1,
      correlationId: "world-negative-time",
    }),
    "zero or greater",
    "negative injected timestamps should fail explicitly"
  );
  assertEqual(JSON.stringify(source), before, "refused facts should leave source authority unchanged");
}

function run({ quiet = false } = {}) {
  testNormalizesTouchAsAnInjectedFactEnvelope();
  testNormalizesEveryRequiredVocabularyFamily();
  testInvalidFactsFailWithoutMutationOrAuthorityLeakage();
  if (!quiet) {
    console.log("[world-interaction-policy] checks passed");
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
