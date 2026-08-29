"use strict";

const CONNECTOR_ID = "m1-local-stub";
const SCHEMA_VERSION = "1.0";
const SAFE_EMOTIONS = Object.freeze([
  "neutral",
  "warm",
  "curious",
  "happy",
  "concerned",
  "playful",
  "calm",
]);
const SAFE_SUGGESTED_INTENTS = Object.freeze([
  "none",
  "continue_chat",
  "acknowledge",
  "ask_question",
  "watch",
  "listen",
  "rest",
]);
const DEFAULT_SUGGESTION = Object.freeze({
  speech: "I'm here. We can keep this little moment quiet.",
  emotion: "warm",
  suggestedIntent: "acknowledge",
});
const DEFAULT_CHUNKS = Object.freeze([
  "I'm here. ",
  "We can keep this ",
  "little moment quiet.",
]);

function clone(value) {
  return JSON.parse(JSON.stringify(value));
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

function validateMindSuggestion(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Mind suggestion must be an object.");
  }
  const keys = Object.keys(value).sort();
  const expectedKeys = ["emotion", "speech", "suggestedIntent"];
  if (JSON.stringify(keys) !== JSON.stringify(expectedKeys)) {
    throw new Error("Mind suggestion must contain exactly speech, emotion, and suggestedIntent.");
  }
  const speech = requireBoundedText(value.speech, "speech", 280);
  if (!SAFE_EMOTIONS.includes(value.emotion)) {
    throw new Error(`Unknown Mind suggestion emotion "${value.emotion}".`);
  }
  if (!SAFE_SUGGESTED_INTENTS.includes(value.suggestedIntent)) {
    throw new Error(`Unknown Mind suggestion suggestedIntent "${value.suggestedIntent}".`);
  }
  return {
    speech,
    emotion: value.emotion,
    suggestedIntent: value.suggestedIntent,
  };
}

class StubMindConnector {
  constructor({ nowMs, createConversationId, createRequestId, schedule } = {}) {
    if (typeof nowMs !== "function") {
      throw new Error("StubMindConnector requires an injected nowMs function.");
    }
    if (typeof createConversationId !== "function") {
      throw new Error("StubMindConnector requires an injected createConversationId function.");
    }
    if (typeof createRequestId !== "function") {
      throw new Error("StubMindConnector requires an injected createRequestId function.");
    }
    if (typeof schedule !== "function") {
      throw new Error("StubMindConnector requires an injected schedule function.");
    }

    this._nowMs = nowMs;
    this._createConversationId = createConversationId;
    this._createRequestId = createRequestId;
    this._schedule = schedule;
    this._conversations = new Map();
    this._requests = new Map();
  }

  getHealthSnapshot() {
    return clone({
      schemaVersion: SCHEMA_VERSION,
      connectorId: CONNECTOR_ID,
      status: "healthy",
      capabilities: {
        conversationSend: true,
        responseStreaming: true,
        cancellation: true,
        runProgress: true,
        approvalRequests: false,
        providerMetadata: true,
        stateMutation: false,
        fileAccess: false,
        memoryWrite: false,
        toolExecution: false,
      },
      provider: {
        id: "local-stub",
        model: "deterministic-script",
        source: "offline",
      },
    });
  }

  createConversation({ conversationId } = {}) {
    const resolvedId = requireBoundedText(
      conversationId === undefined ? this._createConversationId() : conversationId,
      "conversationId",
      96
    );
    if (this._conversations.has(resolvedId)) {
      throw new Error(`Conversation "${resolvedId}" already exists.`);
    }
    const conversation = {
      conversationId: resolvedId,
      createdAtMs: this._readNow(),
      requestCount: 0,
    };
    this._conversations.set(resolvedId, conversation);
    return clone(conversation);
  }

