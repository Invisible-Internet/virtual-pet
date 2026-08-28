"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const {
  ISOLATION_ERROR_CODE,
  PROFILE_MARKER_FILENAME,
  RuntimeProfileError,
  assertRuntimeSettingsPatchAllowed,
  assertProfileTargetBeforeWrite,
  buildIsolatedChildEnvironment,
  buildStartupLanePolicy,
  createNormalRuntimeProfileAuthority,
  loadExistingRuntimeProfileAuthority,
  prepareRuntimeProfileAuthority,
  rethrowIsolationBoundaryError,
  resolveAcceptanceArtifactDirectory,
} = require("../runtime-profile-policy");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function assertThrowsReason(fn, reason, message) {
  let caught = null;
  try {
    fn();
  } catch (error) {
    caught = error;
  }
  assert(caught && caught.code === ISOLATION_ERROR_CODE, `${message}: expected isolation error`);
  assert(caught.reason === reason, `${message}: expected ${reason}, got ${caught.reason}`);
}

function testPrepareCreatesOwnedProfile() {
  const fixtureRoot = fs.mkdtempSync(path.join(os.tmpdir(), "virtual-pet-profile-policy-"));
  const dedicatedTemp = path.join(fixtureRoot, "temp");
  fs.mkdirSync(dedicatedTemp);
  const profileId = "test-0123456789abcdef";
  try {
    const authority = prepareRuntimeProfileAuthority({
      env: {
        PET_RUNTIME_PROFILE: "isolated",
        PET_RUNTIME_PROFILE_ID: profileId,
      },
      tempRoot: dedicatedTemp,
      projectRoot: path.join(fixtureRoot, "project"),
    });
    assert(authority.mode === "isolated", "isolated mode should resolve");
    assert(authority.profileId === profileId, "profile ID should be retained");
    assert(fs.existsSync(path.join(authority.root, PROFILE_MARKER_FILENAME)), "ownership marker should exist");
    assertProfileTargetBeforeWrite(authority, path.join(authority.paths.logsRoot, "pet-debug.log"), "log");
    const loaded = loadExistingRuntimeProfileAuthority({
      env: {
        PET_RUNTIME_PROFILE: "isolated",
        PET_RUNTIME_PROFILE_ID: profileId,
      },
      tempRoot: dedicatedTemp,
    });
    assert(loaded.root === authority.root, "existing authority should bind the marked root");
    assertThrowsReason(
      () =>
        prepareRuntimeProfileAuthority({
          env: {
            PET_RUNTIME_PROFILE: "isolated",
            PET_RUNTIME_PROFILE_ID: profileId,
          },
          tempRoot: dedicatedTemp,
          projectRoot: path.join(fixtureRoot, "project"),
        }),
      "profile_root_exists",
      "profile reuse"
    );
    assertThrowsReason(
      () => assertProfileTargetBeforeWrite(authority, path.join(fixtureRoot, "outside.txt"), "write"),
      "target_outside_profile",
      "outside target"
    );
  } finally {
    fs.rmSync(fixtureRoot, { recursive: true, force: true });
  }
}

function testAuthorityInputAndNormalMode() {
  assertThrowsReason(
    () => prepareRuntimeProfileAuthority({ env: {} }),
    "isolated_mode_required",
    "missing isolated mode"
  );
  assertThrowsReason(
    () =>
      prepareRuntimeProfileAuthority({
        env: { PET_RUNTIME_PROFILE: "isolated", PET_RUNTIME_PROFILE_ID: "bad/id" },
      }),
    "invalid_profile_id",
    "invalid profile ID"
  );
  const normal = createNormalRuntimeProfileAuthority();
  assert(normal.mode === "normal", "normal authority should be explicit");
  assertProfileTargetBeforeWrite(normal, path.resolve("normal-target.txt"), "write");
}

