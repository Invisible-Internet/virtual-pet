"use strict";

const { EventEmitter } = require("events");
const {
  createIsolatedProfileId,
  launchIsolatedProfile,
} = require("./launch-isolated-profile");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function testLaunchStripsCredentialsAndPropagatesExit() {
  let spawnRequest = null;
  const child = new EventEmitter();
  child.pid = 4242;
  child.killed = false;
  child.kill = () => {
    child.killed = true;
    return true;
  };
  const spawnImpl = (binary, args, options) => {
    spawnRequest = { binary, args, options };
    process.nextTick(() => child.emit("exit", 7, null));
    return child;
  };
  const result = await launchIsolatedProfile({
    spawnImpl,
    electronBinary: "C:\\electron.exe",
    projectRoot: "C:\\virtual-pet",
    profileId: "launch-0123456789abcdef",
    sourceEnv: {
      PATH: "C:\\Windows\\System32",
      SystemRoot: "C:\\Windows",
      TEMP: "C:\\Temp",
      PET_OPENCLAW_AUTH_TOKEN: "canary",
      OPENAI_API_KEY: "canary",
    },
    signalSource: new EventEmitter(),
  });
  assert(result.exitCode === 7, "launcher should propagate the child exit code");
  assert(spawnRequest.args.length === 1 && spawnRequest.args[0] === "C:\\virtual-pet", "launcher args mismatch");
  assert(spawnRequest.options.env.PET_RUNTIME_PROFILE === "isolated", "isolated mode missing");
  assert(spawnRequest.options.env.PET_RUNTIME_PROFILE_ID === "launch-0123456789abcdef", "profile ID missing");
  assert(!Object.prototype.hasOwnProperty.call(spawnRequest.options.env, "PET_OPENCLAW_AUTH_TOKEN"), "auth canary leaked");
  assert(!Object.prototype.hasOwnProperty.call(spawnRequest.options.env, "OPENAI_API_KEY"), "provider canary leaked");
}

async function testLaunchWaitsForNormalExitAndNormalizesInvalidPid() {
  const child = new EventEmitter();
  child.pid = "not-a-pid";
  child.killed = false;
  child.kill = () => true;
  let settled = false;
  const resultPromise = launchIsolatedProfile({
    spawnImpl: () => child,
    electronBinary: "C:\\electron.exe",
    projectRoot: "C:\\virtual-pet",
    profileId: "normal-0123456789abcdef",
    sourceEnv: { PATH: "C:\\Windows\\System32" },
    signalSource: new EventEmitter(),
  }).then((result) => {
    settled = true;
    return result;
  });
  await new Promise((resolve) => setImmediate(resolve));
  assert(settled === false, "launcher should wait for child exit");
  child.emit("exit", 0, null);
  const result = await resultPromise;
  assert(result.exitCode === 0, "launcher should propagate normal exit");
  assert(result.pid === null, "launcher should normalize invalid PID to null");
  assert(
    result.profileRoot.endsWith("normal-0123456789abcdef"),
    "launcher should report the preserved profile root"
  );
}

async function testSpawnErrorRejectsAndCleansSignalListeners() {
  const child = new EventEmitter();
  child.pid = 777;
  child.killed = false;
  child.kill = () => true;
  const signalSource = new EventEmitter();
  const expectedError = new Error("spawn failed");
  const resultPromise = launchIsolatedProfile({
    spawnImpl: () => child,
    electronBinary: "C:\\electron.exe",
    projectRoot: "C:\\virtual-pet",
    profileId: "error-0123456789abcdef",
    sourceEnv: { PATH: "C:\\Windows\\System32" },
    signalSource,
  });
  child.emit("error", expectedError);
  let caught = null;
  try {
    await resultPromise;
  } catch (error) {
    caught = error;
  }
  assert(caught === expectedError, "launcher should reject with the child spawn error");
  assert(signalSource.listenerCount("SIGINT") === 0, "spawn error should remove SIGINT listener");
  assert(signalSource.listenerCount("SIGTERM") === 0, "spawn error should remove SIGTERM listener");
}

async function testSignalsForwardAndListenersCleanAfterExit() {
  for (const signal of ["SIGINT", "SIGTERM"]) {
    const child = new EventEmitter();
    child.pid = signal === "SIGINT" ? 778 : 779;
    child.killed = false;
    const forwarded = [];
    child.kill = (forwardedSignal) => {
      forwarded.push(forwardedSignal);
      child.killed = true;
      return true;
    };
    const signalSource = new EventEmitter();
    const resultPromise = launchIsolatedProfile({
      spawnImpl: () => child,
      electronBinary: "C:\\electron.exe",
      projectRoot: "C:\\virtual-pet",
      profileId: `signal-${signal.toLowerCase()}-0123456789`,
      sourceEnv: { PATH: "C:\\Windows\\System32" },
      signalSource,
    });
    signalSource.emit(signal);
    assert(forwarded.length === 1 && forwarded[0] === signal, `launcher should forward ${signal}`);
    child.emit("exit", 0, signal);
    const result = await resultPromise;
    assert(result.signal === signal, `launcher should report ${signal}`);
    assert(signalSource.listenerCount("SIGINT") === 0, "exit should remove SIGINT listener");
    assert(signalSource.listenerCount("SIGTERM") === 0, "exit should remove SIGTERM listener");
  }
}

function testProfileIdsAreBoundedAndUnique() {
  const first = createIsolatedProfileId();
  const second = createIsolatedProfileId();
  assert(first !== second, "profile IDs should be unique");
  assert(/^[a-z0-9-]{12,80}$/i.test(first), "profile ID should be bounded and path-safe");
}

async function run() {
  testProfileIdsAreBoundedAndUnique();
  await testLaunchStripsCredentialsAndPropagatesExit();
  await testLaunchWaitsForNormalExitAndNormalizesInvalidPid();
  await testSpawnErrorRejectsAndCleansSignalListeners();
  await testSignalsForwardAndListenersCleanAfterExit();
  console.log("[launch-isolated-profile] checks passed");
}

if (require.main === module) {
  run().catch((error) => {
    console.error(error.message || String(error));
    process.exit(1);
  });
}

module.exports = { run };
