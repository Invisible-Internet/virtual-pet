"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const { createMemoryPipeline } = require("../memory-pipeline");
const { loadRuntimeSettings } = require("../settings-runtime");
const {
  isPathInside,
  prepareRuntimeProfileAuthority,
} = require("../runtime-profile-policy");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function assertContains(text, expected, message) {
  assert(text.includes(expected), `${message} (missing ${expected})`);
}

async function testIsolatedSettingsAndMemoryWriteStayContained() {
  const fixtureRoot = fs.mkdtempSync(path.join(os.tmpdir(), "virtual-pet-isolated-boundary-"));
  const projectRoot = path.join(fixtureRoot, "project");
  const configRoot = path.join(projectRoot, "config");
  const profileTemp = path.join(fixtureRoot, "profile-temp");
  const decoyLive = path.join(fixtureRoot, "decoy-live");
  fs.mkdirSync(configRoot, { recursive: true });
  fs.mkdirSync(decoyLive, { recursive: true });
  fs.writeFileSync(path.join(decoyLive, "sentinel.txt"), "unchanged\n", "utf8");
  fs.writeFileSync(
    path.join(configRoot, "settings.json"),
    `${JSON.stringify({
      memory: { enabled: true, adapterMode: "obsidian" },
      openclaw: { enabled: true },
      paths: {
        localWorkspaceRoot: decoyLive,
        openClawWorkspaceRoot: decoyLive,
        obsidianVaultRoot: decoyLive,
      },
    }, null, 2)}\n`,
    "utf8"
  );
  const profileId = "boundary-0123456789abcdef";
  const authority = prepareRuntimeProfileAuthority({
    env: { PET_RUNTIME_PROFILE: "isolated", PET_RUNTIME_PROFILE_ID: profileId },
    tempRoot: profileTemp,
    projectRoot,
  });
  const loaded = loadRuntimeSettings({
    projectRoot,
    env: {},
    runtimeProfileAuthority: authority,
  });
  const pipeline = createMemoryPipeline({
    workspaceRoot: loaded.settings.paths.localWorkspaceRoot,
    paths: loaded.settings.paths,
    openclawEnabled: loaded.settings.openclaw.enabled,
    adapterMode: loaded.settings.memory.adapterMode,
    writeLegacyJsonl: loaded.settings.memory.writeLegacyJsonl,
    writeBoundaryRoot: authority.root,
  });
  await pipeline.start();
  const result = await pipeline.recordObservation({
    observationType: "isolation_probe",
    source: "check-isolated-write-boundary",
    evidenceTag: "contained",
    correlationId: "m0a-contained",
    payload: { ok: true },
  });
  assert(result.ok, "isolated observation should succeed");
  assert(isPathInside(authority.root, result.targetPath), "observation target should stay inside profile");
  assert(fs.readFileSync(path.join(decoyLive, "sentinel.txt"), "utf8") === "unchanged\n", "decoy sentinel changed");
  assert(fs.readdirSync(decoyLive).length === 1, "decoy live root received unexpected files");
  fs.rmSync(fixtureRoot, { recursive: true, force: true });
}

function testMainWiresProfileBeforeRuntime() {
  const projectRoot = path.resolve(__dirname, "..");
  const mainSource = fs.readFileSync(path.join(projectRoot, "main.js"), "utf8");
  assertContains(mainSource, "prepareRuntimeProfileAuthority", "main should prepare isolated authority");
  assertContains(mainSource, 'app.setPath("userData"', "main should bind userData");
  assertContains(mainSource, 'app.setPath("sessionData"', "main should bind sessionData");
  assertContains(mainSource, 'app.setPath("crashDumps"', "main should bind crash dumps");
  assertContains(mainSource, "app.setAppLogsPath", "main should bind app logs");
  assertContains(mainSource, "runtimeProfileAuthority,", "main should pass profile authority to settings/writers");
  assertContains(mainSource, "writeBoundaryRoot: runtimeProfileAuthority?.root", "memory should receive boundary root");
  assertContains(
    mainSource,
    "function failClosedRuntimeIsolationBoundary",
    "main should centralize tagged boundary fail-closed behavior"
  );
  const failClosedUsageCount = (mainSource.match(/failClosedRuntimeIsolationBoundary\(/g) || []).length;
  assert(
    failClosedUsageCount >= 6,
    `main should route memory, diagnostics, and readiness catches through fail-closed authority (got ${failClosedUsageCount})`
  );
  assert(
    !mainSource.includes('return path.join(__dirname, "pet-debug.log")'),
    "main must not write diagnostics under the repository"
  );
  const whenReadyIndex = mainSource.indexOf("app.whenReady()");
  const prepareIndex = mainSource.indexOf("prepareRuntimeProfileAuthority");
  assert(prepareIndex >= 0 && whenReadyIndex > prepareIndex, "profile preparation should precede whenReady registration");
}

async function run() {
  await testIsolatedSettingsAndMemoryWriteStayContained();
  testMainWiresProfileBeforeRuntime();
  console.log("[isolated-write-boundary] checks passed");
}

if (require.main === module) {
  run().catch((error) => {
    console.error(error.message || String(error));
    process.exit(1);
  });
}

module.exports = { run };
