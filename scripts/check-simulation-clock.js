"use strict";

const { SimulationClock } = require("../simulation-clock");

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

function createTimeSource(initialMs) {
  let nowMs = initialMs;
  return {
    now: () => nowMs,
    advanceBy: (deltaMs) => {
      nowMs += deltaMs;
    },
  };
}

function testNormalAndAcceleratedSnapshots() {
  const normalSource = createTimeSource(1000);
  const normalClock = new SimulationClock({
    mode: "normal",
    sourceNow: normalSource.now,
  });
  assertEqual(normalClock.getSnapshot().currentTimeMs, 1000, "normal clock should read the injected wall clock");
  normalSource.advanceBy(250);
  assertEqual(normalClock.getSnapshot().currentTimeMs, 1250, "normal clock should continue following injected wall time");

  const previewSource = createTimeSource(5000);
  const previewClock = new SimulationClock({
    mode: "preview",
    sourceNow: previewSource.now,
    startTimeMs: 20000,
    rate: 10,
  });
  const initial = previewClock.getSnapshot();
  assertEqual(initial.mode, "preview", "preview snapshot should identify its mode");
  assertEqual(initial.currentTimeMs, 20000, "preview clock should begin at the injected simulated time");
  assertEqual(initial.rate, 10, "preview snapshot should expose its rate");
  assert(!initial.paused, "preview clock should start running");

  previewSource.advanceBy(250);
  assertEqual(
    previewClock.getSnapshot().currentTimeMs,
    22500,
    "preview clock should scale source elapsed time by the configured rate"
  );
}

function testPreviewControlsPreserveContinuity() {
  const source = createTimeSource(1000);
  const clock = new SimulationClock({
    mode: "preview",
    sourceNow: source.now,
    startTimeMs: 10000,
    rate: 2,
  });

  source.advanceBy(100);
  assertEqual(clock.getSnapshot().currentTimeMs, 10200, "preview should advance before pause");

  const paused = clock.pause();
  assert(paused.paused, "pause should expose paused=true");
  assertEqual(paused.currentTimeMs, 10200, "pause should preserve the current simulated instant");
  source.advanceBy(500);
  assertEqual(clock.getSnapshot().currentTimeMs, 10200, "paused preview should ignore source elapsed time");

  assertEqual(clock.advanceBy(3000).currentTimeMs, 13200, "manual advance should move paused preview time");
  assertEqual(clock.setRate(4).currentTimeMs, 13200, "changing rate should not jump simulated time");
  const resumed = clock.resume();
  assert(!resumed.paused, "resume should expose paused=false");
  source.advanceBy(250);
  assertEqual(clock.getSnapshot().currentTimeMs, 14200, "resumed preview should use the new rate");

  assertEqual(clock.setRate(8).currentTimeMs, 14200, "running rate changes should preserve continuity");
  source.advanceBy(100);
  assertEqual(clock.getSnapshot().currentTimeMs, 15000, "running preview should use the replacement rate");
}

function testNormalPauseResumesAtWallTime() {
  const source = createTimeSource(5000);
  const clock = new SimulationClock({ mode: "normal", sourceNow: source.now });
  assertEqual(clock.pause().currentTimeMs, 5000, "normal pause should freeze the current wall time");
  source.advanceBy(1000);
  assertEqual(clock.getSnapshot().currentTimeMs, 5000, "paused normal clock should remain frozen");
  assertEqual(clock.resume().currentTimeMs, 6000, "normal resume should catch up to injected wall time");
  assertThrows(() => clock.setRate(2), "preview mode", "normal mode should reject accelerated rates");
  assertThrows(() => clock.advanceBy(1), "preview mode", "normal mode should reject manual advance");
}

function testInvalidClockInputsFailExplicitly() {
  const source = createTimeSource(1000);
  assertThrows(() => new SimulationClock(), "sourceNow", "clock should require an injected source");
  assertThrows(
    () => new SimulationClock({ mode: "warp", sourceNow: source.now }),
    "Unsupported",
    "clock should reject unknown modes"
  );
  assertThrows(
    () => new SimulationClock({ mode: "preview", sourceNow: source.now, startTimeMs: 0, rate: 0 }),
    "greater than zero",
    "clock should reject zero rate"
  );
  assertThrows(
    () => new SimulationClock({ mode: "preview", sourceNow: source.now }),
    "startTimeMs",
    "preview clock should require an explicit simulated start"
  );
  assertThrows(
    () => new SimulationClock({ mode: "normal", sourceNow: source.now, rate: 2 }),
    "rate 1",
    "normal mode should reject a non-wall-clock rate"
  );

  const clock = new SimulationClock({
    mode: "preview",
    sourceNow: source.now,
    startTimeMs: 2000,
  });
  assertThrows(() => clock.setRate(Number.NaN), "finite", "rate changes should reject non-finite values");
  assertThrows(() => clock.advanceBy(-1), "zero or greater", "manual advance should reject negative values");
}

function run({ quiet = false } = {}) {
  testNormalAndAcceleratedSnapshots();
  testPreviewControlsPreserveContinuity();
  testNormalPauseResumesAtWallTime();
  testInvalidClockInputsFailExplicitly();
  if (!quiet) {
    console.log("[simulation-clock] checks passed");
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
