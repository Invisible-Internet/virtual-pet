"use strict";

const SCHEMA_VERSION = "1.0";
const WORLD_EVENT_TYPES = Object.freeze({
  touchGesture: "WORLD_TOUCH_GESTURE",
  pickup: "WORLD_PICKUP",
  drag: "WORLD_DRAG",
  release: "WORLD_RELEASE",
  itemHeld: "WORLD_ITEM_HELD",
  itemOffered: "WORLD_ITEM_OFFERED",
  itemDropped: "WORLD_ITEM_DROPPED",
  itemPickedUp: "WORLD_ITEM_PICKED_UP",
  itemConsumed: "WORLD_ITEM_CONSUMED",
  activityPropAvailable: "WORLD_ACTIVITY_PROP_AVAILABLE",
  activityEntered: "WORLD_ACTIVITY_ENTERED",
  activityExited: "WORLD_ACTIVITY_EXITED",
  mediaSignal: "WORLD_MEDIA_SIGNAL",
  musicSignal: "WORLD_MUSIC_SIGNAL",
  contextSignal: "WORLD_CONTEXT_SIGNAL",
  routineInterrupted: "WORLD_ROUTINE_INTERRUPTED",
  routineResumed: "WORLD_ROUTINE_RESUMED",
});

const TEXT_FIELDS = Object.freeze({
  gesture: 32,
  targetId: 96,
  actorId: 96,
  itemId: 96,
  propId: 96,
  activityId: 96,
  signal: 64,
  value: 160,
  routineId: 96,
  reason: 96,
});

const EVENT_SCHEMAS = Object.freeze({
  [WORLD_EVENT_TYPES.touchGesture]: { required: ["gesture", "targetId"] },
  [WORLD_EVENT_TYPES.pickup]: { required: ["targetId"], optional: ["actorId"] },
  [WORLD_EVENT_TYPES.drag]: { required: ["targetId"], optional: ["actorId"] },
  [WORLD_EVENT_TYPES.release]: { required: ["targetId"], optional: ["actorId"] },
  [WORLD_EVENT_TYPES.itemHeld]: { required: ["itemId"], optional: ["actorId", "targetId"] },
  [WORLD_EVENT_TYPES.itemOffered]: { required: ["itemId", "targetId"], optional: ["actorId"] },
  [WORLD_EVENT_TYPES.itemDropped]: { required: ["itemId"], optional: ["actorId"] },
  [WORLD_EVENT_TYPES.itemPickedUp]: { required: ["itemId", "actorId"] },
  [WORLD_EVENT_TYPES.itemConsumed]: { required: ["itemId", "actorId"] },
  [WORLD_EVENT_TYPES.activityPropAvailable]: { required: ["propId", "activityId"] },
  [WORLD_EVENT_TYPES.activityEntered]: { required: ["activityId"], optional: ["propId"] },
  [WORLD_EVENT_TYPES.activityExited]: { required: ["activityId"], optional: ["propId"] },
  [WORLD_EVENT_TYPES.mediaSignal]: { required: ["signal", "value", "active"] },
  [WORLD_EVENT_TYPES.musicSignal]: { required: ["signal", "value", "active"] },
  [WORLD_EVENT_TYPES.contextSignal]: { required: ["signal", "value", "active"] },
  [WORLD_EVENT_TYPES.routineInterrupted]: { required: ["routineId", "reason"] },
  [WORLD_EVENT_TYPES.routineResumed]: { required: ["routineId", "reason"] },
});

function requirePlainObject(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${label} must be an object.`);
  }
  return value;
}

function requireBoundedText(value, label, maxLength) {
  const normalized = typeof value === "string" ? value.trim() : "";
  if (!normalized) {
    throw new Error(`${label} must be a non-empty string.`);
  }
  if (normalized.length > maxLength) {
    throw new Error(`${label} must be ${maxLength} characters or fewer.`);
  }
  return normalized;
}

function normalizePayloadField(sourcePayload, field) {
  if (field === "active") {
    if (typeof sourcePayload[field] !== "boolean") {
      throw new Error(`World event payload field "${field}" must be a boolean.`);
    }
    return sourcePayload[field];
  }
  return requireBoundedText(sourcePayload[field], field, TEXT_FIELDS[field]);
}

function normalizeWorldEvent(input, envelope = {}) {
  const sourceEvent = requirePlainObject(input, "World event");
  const schema = EVENT_SCHEMAS[sourceEvent.type];
  if (!schema) {
    throw new Error(`Unknown World event type "${sourceEvent.type}".`);
  }
  const sourcePayload = requirePlainObject(sourceEvent.payload, "World event payload");
  if (!Number.isFinite(envelope.timestampMs)) {
    throw new Error("World event timestampMs must be an injected finite number.");
  }
  if (envelope.timestampMs < 0) {
    throw new Error("World event timestampMs must be zero or greater.");
  }

  const payload = {};
  for (const field of schema.required) {
    payload[field] = normalizePayloadField(sourcePayload, field);
  }
  for (const field of schema.optional || []) {
    if (sourcePayload[field] !== undefined) {
      payload[field] = normalizePayloadField(sourcePayload, field);
    }
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    type: sourceEvent.type,
    correlationId: requireBoundedText(envelope.correlationId, "correlationId", 96),
    ts: envelope.timestampMs,
    source: "local",
    authority: "fact",
    payload,
  };
}

module.exports = {
  SCHEMA_VERSION,
  WORLD_EVENT_TYPES,
  normalizeWorldEvent,
};
