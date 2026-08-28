"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");

const PROFILE_SCHEMA_VERSION = "vp-runtime-profile-v1";
const PROFILE_MARKER_FILENAME = ".virtual-pet-isolated-profile.json";
const ISOLATED_PROFILE_PARENT_NAME = "virtual-pet-isolated-profiles";
const ISOLATED_PROFILE_ID_PATTERN = /^[a-z0-9][a-z0-9-]{11,79}$/i;
const ISOLATION_ERROR_CODE = "PET_ISOLATION_BOUNDARY_REFUSED";
const ISOLATED_CHILD_ENV_ALLOWLIST = Object.freeze([
  "PATH",
  "Path",
  "SystemRoot",
  "SYSTEMROOT",
  "WINDIR",
  "TEMP",
  "TMP",
  "LOCALAPPDATA",
  "APPDATA",
  "USERPROFILE",
  "HOMEDRIVE",
  "HOMEPATH",
  "ComSpec",
  "COMSPEC",
  "PATHEXT",
  "OS",
  "PROCESSOR_ARCHITECTURE",
  "NUMBER_OF_PROCESSORS",
]);
const ISOLATED_LOCKED_PATCH_PREFIXES = Object.freeze([
  "memory",
  "paths",
  "openclaw",
  "integrations.spotify",
  "integrations.freshRss",
  "sensors.media",
]);

class RuntimeProfileError extends Error {
  constructor(reason, details = {}) {
    super(`[runtime-profile] ${reason}`);
    this.name = "RuntimeProfileError";
    this.code = ISOLATION_ERROR_CODE;
    this.reason = reason;
    this.details = details;
  }
}

function normalizeComparable(filePath) {
  const resolved = path.resolve(filePath);
  const trimmed = resolved.replace(/[\\/]+$/, "") || path.parse(resolved).root;
  return process.platform === "win32" ? trimmed.toLowerCase() : trimmed;
}

function isPathInside(rootPath, candidatePath) {
  const root = normalizeComparable(rootPath);
  const candidate = normalizeComparable(candidatePath);
  if (candidate === root) return true;
  const relative = path.relative(root, candidate);
  return Boolean(relative) && !relative.startsWith("..") && !path.isAbsolute(relative);
}

function canonicalizeWithExistingAncestor(candidatePath) {
  let current = path.resolve(candidatePath);
  const suffix = [];
  while (!fs.existsSync(current)) {
    const parent = path.dirname(current);
    if (parent === current) throw new RuntimeProfileError("canonical_ancestor_missing");
    suffix.unshift(path.basename(current));
    current = parent;
  }
  return path.resolve(fs.realpathSync.native(current), ...suffix);
}

function assertProfileTargetBeforeWrite(authority, targetPath, operation = "write") {
  if (!authority || authority.mode !== "isolated") return path.resolve(targetPath);
  if (typeof targetPath !== "string" || !path.isAbsolute(targetPath)) {
    throw new RuntimeProfileError("target_not_absolute", { operation });
  }
  const canonicalTarget = canonicalizeWithExistingAncestor(targetPath);
  if (!isPathInside(authority.root, canonicalTarget)) {
    throw new RuntimeProfileError("target_outside_profile", { operation });
  }
  return canonicalTarget;
}

function rethrowIsolationBoundaryError(authority, error, onFailClosed = null) {
  if (authority?.mode !== "isolated" || error?.code !== ISOLATION_ERROR_CODE) return false;
  if (typeof onFailClosed === "function") onFailClosed(error);
  throw error;
}

function buildProfilePaths(root) {
  return Object.freeze({
    userDataRoot: path.join(root, "user-data"),
    sessionDataRoot: path.join(root, "session-data"),
    crashDumpsRoot: path.join(root, "crash-dumps"),
    settingsOverridePath: path.join(root, "settings", "settings.json"),
    localWorkspaceRoot: path.join(root, "workspace"),
    openClawWorkspaceRoot: path.join(root, "openclaw-workspace"),
    obsidianVaultRoot: path.join(root, "obsidian-vault"),
    logsRoot: path.join(root, "logs"),
    acceptanceArtifactsRoot: path.join(root, "acceptance"),
    modelCacheRoot: path.join(root, "model-cache"),
  });
}

function createNormalRuntimeProfileAuthority() {
  return Object.freeze({
    schemaVersion: PROFILE_SCHEMA_VERSION,
    mode: "normal",
    profileId: null,
    root: null,
    markerPath: null,
    paths: Object.freeze({}),
  });
}

function validateIsolatedRequest(env) {
  const mode = typeof env?.PET_RUNTIME_PROFILE === "string" ? env.PET_RUNTIME_PROFILE.trim() : "";
  const profileId = typeof env?.PET_RUNTIME_PROFILE_ID === "string" ? env.PET_RUNTIME_PROFILE_ID.trim() : "";
  if (mode !== "isolated") throw new RuntimeProfileError("isolated_mode_required");
  if (!ISOLATED_PROFILE_ID_PATTERN.test(profileId)) {
    throw new RuntimeProfileError("invalid_profile_id");
  }
  return profileId;
}

