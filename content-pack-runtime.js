"use strict";

const SCHEMA_VERSION = "1.0";
const SECTION_KEYS = Object.freeze([
  "outfits",
  "props",
  "animationBindings",
  "items",
  "routineTemplates",
  "dialogueFragments",
  "personaFragments",
  "voiceProfiles",
]);
const MAX_SECTION_ITEMS = 64;
const FORBIDDEN_EXECUTABLE_FIELDS = new Set([
  "code",
  "command",
  "commands",
  "entrypoint",
  "executable",
  "module",
  "modules",
  "script",
  "scripts",
  "url",
  "uri",
]);
const MANIFEST_KEYS = Object.freeze([
  "schemaVersion",
  "id",
  "name",
  "version",
  "compatibility",
  ...SECTION_KEYS,
]);

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function requirePlainObject(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${label} must be an object.`);
  }
  return value;
}

function requireText(value, label, maxLength = 160) {
  const normalized = typeof value === "string" ? value.trim() : "";
  if (!normalized) {
    throw new Error(`${label} must be a non-empty string.`);
  }
  if (normalized.length > maxLength) {
    throw new Error(`${label} must be ${maxLength} characters or fewer.`);
  }
  return normalized;
}

function requireId(value, label) {
  const normalized = requireText(value, label, 96);
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(normalized)) {
    throw new Error(`${label} must contain only letters, numbers, dots, underscores, and hyphens.`);
  }
  return normalized;
}

function requireFiniteNumber(value, label) {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be a finite number.`);
  }
  return value;
}

function assertAllowedKeys(value, allowedKeys, label) {
  const allowed = new Set(allowedKeys);
  for (const key of Object.keys(value)) {
    if (FORBIDDEN_EXECUTABLE_FIELDS.has(key.toLowerCase())) {
      throw new Error(`${label} contains forbidden executable field "${key}".`);
    }
    if (!allowed.has(key)) {
      throw new Error(`${label} contains unknown field "${key}" while unknownFields=reject.`);
    }
  }
}

function parseSemanticVersion(value, label) {
  const normalized = requireText(value, label, 64);
  const match = normalized.match(/^(\d+)\.(\d+)\.(\d+)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/);
  if (!match) {
    throw new Error(`${label} must be a semantic version such as 1.2.3.`);
  }
  return {
    value: normalized,
    parts: match.slice(1, 4).map((part) => Number(part)),
  };
}

function compareSemanticVersions(left, right) {
  for (let index = 0; index < 3; index += 1) {
    if (left[index] !== right[index]) {
      return left[index] - right[index];
    }
  }
  return 0;
}

function requireContainedRelativePath(value, label) {
  const normalized = requireText(value, label, 240);
  const segments = normalized.split("/");
  if (
    normalized.includes("\\") ||
    normalized.startsWith("/") ||
    /^[A-Za-z]:/.test(normalized) ||
    /^[A-Za-z][A-Za-z0-9+.-]*:/.test(normalized) ||
    segments.some((segment) => !segment || segment === "." || segment === "..")
  ) {
    throw new Error(`${label} must be a contained relative path using forward slashes.`);
  }
  return normalized;
}

function requireArray(value, label) {
  if (!Array.isArray(value)) {
    throw new Error(`${label} must be an array.`);
  }
  if (value.length > MAX_SECTION_ITEMS) {
    throw new Error(`${label} must contain ${MAX_SECTION_ITEMS} records or fewer.`);
  }
  return value;
}

function normalizeIdList(value, label) {
  const normalized = requireArray(value, label).map((entry, index) =>
    requireId(entry, `${label}[${index}]`)
  );
  if (new Set(normalized).size !== normalized.length) {
    throw new Error(`${label} must not contain duplicate ids.`);
  }
  return normalized;
}

function normalizeSection(source, sectionKey, normalizeEntry, identityKey = "id") {
  const ids = new Set();
  return requireArray(source[sectionKey], sectionKey).map((entry, index) => {
    const normalized = normalizeEntry(
      requirePlainObject(entry, `${sectionKey}[${index}]`),
      `${sectionKey}[${index}]`
    );
    const identity = normalized[identityKey];
    if (ids.has(identity)) {
      throw new Error(`Duplicate ${sectionKey} id "${identity}".`);
    }
    ids.add(identity);
    return normalized;
  });
}

function normalizeOutfit(entry, label) {
  assertAllowedKeys(entry, ["id", "name", "assetPath"], label);
  return {
    id: requireId(entry.id, `${label}.id`),
    name: requireText(entry.name, `${label}.name`),
    assetPath: requireContainedRelativePath(entry.assetPath, `${label}.assetPath`),
  };
}

