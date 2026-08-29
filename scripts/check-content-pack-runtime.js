"use strict";

const fs = require("fs");
const path = require("path");
const {
  ContentPackRuntime,
} = require("../content-pack-runtime");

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

function assertDeepEqual(actual, expected, message) {
  const actualJson = JSON.stringify(actual);
  const expectedJson = JSON.stringify(expected);
  if (actualJson !== expectedJson) {
    throw new Error(`${message} (expected ${expectedJson}, got ${actualJson})`);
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

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function buildMinimalPack() {
  return {
    schemaVersion: "1.0",
    id: "m1-minimal-pack",
    name: "M1 Minimal Pack",
    version: "1.0.0",
    compatibility: {
      contentPackApi: "1.0",
      minimumAppVersion: "0.0.1",
      unknownFields: "reject",
    },
    outfits: [],
    props: [],
    animationBindings: [],
    items: [],
    routineTemplates: [],
    dialogueFragments: [],
    personaFragments: [],
    voiceProfiles: [],
  };
}

function loadFixturePack() {
  const fixturePath = path.join(
    __dirname,
    "..",
    "config",
    "content-packs",
    "m1-kernel-fixture",
    "pack.json"
  );
  return JSON.parse(fs.readFileSync(fixturePath, "utf8"));
}

function testLoadSnapshotAndUnloadAreIdempotent() {
  const runtime = new ContentPackRuntime({
    appVersion: "0.0.1",
    contentPackApiVersion: "1.0",
  });
  const source = buildMinimalPack();
  const loaded = runtime.load(source);
  assertEqual(loaded.loaded, true, "first valid load should add the pack");
  assertEqual(loaded.count, 1, "first valid load should produce one registry record");

  const duplicate = runtime.load(source);
  assertEqual(duplicate.loaded, false, "repeat load should be idempotent");
  assertEqual(duplicate.count, 1, "repeat load should not duplicate registry records");

  const snapshot = runtime.getSnapshot();
  assertEqual(snapshot.count, 1, "snapshot should expose the loaded pack count");
  assertEqual(snapshot.packs[0].id, source.id, "snapshot should preserve normalized pack identity");
  snapshot.packs[0].name = "tampered";
  assertEqual(
    runtime.getSnapshot().packs[0].name,
    source.name,
    "snapshot callers should not receive mutable registry authority"
  );

  const unloaded = runtime.unload(source.id);
  assertEqual(unloaded.unloaded, true, "first unload should remove the pack");
  assertEqual(unloaded.count, 0, "first unload should leave zero registry records");
  const repeatedUnload = runtime.unload(source.id);
  assertEqual(repeatedUnload.unloaded, false, "repeat unload should be idempotent");
  assertEqual(repeatedUnload.count, 0, "repeat unload should preserve zero registry records");
  assert(runtime.getSnapshot().packs.length === 0, "unload should leave no retained pack record");
}

function testCompleteFixtureValidatesEveryDeclarativeSection() {
  const runtime = new ContentPackRuntime({
    appVersion: "0.0.1",
    contentPackApiVersion: "1.0",
  });
  const source = loadFixturePack();
  const validated = runtime.validate(source);
  assertEqual(runtime.getSnapshot().count, 0, "validation alone must not mutate the registry");
  assertEqual(validated.id, "m1-kernel-fixture", "validation should preserve fixture identity");

  const sectionKeys = [
    "outfits",
    "props",
    "animationBindings",
    "items",
    "routineTemplates",
    "dialogueFragments",
    "personaFragments",
    "voiceProfiles",
  ];
  for (const sectionKey of sectionKeys) {
    assert(validated[sectionKey].length > 0, `${sectionKey} should contain declarative fixture data`);
  }

  const loaded = runtime.load(source);
  assertEqual(loaded.loaded, true, "validated fixture should load");
  source.props[0].name = "tampered after load";
  assertEqual(
    runtime.getSnapshot().packs[0].props[0].name,
    "Desktop Easel",
    "loaded packs should not retain mutable source objects"
  );
  assertEqual(runtime.unload(validated.id).count, 0, "fixture unload should leave zero records");
}

function testInvalidCompatibilityPathsCodeAndReferencesFailClosed() {
  const runtime = new ContentPackRuntime({
    appVersion: "0.0.1",
    contentPackApiVersion: "1.0",
  });
  const cases = [];

  const malformedCompatibility = loadFixturePack();
  malformedCompatibility.compatibility.minimumAppVersion = "soon-ish";
  cases.push([malformedCompatibility, "semantic version", "malformed compatibility"]);

  const incompatibleApp = loadFixturePack();
  incompatibleApp.compatibility.minimumAppVersion = "9.0.0";
  cases.push([incompatibleApp, "requires app version", "incompatible app version"]);

  const traversal = loadFixturePack();
  traversal.outfits[0].assetPath = "../outside/outfit.json";
  cases.push([traversal, "contained relative path", "path traversal"]);

  const externalUrl = loadFixturePack();
  externalUrl.props[0].assetPath = "https://example.invalid/prop.json";
  cases.push([externalUrl, "contained relative path", "external asset URL"]);

  const executableField = loadFixturePack();
  executableField.routineTemplates[0].script = "require('node:fs').rmSync('.')";
  cases.push([executableField, "forbidden executable field", "code-like pack field"]);

  const missingReference = loadFixturePack();
  missingReference.routineTemplates[0].requiredPropIds = ["missing-prop"];
  cases.push([missingReference, "unknown prop", "missing prop reference"]);

  const duplicateId = loadFixturePack();
  duplicateId.outfits.push(clone(duplicateId.outfits[0]));
  cases.push([duplicateId, "Duplicate outfits id", "duplicate section id"]);

  for (const [manifest, expectedText, label] of cases) {
    const before = clone(manifest);
    assertThrows(() => runtime.load(manifest), expectedText, `${label} should fail closed`);
    assertEqual(runtime.getSnapshot().count, 0, `${label} should leave the registry empty`);
    assertDeepEqual(manifest, before, `${label} refusal should not mutate source data`);
  }
}

function run({ quiet = false } = {}) {
  testLoadSnapshotAndUnloadAreIdempotent();
  testCompleteFixtureValidatesEveryDeclarativeSection();
  testInvalidCompatibilityPathsCodeAndReferencesFailClosed();
  if (!quiet) {
    console.log("[content-pack-runtime] checks passed");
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
