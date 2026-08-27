"use strict";

const childProcess = require("child_process");
const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");

const electronBinary = require("electron");
const PROBE_MAIN = path.join(__dirname, "electron-pre-ready-probe-main.js");
const PROJECT_ROOT = path.resolve(__dirname, "..", "..", "..");
const RESULT_PATH = path.join(__dirname, "spike-result.json");
const EXIT_REFUSED = 41;
const CREDENTIAL_CANARY_KEYS = Object.freeze([
  "PET_OPENCLAW_AUTH_TOKEN",
  "PET_OPENCLAW_PET_COMMAND_SECRET",
  "OPENAI_API_KEY",
]);

function uniqueId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(8).toString("hex")}`;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function snapshotTree(root, { exclude = new Set() } = {}) {
  if (!root || !fs.existsSync(root)) return { exists: false, entries: [] };
  const entries = [];
  function walk(current, relative) {
    const stat = fs.lstatSync(current);
    entries.push({
      path: relative || ".",
      type: stat.isDirectory() ? "dir" : stat.isSymbolicLink() ? "link" : "file",
      size: stat.size,
      mtimeMs: Math.trunc(stat.mtimeMs),
    });
    if (!stat.isDirectory() || stat.isSymbolicLink()) return;
    const names = fs.readdirSync(current).sort((a, b) => a.localeCompare(b));
    for (const name of names) {
      if (!relative && exclude.has(name)) continue;
      const childRelative = relative ? `${relative}/${name}` : name;
      walk(path.join(current, name), childRelative);
    }
  }
  walk(root, "");
  return { exists: true, entries };
}

function snapshotExactRoots(roots) {
  return Object.fromEntries(roots.map((root) => [root, snapshotTree(root)]));
}

function stableJson(value) {
  return JSON.stringify(value);
}

function buildChildEnvironment(extra) {
  const allowedKeys = [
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
  ];
  const env = {};
  for (const key of allowedKeys) {
    if (Object.prototype.hasOwnProperty.call(process.env, key)) env[key] = process.env[key];
  }
  return { ...env, ...extra };
}

function runSync(executable, args, options = {}) {
  const outcome = childProcess.spawnSync(executable, args, {
    cwd: PROJECT_ROOT,
    encoding: "utf8",
    timeout: 30000,
    windowsHide: true,
    ...options,
  });
  return {
    code: outcome.status,
    signal: outcome.signal,
    error: outcome.error ? outcome.error.message : null,
    stdout: outcome.stdout || "",
    stderr: outcome.stderr || "",
  };
}

function queryProcessTable() {
  const script = [
    "$ErrorActionPreference='Stop'",
    "$p=Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId,Name",
    "$p | ConvertTo-Json -Compress",
  ].join("; ");
  const result = runSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script]);
  if (result.code !== 0) throw new Error(`process_table_failed:${result.stderr.trim()}`);
  const parsed = JSON.parse(result.stdout.trim() || "[]");
  return Array.isArray(parsed) ? parsed : [parsed];
}

function findResidue(processTable, rootPid) {
  const descendants = new Set([Number(rootPid)]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const row of processTable) {
      const pid = Number(row.ProcessId);
      const ppid = Number(row.ParentProcessId);
      if (descendants.has(ppid) && !descendants.has(pid)) {
        descendants.add(pid);
        changed = true;
      }
    }
  }
  return processTable
    .filter((row) => descendants.has(Number(row.ProcessId)))
    .map((row) => ({ pid: Number(row.ProcessId), ppid: Number(row.ParentProcessId), name: row.Name }));
}

function parseChildPid(text) {
  const match = String(text).match(/CHILD_PID=(\d+)/);
  return match ? Number(match[1]) : 0;
}

function parseRefusal(text) {
  for (const line of String(text).split(/\r?\n/)) {
    try {
      const parsed = JSON.parse(line);
      if (parsed.kind === "probe_refused") return parsed;
    } catch {
      // Ignore non-JSON Electron output.
    }
  }
  return null;
}

function wrapperMain(args) {
  const caseName = args[args.indexOf("--wrapper-case") + 1];
  const profileParent = args[args.indexOf("--parent") + 1];
  const profileId = args[args.indexOf("--id") + 1];
  const validRoot = path.join(profileParent, profileId);
  const profileRoot = caseName === "valid" ? validRoot : PROJECT_ROOT;
  const env = buildChildEnvironment({
    VP_PROBE_ROOT: profileRoot,
    VP_PROBE_PARENT: profileParent,
    VP_PROBE_ID: profileId,
    VP_PROBE_PROJECT_ROOT: PROJECT_ROOT,
  });
  const child = childProcess.spawn(electronBinary, [PROBE_MAIN], {
    cwd: PROJECT_ROOT,
    env,
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });
  process.stdout.write(`CHILD_PID=${child.pid}\n`);
  child.stdout.pipe(process.stdout);
  child.stderr.pipe(process.stderr);
  const forward = (signal) => {
    if (!child.killed) child.kill(signal);
  };
  process.once("SIGINT", () => forward("SIGINT"));
  process.once("SIGTERM", () => forward("SIGTERM"));
  child.on("error", (error) => {
    process.stderr.write(`WRAPPER_SPAWN_ERROR=${error.message}\n`);
    process.exitCode = 70;
  });
  child.on("exit", (code, signal) => {
    process.stdout.write(`CHILD_EXIT=${code === null ? "null" : code} SIGNAL=${signal || "none"}\n`);
    process.exitCode = code === null ? 71 : code;
  });
}

async function controllerMain() {
  const profileParent = path.join(os.tmpdir(), "virtual-pet-m0a-electron-probe");
  fs.mkdirSync(profileParent, { recursive: true });
  const validId = uniqueId("valid");
  const invalidId = uniqueId("invalid");
  const validRoot = path.join(profileParent, validId);

  const repoExcludes = new Set([".git", "node_modules", ".role-loop", ".hermes"]);
  const normalCandidates = [
    path.join(process.env.APPDATA || os.tmpdir(), "VirtualPetM0AProbe"),
    path.join(process.env.LOCALAPPDATA || os.tmpdir(), "VirtualPetM0AProbe"),
    path.join(os.tmpdir(), "VirtualPetM0AProbe Crashes"),
  ];
  const before = {
    repository: snapshotTree(PROJECT_ROOT, { exclude: repoExcludes }),
    normalCandidates: snapshotExactRoots(normalCandidates),
    validRootExists: fs.existsSync(validRoot),
  };

  const wrapperBaseEnv = {
    ...process.env,
    PET_OPENCLAW_AUTH_TOKEN: "M0A_CANARY_AUTH_VALUE_NOT_FOR_CHILD",
    PET_OPENCLAW_PET_COMMAND_SECRET: "M0A_CANARY_COMMAND_VALUE_NOT_FOR_CHILD",
    OPENAI_API_KEY: "M0A_CANARY_PROVIDER_VALUE_NOT_FOR_CHILD",
  };
  const valid = runSync(process.execPath, [
    __filename,
    "--wrapper-case",
    "valid",
    "--parent",
    profileParent,
    "--id",
    validId,
  ], { env: wrapperBaseEnv });
  const invalid = runSync(process.execPath, [
    __filename,
    "--wrapper-case",
    "invalid",
    "--parent",
    profileParent,
    "--id",
    invalidId,
  ], { env: wrapperBaseEnv });

  await sleep(1200);
  const processTable = queryProcessTable();
  const validChildPid = parseChildPid(valid.stdout);
  const invalidChildPid = parseChildPid(invalid.stdout);
  const validResidue = validChildPid ? findResidue(processTable, validChildPid) : [{ error: "pid_missing" }];
  const invalidResidue = invalidChildPid ? findResidue(processTable, invalidChildPid) : [{ error: "pid_missing" }];

  const reportPath = path.join(validRoot, "bound-path-report.json");
  const boundReport = fs.existsSync(reportPath)
    ? JSON.parse(fs.readFileSync(reportPath, "utf8"))
    : null;
  const markerPath = path.join(validRoot, ".virtual-pet-isolated-profile.json");
  const marker = fs.existsSync(markerPath)
    ? JSON.parse(fs.readFileSync(markerPath, "utf8"))
    : null;
  const after = {
    repository: snapshotTree(PROJECT_ROOT, { exclude: repoExcludes }),
    normalCandidates: snapshotExactRoots(normalCandidates),
  };
  const invalidRefusal = parseRefusal(invalid.stdout);

  const checks = {
    cleanBaseline: before.validRootExists === false,
    validExitPropagated: valid.code === 0 && valid.stdout.includes("CHILD_EXIT=0"),
    invalidExitPropagated: invalid.code === EXIT_REFUSED && invalid.stdout.includes(`CHILD_EXIT=${EXIT_REFUSED}`),
    invalidBeforeReady: invalidRefusal?.ready === false,
    validMarkerBound:
      marker?.profileId === validId &&
      path.resolve(marker?.canonicalRoot || "") === path.resolve(validRoot),
    allMutablePathsContained:
      boundReport?.everyPathContained === true &&
      Object.values(boundReport?.boundPaths || {}).every((target) =>
        path.resolve(target).toLowerCase().startsWith(`${path.resolve(validRoot).toLowerCase()}${path.sep}`)
      ),
    credentialCanariesAbsent:
      Array.isArray(boundReport?.receivedCredentialKeys) && boundReport.receivedCredentialKeys.length === 0,
    repositoryUnchanged: stableJson(before.repository) === stableJson(after.repository),
    normalCandidatesUnchanged: stableJson(before.normalCandidates) === stableJson(after.normalCandidates),
    invalidCreatedNoProfile: fs.existsSync(path.join(profileParent, invalidId)) === false,
    validChildResidueZero: validResidue.length === 0,
    invalidChildResidueZero: invalidResidue.length === 0,
  };
  const result = {
    schemaVersion: "vp-m0a-electron-spike-v1",
    command: `node ${path.relative(PROJECT_ROOT, __filename).replace(/\\/g, "/")}`,
    projectRoot: PROJECT_ROOT,
    profileParent,
    validRoot,
    exits: { valid: valid.code, invalid: invalid.code },
    checks,
    validResidue,
    invalidResidue,
    validStdoutKinds: valid.stdout.split(/\r?\n/).filter((line) => line.includes("probe_") || line.startsWith("CHILD_")),
    invalidStdoutKinds: invalid.stdout.split(/\r?\n/).filter((line) => line.includes("probe_") || line.startsWith("CHILD_")),
    pass: Object.values(checks).every(Boolean),
  };
  fs.writeFileSync(RESULT_PATH, `${JSON.stringify(result, null, 2)}\n`, "utf8");
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  process.exitCode = result.pass ? 0 : 1;
}

const args = process.argv.slice(2);
if (args.includes("--wrapper-case")) {
  wrapperMain(args);
} else {
  controllerMain().catch((error) => {
    process.stderr.write(`${error.stack || error.message || String(error)}\n`);
    process.exitCode = 1;
  });
}