function testChildEnvironmentAndLanePolicy() {
  const childEnv = buildIsolatedChildEnvironment(
    {
      PATH: "C:\\Windows\\System32",
      SystemRoot: "C:\\Windows",
      TEMP: "C:\\Temp",
      APPDATA: "C:\\Users\\test\\AppData\\Roaming",
      PET_OPENCLAW_AUTH_TOKEN: "canary",
      PET_OPENCLAW_PET_COMMAND_SECRET: "canary",
      OPENAI_API_KEY: "canary",
      NODE_OPTIONS: "--require bad.js",
      PET_SPOTIFY_ENABLED: "1",
    },
    "run-0123456789abcdef"
  );
  assert(childEnv.PET_RUNTIME_PROFILE === "isolated", "child mode should be isolated");
  assert(childEnv.PET_RUNTIME_PROFILE_ID === "run-0123456789abcdef", "child ID should be set");
  assert(childEnv.PATH === "C:\\Windows\\System32", "operational PATH should survive");
  for (const key of [
    "PET_OPENCLAW_AUTH_TOKEN",
    "PET_OPENCLAW_PET_COMMAND_SECRET",
    "OPENAI_API_KEY",
    "NODE_OPTIONS",
    "PET_SPOTIFY_ENABLED",
  ]) {
    assert(!Object.prototype.hasOwnProperty.call(childEnv, key), `${key} must not reach the child`);
  }

  const policy = buildStartupLanePolicy({ mode: "isolated" });
  assert(policy.reflectionScheduler === true, "local suppressed reflection should remain testable");
  assert(policy.localMedia === true, "read-only local media must remain enabled in isolated mode");
  for (const key of ["openclaw", "pairing", "spotify", "freshRss", "bootstrap"]) {
    assert(policy[key] === false, `${key} must be disabled in isolated mode`);
  }
}

function testLockedSettingsPatch() {
  assertRuntimeSettingsPatchAllowed(
    { mode: "isolated" },
    { ui: { characterScalePercent: 110 }, dialog: { alwaysShowBubble: false } }
  );
  assertThrowsReason(
    () => assertRuntimeSettingsPatchAllowed({ mode: "isolated" }, { paths: { localWorkspaceRoot: "C:\\live" } }),
    "locked_settings_patch",
    "isolated path patch"
  );
  assertThrowsReason(
    () => assertRuntimeSettingsPatchAllowed({ mode: "isolated" }, { openclaw: { enabled: true } }),
    "locked_settings_patch",
    "isolated OpenClaw patch"
  );
}

function testTaggedBoundaryErrorPropagation() {
  const tagged = new RuntimeProfileError("target_outside_profile");
  let failClosedCalls = 0;
  let caught = null;
  try {
    rethrowIsolationBoundaryError({ mode: "isolated" }, tagged, () => {
      failClosedCalls += 1;
    });
  } catch (error) {
    caught = error;
  }
  assert(caught === tagged, "tagged isolation refusal should be rethrown unchanged");
  assert(failClosedCalls === 1, "tagged isolation refusal should invoke fail-closed once");

  const ordinary = new Error("ordinary diagnostics failure");
  const ordinaryResult = rethrowIsolationBoundaryError({ mode: "isolated" }, ordinary, () => {
    failClosedCalls += 1;
  });
  assert(ordinaryResult === false, "ordinary errors should remain recoverable");
  assert(failClosedCalls === 1, "ordinary errors should not invoke fail-closed");
}