function readAndValidateMarker(root, profileId) {
  const markerPath = path.join(root, PROFILE_MARKER_FILENAME);
  let marker = null;
  try {
    marker = JSON.parse(fs.readFileSync(markerPath, "utf8"));
  } catch {
    throw new RuntimeProfileError("profile_marker_invalid");
  }
  if (
    marker?.schemaVersion !== PROFILE_SCHEMA_VERSION ||
    marker?.profileId !== profileId ||
    normalizeComparable(marker?.canonicalRoot || "") !== normalizeComparable(root)
  ) {
    throw new RuntimeProfileError("profile_marker_mismatch");
  }
  return markerPath;
}

function loadExistingRuntimeProfileAuthority({ env = process.env, tempRoot = os.tmpdir() } = {}) {
  const profileId = validateIsolatedRequest(env);
  const parent = path.join(path.resolve(tempRoot), ISOLATED_PROFILE_PARENT_NAME);
  if (!fs.existsSync(parent)) throw new RuntimeProfileError("profile_parent_missing");
  const canonicalParent = fs.realpathSync.native(parent);
  const root = path.join(canonicalParent, profileId);
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    throw new RuntimeProfileError("profile_root_missing");
  }
  const canonicalRoot = fs.realpathSync.native(root);
  if (
    normalizeComparable(path.dirname(canonicalRoot)) !== normalizeComparable(canonicalParent) ||
    path.basename(canonicalRoot).toLowerCase() !== profileId.toLowerCase()
  ) {
    throw new RuntimeProfileError("profile_root_alias");
  }
  const markerPath = readAndValidateMarker(canonicalRoot, profileId);
  return Object.freeze({
    schemaVersion: PROFILE_SCHEMA_VERSION,
    mode: "isolated",
    profileId,
    root: canonicalRoot,
    markerPath,
    paths: buildProfilePaths(canonicalRoot),
  });
}

function buildIsolatedChildEnvironment(sourceEnv, profileId) {
  if (!ISOLATED_PROFILE_ID_PATTERN.test(profileId || "")) {
    throw new RuntimeProfileError("invalid_profile_id");
  }
  const env = {};
  for (const key of ISOLATED_CHILD_ENV_ALLOWLIST) {
    if (Object.prototype.hasOwnProperty.call(sourceEnv || {}, key)) env[key] = sourceEnv[key];
  }
  env.PET_RUNTIME_PROFILE = "isolated";
  env.PET_RUNTIME_PROFILE_ID = profileId;
  return env;
}

function buildStartupLanePolicy(authority) {
  const isolated = authority?.mode === "isolated";
  return Object.freeze({
    openclaw: !isolated,
    pairing: !isolated,
    spotify: !isolated,
    freshRss: !isolated,
    // GSMTC is a local read-only sensor; isolated write/provider authority stays closed.
    localMedia: true,
    bootstrap: !isolated,
    reflectionScheduler: true,
  });
}

function collectPatchPaths(value, prefix = "", output = []) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    if (prefix) output.push(prefix);
    return output;
  }
  const entries = Object.entries(value);
  if (entries.length === 0 && prefix) output.push(prefix);
  for (const [key, child] of entries) {
    collectPatchPaths(child, prefix ? `${prefix}.${key}` : key, output);
  }
  return output;
}

function assertRuntimeSettingsPatchAllowed(authority, patch) {
  if (authority?.mode !== "isolated") return true;
  const blockedPath = collectPatchPaths(patch).find((candidate) =>
    ISOLATED_LOCKED_PATCH_PREFIXES.some(
      (prefix) => candidate === prefix || candidate.startsWith(`${prefix}.`)
    )
  );
  if (blockedPath) {
    throw new RuntimeProfileError("locked_settings_patch", { path: blockedPath });
  }
  return true;
}