function normalizeProp(entry, label) {
  assertAllowedKeys(entry, ["id", "name", "assetPath", "anchors"], label);
  const anchorIds = new Set();
  const anchors = requireArray(entry.anchors, `${label}.anchors`).map((anchor, index) => {
    const anchorLabel = `${label}.anchors[${index}]`;
    const sourceAnchor = requirePlainObject(anchor, anchorLabel);
    assertAllowedKeys(sourceAnchor, ["id", "x", "y", "z"], anchorLabel);
    const id = requireId(sourceAnchor.id, `${anchorLabel}.id`);
    if (anchorIds.has(id)) {
      throw new Error(`Duplicate ${label}.anchors id "${id}".`);
    }
    anchorIds.add(id);
    return {
      id,
      x: requireFiniteNumber(sourceAnchor.x, `${anchorLabel}.x`),
      y: requireFiniteNumber(sourceAnchor.y, `${anchorLabel}.y`),
      z: requireFiniteNumber(sourceAnchor.z, `${anchorLabel}.z`),
    };
  });
  return {
    id: requireId(entry.id, `${label}.id`),
    name: requireText(entry.name, `${label}.name`),
    assetPath: requireContainedRelativePath(entry.assetPath, `${label}.assetPath`),
    anchors,
  };
}

function normalizeAnimationBinding(entry, label) {
  assertAllowedKeys(entry, ["stateId", "clipId", "assetPath"], label);
  return {
    stateId: requireId(entry.stateId, `${label}.stateId`),
    clipId: requireId(entry.clipId, `${label}.clipId`),
    assetPath: requireContainedRelativePath(entry.assetPath, `${label}.assetPath`),
  };
}

function normalizeItem(entry, label) {
  assertAllowedKeys(entry, ["id", "name", "kind", "consumable", "assetPath"], label);
  const kind = requireText(entry.kind, `${label}.kind`, 32);
  if (!["food", "item"].includes(kind)) {
    throw new Error(`${label}.kind must be food or item.`);
  }
  if (typeof entry.consumable !== "boolean") {
    throw new Error(`${label}.consumable must be a boolean.`);
  }
  return {
    id: requireId(entry.id, `${label}.id`),
    name: requireText(entry.name, `${label}.name`),
    kind,
    consumable: entry.consumable,
    assetPath: requireContainedRelativePath(entry.assetPath, `${label}.assetPath`),
  };
}

function normalizeRoutineTemplate(entry, label) {
  assertAllowedKeys(entry, [
    "id",
    "name",
    "activityId",
    "interruptionPolicy",
    "requiredPropIds",
    "animationStateIds",
    "dialogueFragmentIds",
  ], label);
  const interruptionPolicy = requireText(
    entry.interruptionPolicy,
    `${label}.interruptionPolicy`,
    32
  );
  if (!["resume", "adapt", "skip"].includes(interruptionPolicy)) {
    throw new Error(`${label}.interruptionPolicy must be resume, adapt, or skip.`);
  }
  return {
    id: requireId(entry.id, `${label}.id`),
    name: requireText(entry.name, `${label}.name`),
    activityId: requireId(entry.activityId, `${label}.activityId`),
    interruptionPolicy,
    requiredPropIds: normalizeIdList(entry.requiredPropIds, `${label}.requiredPropIds`),
    animationStateIds: normalizeIdList(entry.animationStateIds, `${label}.animationStateIds`),
    dialogueFragmentIds: normalizeIdList(
      entry.dialogueFragmentIds,
      `${label}.dialogueFragmentIds`
    ),
  };
}

function normalizeTextFragment(entry, label) {
  assertAllowedKeys(entry, ["id", "text"], label);
  return {
    id: requireId(entry.id, `${label}.id`),
    text: requireText(entry.text, `${label}.text`, 500),
  };
}

function normalizeVoiceProfile(entry, label) {
  assertAllowedKeys(entry, ["id", "locale", "ttsVoice", "style"], label);
  const locale = requireText(entry.locale, `${label}.locale`, 32);
  if (!/^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(locale)) {
    throw new Error(`${label}.locale must be a bounded language tag.`);
  }
  return {
    id: requireId(entry.id, `${label}.id`),
    locale,
    ttsVoice: requireId(entry.ttsVoice, `${label}.ttsVoice`),
    style: requireText(entry.style, `${label}.style`, 160),
  };
}

function assertReferencesExist(values, available, label, kind) {
  for (const value of values) {
    if (!available.has(value)) {
      throw new Error(`${label} references unknown ${kind} "${value}".`);
    }
  }
}