  send({ conversationId, message, onEvent } = {}) {
    const resolvedConversationId = requireBoundedText(conversationId, "conversationId", 96);
    const conversation = this._conversations.get(resolvedConversationId);
    if (!conversation) {
      throw new Error(`Unknown conversation "${resolvedConversationId}".`);
    }
    const resolvedMessage = requireBoundedText(message, "message", 1000);
    if (typeof onEvent !== "function") {
      throw new Error("send requires an onEvent stream callback.");
    }
    const requestId = requireBoundedText(this._createRequestId(), "requestId", 96);
    if (this._requests.has(requestId)) {
      throw new Error(`Request "${requestId}" already exists.`);
    }

    const request = {
      requestId,
      conversationId: resolvedConversationId,
      message: resolvedMessage,
      status: "streaming",
      createdAtMs: this._readNow(),
      completedAtMs: null,
      emittedEventCount: 0,
    };
    this._requests.set(requestId, request);
    conversation.requestCount += 1;

    const events = [
      {
        type: "progress",
        sequence: 0,
        runProgress: { status: "started", percent: 0 },
      },
      ...DEFAULT_CHUNKS.map((text, index) => ({
        type: "chunk",
        sequence: index + 1,
        text,
      })),
      {
        type: "final",
        sequence: DEFAULT_CHUNKS.length + 1,
        suggestion: validateMindSuggestion(DEFAULT_SUGGESTION),
        authority: "advisory",
        runProgress: { status: "completed", percent: 100 },
        approvalRequest: null,
        provider: this.getHealthSnapshot().provider,
      },
    ];

    const scheduleEvent = (index) => {
      const event = events[index];
      if (!event) return;
      this._schedule(() => {
        const activeRequest = this._requests.get(requestId);
        if (!activeRequest || activeRequest.status !== "streaming") {
          return;
        }
        const emitted = {
          schemaVersion: SCHEMA_VERSION,
          connectorId: CONNECTOR_ID,
          conversationId: resolvedConversationId,
          requestId,
          ts: this._readNow(),
          ...clone(event),
        };
        activeRequest.emittedEventCount += 1;
        if (event.type === "final") {
          activeRequest.status = "completed";
          activeRequest.completedAtMs = emitted.ts;
        }
        onEvent(emitted);
        if (event.type !== "final") {
          scheduleEvent(index + 1);
        }
      });
    };
    scheduleEvent(0);

    return this.getRequestSnapshot(requestId);
  }

  cancel({ requestId, reason = "cancelled" } = {}) {
    const resolvedId = requireBoundedText(requestId, "requestId", 96);
    const resolvedReason = requireBoundedText(reason, "cancel reason", 96);
    const request = this._requests.get(resolvedId);
    if (!request) {
      throw new Error(`Unknown request "${resolvedId}".`);
    }
    if (request.status !== "streaming") {
      return {
        requestId: resolvedId,
        conversationId: request.conversationId,
        cancelled: false,
        status: request.status,
        reason: request.cancelReason || "already_terminal",
      };
    }

    request.status = "cancelled";
    request.cancelledAtMs = this._readNow();
    request.cancelReason = resolvedReason;
    return {
      requestId: resolvedId,
      conversationId: request.conversationId,
      cancelled: true,
      status: request.status,
      reason: resolvedReason,
    };
  }

  getConversationSnapshot(conversationId) {
    const resolvedId = requireBoundedText(conversationId, "conversationId", 96);
    const conversation = this._conversations.get(resolvedId);
    if (!conversation) {
      throw new Error(`Unknown conversation "${resolvedId}".`);
    }
    return clone(conversation);
  }

  getRequestSnapshot(requestId) {
    const resolvedId = requireBoundedText(requestId, "requestId", 96);
    const request = this._requests.get(resolvedId);
    if (!request) {
      throw new Error(`Unknown request "${resolvedId}".`);
    }
    return clone(request);
  }

  _readNow() {
    const value = this._nowMs();
    if (!Number.isFinite(value)) {
      throw new Error("Injected nowMs must return a finite number.");
    }
    return value;
  }
}

module.exports = {
  CONNECTOR_ID,
  DEFAULT_SUGGESTION,
  SAFE_EMOTIONS,
  SAFE_SUGGESTED_INTENTS,
  SCHEMA_VERSION,
  StubMindConnector,
  validateMindSuggestion,
};