function resolveAcceptanceArtifactDirectory({
  authority = createNormalRuntimeProfileAuthority(),
  args = [],
  projectRoot = process.cwd(),
  tempRoot = os.tmpdir(),
  runId = `run-${Date.now().toString(36)}`,
} = {}) {
  const canonicalDirectory = path.join(path.resolve(projectRoot), "docs", "plan", "artifacts");
  let writeCanonical = false;
  let explicitDirectory = null;
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--write-canonical") {
      if (writeCanonical) throw new RuntimeProfileError("duplicate_acceptance_artifact_flag");
      writeCanonical = true;
      continue;
    }
    if (arg === "--artifact-dir") {
      if (explicitDirectory !== null) {
        throw new RuntimeProfileError("duplicate_acceptance_artifact_flag");
      }
      explicitDirectory = args[index + 1];
      index += 1;
      if (!explicitDirectory || explicitDirectory.startsWith("--")) {
        throw new RuntimeProfileError("acceptance_artifact_path_missing");
      }
      continue;
    }
    throw new RuntimeProfileError("unknown_acceptance_artifact_flag", { arg });
  }

  if (writeCanonical && explicitDirectory) {
    throw new RuntimeProfileError("ambiguous_acceptance_artifact_flags");
  }
  if (writeCanonical) {
    if (authority?.mode === "isolated") {
      throw new RuntimeProfileError("canonical_artifacts_forbidden_in_isolated_mode");
    }
    return Object.freeze({
      canonical: true,
      source: "canonical_flag",
      directory: canonicalDirectory,
    });
  }
  if (explicitDirectory) {
    if (!path.isAbsolute(explicitDirectory)) {
      throw new RuntimeProfileError("acceptance_artifact_path_not_absolute");
    }
    const directory = path.resolve(explicitDirectory);
    if (
      normalizeComparable(canonicalizeWithExistingAncestor(directory)) ===
      normalizeComparable(canonicalizeWithExistingAncestor(canonicalDirectory))
    ) {
      throw new RuntimeProfileError("acceptance_canonical_requires_flag");
    }
    assertProfileTargetBeforeWrite(authority, directory, "acceptance_artifacts");
    return Object.freeze({ canonical: false, source: "explicit", directory });
  }
  if (authority?.mode === "isolated") {
    const directory = authority.paths.acceptanceArtifactsRoot;
    assertProfileTargetBeforeWrite(authority, directory, "acceptance_artifacts");
    return Object.freeze({ canonical: false, source: "profile", directory });
  }
  return Object.freeze({
    canonical: false,
    source: "temp",
    directory: path.join(path.resolve(tempRoot), "virtual-pet-acceptance", runId),
  });
}

function prepareRuntimeProfileAuthority({
  env = process.env,
  tempRoot = os.tmpdir(),
  projectRoot = process.cwd(),
} = {}) {
  const profileId = validateIsolatedRequest(env);
  const parent = path.join(path.resolve(tempRoot), ISOLATED_PROFILE_PARENT_NAME);
  fs.mkdirSync(parent, { recursive: true });
  const canonicalParent = fs.realpathSync.native(parent);
  const root = path.join(canonicalParent, profileId);
  if (isPathInside(projectRoot, root) || isPathInside(root, projectRoot)) {
    throw new RuntimeProfileError("profile_project_overlap");
  }
  if (fs.existsSync(root)) throw new RuntimeProfileError("profile_root_exists");

  fs.mkdirSync(root);
  const canonicalRoot = fs.realpathSync.native(root);
  if (
    normalizeComparable(path.dirname(canonicalRoot)) !== normalizeComparable(canonicalParent) ||
    path.basename(canonicalRoot).toLowerCase() !== profileId.toLowerCase()
  ) {
    throw new RuntimeProfileError("post_create_canonical_mismatch");
  }

  const markerPath = path.join(canonicalRoot, PROFILE_MARKER_FILENAME);
  fs.writeFileSync(
    markerPath,
    `${JSON.stringify({
      schemaVersion: PROFILE_SCHEMA_VERSION,
      profileId,
      canonicalRoot,
    }, null, 2)}\n`,
    { encoding: "utf8", flag: "wx" }
  );

  const paths = buildProfilePaths(canonicalRoot);
  for (const target of Object.values(paths)) {
    const directory = path.extname(target) ? path.dirname(target) : target;
    assertProfileTargetBeforeWrite({ mode: "isolated", root: canonicalRoot }, directory, "mkdir");
    fs.mkdirSync(directory, { recursive: true });
  }

  return Object.freeze({
    schemaVersion: PROFILE_SCHEMA_VERSION,
    mode: "isolated",
    profileId,
    root: canonicalRoot,
    markerPath,
    paths,
  });
}

module.exports = {
  ISOLATED_CHILD_ENV_ALLOWLIST,
  ISOLATED_LOCKED_PATCH_PREFIXES,
  ISOLATED_PROFILE_PARENT_NAME,
  ISOLATION_ERROR_CODE,
  PROFILE_MARKER_FILENAME,
  PROFILE_SCHEMA_VERSION,
  RuntimeProfileError,
  assertProfileTargetBeforeWrite,
  assertRuntimeSettingsPatchAllowed,
  buildIsolatedChildEnvironment,
  buildStartupLanePolicy,
  createNormalRuntimeProfileAuthority,
  isPathInside,
  loadExistingRuntimeProfileAuthority,
  prepareRuntimeProfileAuthority,
  rethrowIsolationBoundaryError,
  resolveAcceptanceArtifactDirectory,
};
