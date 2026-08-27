"use strict";

const childProcess = require("child_process");
const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");
const electronBinaryDefault = require("electron");
const {
  ISOLATED_PROFILE_PARENT_NAME,
  buildIsolatedChildEnvironment,
} = require("../runtime-profile-policy");

function createIsolatedProfileId() {
  return `run-${Date.now().toString(36)}-${crypto.randomBytes(12).toString("hex")}`;
}

function getExpectedProfileRoot(profileId, tempRoot = os.tmpdir()) {
  return path.join(path.resolve(tempRoot), ISOLATED_PROFILE_PARENT_NAME, profileId);
}

function listProfileFiles(root, limit = 80) {
  if (!fs.existsSync(root)) return [];
  const files = [];
  function walk(current) {
    if (files.length >= limit) return;
    const stat = fs.lstatSync(current);
    if (!stat.isDirectory() || stat.isSymbolicLink()) {
      files.push(path.relative(root, current).replace(/\\/g, "/"));
      return;
    }
    for (const name of fs.readdirSync(current).sort((a, b) => a.localeCompare(b))) {
      walk(path.join(current, name));
      if (files.length >= limit) return;
    }
  }
  walk(root);
  return files;
}

function launchIsolatedProfile({
  spawnImpl = childProcess.spawn,
  electronBinary = electronBinaryDefault,
  projectRoot = path.resolve(__dirname, ".."),
  profileId = createIsolatedProfileId(),
  sourceEnv = process.env,
  signalSource = process,
} = {}) {
  const env = buildIsolatedChildEnvironment(sourceEnv, profileId);
  return new Promise((resolve, reject) => {
    let settled = false;
    const child = spawnImpl(electronBinary, [projectRoot], {
      cwd: projectRoot,
      env,
      stdio: "inherit",
      windowsHide: false,
    });
    const forwardSignal = (signal) => {
      if (!child.killed && typeof child.kill === "function") child.kill(signal);
    };
    const onSigint = () => forwardSignal("SIGINT");
    const onSigterm = () => forwardSignal("SIGTERM");
    if (typeof signalSource?.once === "function") {
      signalSource.once("SIGINT", onSigint);
      signalSource.once("SIGTERM", onSigterm);
    }
    function cleanupSignals() {
      if (typeof signalSource?.removeListener !== "function") return;
      signalSource.removeListener("SIGINT", onSigint);
      signalSource.removeListener("SIGTERM", onSigterm);
    }
    child.once("error", (error) => {
      if (settled) return;
      settled = true;
      cleanupSignals();
      reject(error);
    });
    child.once("exit", (code, signal) => {
      if (settled) return;
      settled = true;
      cleanupSignals();
      resolve({
        exitCode: code === null ? 1 : code,
        signal: signal || null,
        pid: Number.isInteger(child.pid) && child.pid > 0 ? child.pid : null,
        profileId,
        profileRoot: getExpectedProfileRoot(profileId),
      });
    });
  });
}

async function main() {
  const profileId = createIsolatedProfileId();
  const expectedRoot = getExpectedProfileRoot(profileId);
  console.log(`[runtime-profile] launching isolated profile id=${profileId}`);
  console.log(`[runtime-profile] expected root=${expectedRoot}`);
  const result = await launchIsolatedProfile({ profileId });
  const files = listProfileFiles(expectedRoot);
  console.log(
    `[runtime-profile] app exited code=${result.exitCode} signal=${result.signal || "none"} files=${files.length}`
  );
  console.log(`[runtime-profile] preserved root=${expectedRoot}`);
  if (files.length > 0) console.log(`[runtime-profile] files=${files.join(",")}`);
  process.exitCode = result.exitCode;
}

if (require.main === module) {
  main().catch((error) => {
    console.error(`[runtime-profile] launcher failed code=PROFILE_LAUNCH_FAILED reason=${error?.code || error?.message || "unknown"}`);
    process.exitCode = 70;
  });
}

module.exports = {
  createIsolatedProfileId,
  getExpectedProfileRoot,
  launchIsolatedProfile,
  listProfileFiles,
};