function normalizeManifest(manifest, { appVersion, contentPackApiVersion }) {
  const source = requirePlainObject(manifest, "Content pack manifest");
  assertAllowedKeys(source, MANIFEST_KEYS, "Content pack manifest");
  const schemaVersion = requireText(source.schemaVersion, "schemaVersion");
  if (schemaVersion !== SCHEMA_VERSION) {
    throw new Error(`Unsupported content pack schemaVersion "${schemaVersion}".`);
  }
  const compatibility = requirePlainObject(source.compatibility, "compatibility");
  assertAllowedKeys(
    compatibility,
    ["contentPackApi", "minimumAppVersion", "unknownFields"],
    "compatibility"
  );
  const contentPackApi = requireText(compatibility.contentPackApi, "compatibility.contentPackApi");
  if (contentPackApi !== contentPackApiVersion) {
    throw new Error(
      `Content pack API "${contentPackApi}" is incompatible with runtime API "${contentPackApiVersion}".`
    );
  }
  if (compatibility.unknownFields !== "reject") {
    throw new Error("compatibility.unknownFields must be reject for Content Pack v1.");
  }
  const minimumAppVersion = parseSemanticVersion(
    compatibility.minimumAppVersion,
    "compatibility.minimumAppVersion"
  );
  if (compareSemanticVersions(appVersion.parts, minimumAppVersion.parts) < 0) {
    throw new Error(
      `Content pack requires app version ${minimumAppVersion.value} or newer; runtime is ${appVersion.value}.`
    );
  }

  const normalized = {
    schemaVersion,
    id: requireId(source.id, "id"),
    name: requireText(source.name, "name"),
    version: parseSemanticVersion(source.version, "version").value,
    compatibility: {
      contentPackApi,
      minimumAppVersion: minimumAppVersion.value,
      unknownFields: "reject",
    },
    outfits: normalizeSection(source, "outfits", normalizeOutfit),
    props: normalizeSection(source, "props", normalizeProp),
    animationBindings: normalizeSection(
      source,
      "animationBindings",
      normalizeAnimationBinding,
      "stateId"
    ),
    items: normalizeSection(source, "items", normalizeItem),
    routineTemplates: normalizeSection(source, "routineTemplates", normalizeRoutineTemplate),
    dialogueFragments: normalizeSection(source, "dialogueFragments", normalizeTextFragment),
    personaFragments: normalizeSection(source, "personaFragments", normalizeTextFragment),
    voiceProfiles: normalizeSection(source, "voiceProfiles", normalizeVoiceProfile),
  };

  const propIds = new Set(normalized.props.map((entry) => entry.id));
  const animationStateIds = new Set(
    normalized.animationBindings.map((entry) => entry.stateId)
  );
  const dialogueFragmentIds = new Set(
    normalized.dialogueFragments.map((entry) => entry.id)
  );
  for (const routine of normalized.routineTemplates) {
    assertReferencesExist(
      routine.requiredPropIds,
      propIds,
      `routineTemplates.${routine.id}.requiredPropIds`,
      "prop"
    );
    assertReferencesExist(
      routine.animationStateIds,
      animationStateIds,
      `routineTemplates.${routine.id}.animationStateIds`,
      "animation state"
    );
    assertReferencesExist(
      routine.dialogueFragmentIds,
      dialogueFragmentIds,
      `routineTemplates.${routine.id}.dialogueFragmentIds`,
      "dialogue fragment"
    );
  }
  return normalized;
}

class ContentPackRuntime {
  constructor({ appVersion, contentPackApiVersion } = {}) {
    const parsedAppVersion = parseSemanticVersion(appVersion, "appVersion");
    this._appVersion = parsedAppVersion.value;
    this._parsedAppVersion = parsedAppVersion;
    this._contentPackApiVersion = requireText(
      contentPackApiVersion,
      "contentPackApiVersion"
    );
    this._packs = new Map();
  }

  validate(manifest) {
    return clone(normalizeManifest(manifest, {
      appVersion: this._parsedAppVersion,
      contentPackApiVersion: this._contentPackApiVersion,
    }));
  }

  load(manifest) {
    const normalized = normalizeManifest(manifest, {
      appVersion: this._parsedAppVersion,
      contentPackApiVersion: this._contentPackApiVersion,
    });
    const existing = this._packs.get(normalized.id);
    if (existing) {
      if (JSON.stringify(existing) !== JSON.stringify(normalized)) {
        throw new Error(`Content pack id "${normalized.id}" is already loaded with different data.`);
      }
      return { packId: normalized.id, loaded: false, count: this._packs.size };
    }
    this._packs.set(normalized.id, normalized);
    return { packId: normalized.id, loaded: true, count: this._packs.size };
  }

  unload(packId) {
    const normalizedId = requireText(packId, "packId");
    const unloaded = this._packs.delete(normalizedId);
    return { packId: normalizedId, unloaded, count: this._packs.size };
  }

  getSnapshot() {
    return clone({
      schemaVersion: SCHEMA_VERSION,
      appVersion: this._appVersion,
      contentPackApiVersion: this._contentPackApiVersion,
      count: this._packs.size,
      packs: [...this._packs.values()].sort((left, right) => left.id.localeCompare(right.id)),
    });
  }
}

module.exports = {
  ContentPackRuntime,
  MAX_SECTION_ITEMS,
  SCHEMA_VERSION,
  SECTION_KEYS,
};