function testAcceptanceArtifactTruthTable() {
  const fixtureRoot = fs.mkdtempSync(path.join(os.tmpdir(), "virtual-pet-acceptance-policy-"));
  const projectRoot = path.join(fixtureRoot, "project");
  const tempRoot = path.join(fixtureRoot, "temp");
  fs.mkdirSync(projectRoot, { recursive: true });
  fs.mkdirSync(tempRoot, { recursive: true });
  const canonicalArtifactsRoot = path.join(projectRoot, "docs", "plan", "artifacts");
  fs.mkdirSync(canonicalArtifactsRoot, { recursive: true });
  try {
    const ordinary = resolveAcceptanceArtifactDirectory({
      authority: createNormalRuntimeProfileAuthority(),
      args: [],
      projectRoot,
      tempRoot,
      runId: "ordinary-run",
    });
    assert(ordinary.canonical === false, "ordinary acceptance should be ephemeral");
    assert(ordinary.directory.startsWith(tempRoot), "ordinary acceptance should use temp output");

    const canonical = resolveAcceptanceArtifactDirectory({
      authority: createNormalRuntimeProfileAuthority(),
      args: ["--write-canonical"],
      projectRoot,
      tempRoot,
    });
    assert(canonical.canonical === true, "canonical flag should be explicit");
    assert(canonical.directory === path.join(projectRoot, "docs", "plan", "artifacts"), "canonical path mismatch");
    assertThrowsReason(
      () =>
        resolveAcceptanceArtifactDirectory({
          authority: createNormalRuntimeProfileAuthority(),
          args: ["--artifact-dir", path.join(projectRoot, "docs", "plan", "artifacts")],
          projectRoot,
          tempRoot,
        }),
      "acceptance_canonical_requires_flag",
      "canonical directory through explicit artifact lane"
    );
    const aliasRoot = path.join(fixtureRoot, "canonical-artifacts-alias");
    let aliasCreated = false;
    try {
      fs.symlinkSync(canonicalArtifactsRoot, aliasRoot, process.platform === "win32" ? "junction" : "dir");
      aliasCreated = true;
    } catch (error) {
      if (!["EPERM", "EACCES", "ENOSYS"].includes(error?.code)) throw error;
    }
    if (aliasCreated) {
      assertThrowsReason(
        () =>
          resolveAcceptanceArtifactDirectory({
            authority: createNormalRuntimeProfileAuthority(),
            args: ["--artifact-dir", aliasRoot],
            projectRoot,
            tempRoot,
          }),
        "acceptance_canonical_requires_flag",
        "canonical directory alias through explicit artifact lane"
      );
    }

    const authority = prepareRuntimeProfileAuthority({
      env: {
        PET_RUNTIME_PROFILE: "isolated",
        PET_RUNTIME_PROFILE_ID: "acceptance-0123456789abcdef",
      },
      tempRoot,
      projectRoot,
    });
    const isolated = resolveAcceptanceArtifactDirectory({ authority, args: [], projectRoot, tempRoot });
    assert(isolated.directory === authority.paths.acceptanceArtifactsRoot, "isolated acceptance root mismatch");
    assertThrowsReason(
      () => resolveAcceptanceArtifactDirectory({ authority, args: ["--write-canonical"], projectRoot, tempRoot }),
      "canonical_artifacts_forbidden_in_isolated_mode",
      "isolated canonical output"
    );
    assertThrowsReason(
      () =>
        resolveAcceptanceArtifactDirectory({
          authority: createNormalRuntimeProfileAuthority(),
          args: ["--write-canonical", "--artifact-dir", path.join(tempRoot, "other")],
          projectRoot,
          tempRoot,
        }),
      "ambiguous_acceptance_artifact_flags",
      "ambiguous acceptance flags"
    );
    assertThrowsReason(
      () =>
        resolveAcceptanceArtifactDirectory({
          authority: createNormalRuntimeProfileAuthority(),
          args: ["--artifact-dir", "relative-output"],
          projectRoot,
          tempRoot,
        }),
      "acceptance_artifact_path_not_absolute",
      "relative acceptance path"
    );
  } finally {
    fs.rmSync(fixtureRoot, { recursive: true, force: true });
  }
}

function run() {
  testPrepareCreatesOwnedProfile();
  testAuthorityInputAndNormalMode();
  testChildEnvironmentAndLanePolicy();
  testLockedSettingsPatch();
  testTaggedBoundaryErrorPropagation();
  testAcceptanceArtifactTruthTable();
  console.log("[runtime-profile-policy] checks passed");
}

if (require.main === module) {
  try {
    run();
  } catch (error) {
    console.error(error.message || String(error));
    process.exit(1);
  }
}

module.exports = { run };
