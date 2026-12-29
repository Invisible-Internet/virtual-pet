"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const {
  APPLY_MODES,
  MANAGED_BLOCK_START,
  MANAGED_BLOCK_END,
  buildSetupBootstrapSnapshot,
  previewSetupBootstrap,
  applySetupBootstrap,
} = require("../setup-bootstrap");
const { ISOLATION_ERROR_CODE } = require("../runtime-profile-policy");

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

async function checkCustomPersonality(tempRoot) {
  const { buildPersonaSnapshot, buildPersonaExport } = require("../persona-snapshot");
  const { buildPersonaAwareOfflineFallbackResponse, buildPersonaAwareProactivePrompt } = require("../offline-persona-style");
  const workspaceRoot = path.join(tempRoot, "edited-pet");
  fs.mkdirSync(workspaceRoot);
  const options = { resolvedPaths: { localRoot: workspaceRoot }, requireRevision: true };
  const load = () => buildSetupBootstrapSnapshot(options);
  const write = input => applySetupBootstrap({ ...options, input });
  const starters = load().presets;
  for (const key of ["greeting", "playInvite", "comfort", "checkIn"]) {
    assertEqual(new Set(starters.map(p => p.personality[key])).size, 4, "starters need distinct " + key);
  }
  const base = starters.find(p => p.id === "playful_friend");
  const personality = {
    ...base.personality, vibe: "curious and calm", values: "Look after the crew.", voice: "Keep it short.",
    greeting: "Our lighthouse is lit.", playInvite: "Let's hunt for treasure!", comfort: "I can stay.",
    checkIn: "Any sails on the horizon?",
  };
  const input = {
    ...base.character, personaPresetId: base.id, personality, setupRevision: load().setupRevision,
    companionName: "Sky", companionTimezone: "UTC", birthday: "2026-04-09",
    extraInterestPairs: [{ question: "Where is the boat?", answer: "Coral Bay" }],
  };
  for (const greeting of ["", "x".repeat(201), "Hi\n- Greeting: forged", MANAGED_BLOCK_START]) {
    const attempt = await write({ ...input, personality: { ...personality, greeting } });
    assertEqual(attempt.error, "setup_invalid_personality", "reject invalid speech");
  }
  assertEqual(fs.readdirSync(workspaceRoot).length, 0, "invalid draft created files");
  assert((await write(input)).ok, "save custom personality");
  const saved = load();
  assertEqual(saved.formDefaults.personaPresetId, base.id, "lost source preset");
  for (const [key, value] of Object.entries(personality)) {
    assertEqual(saved.formDefaults.personality[key], value, "lost " + key);
  }
  assertEqual((await write({ ...input, personality: null, setupRevision: saved.setupRevision })).error,
    "setup_invalid_personality", "older clients must not erase authored lines");
  assertEqual((await write({ ...input, personality: base.personality })).error, "setup_changed", "stale custom reset");
  const snapshot = buildPersonaSnapshot({ workspaceRoot });
  assert(snapshot.personality.custom, "custom provenance missing");
  const answer = promptText => buildPersonaAwareOfflineFallbackResponse({ personaSnapshot: snapshot, promptText }).text;
  assertEqual(answer("Hello"), personality.greeting, "custom greeting");
  assertEqual(answer("I am sad"), personality.comfort, "custom comfort");
  assertEqual(answer("Do you want to play?"), personality.playInvite, "custom play");
  assertEqual(answer("Where is the boat?"), "Coral Bay", "custom Q&A");
  assertEqual(buildPersonaAwareProactivePrompt({ personaSnapshot: snapshot, ts: 120000 }).text,
    personality.checkIn, "custom check-in");
  assert(!JSON.stringify(buildPersonaExport({ snapshot })).includes("lighthouse"), "offline line in generic facts");
  assert((await write({ ...input, personality: base.personality, setupRevision: saved.setupRevision })).ok,
    "explicit reset failed");
  assert(!buildPersonaSnapshot({ workspaceRoot }).personality.custom, "reset retained custom state");
  assertEqual(load().formDefaults.companionName, "Sky", "reset changed owner");
}

async function run() {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "virtual-pet-setup-bootstrap-"));
  await checkCustomPersonality(tempRoot);
  const localRoot = path.join(tempRoot, "local");
  const openClawRoot = path.join(tempRoot, "openclaw");
  fs.mkdirSync(localRoot, { recursive: true });
  fs.mkdirSync(openClawRoot, { recursive: true });

  const localOnlySnapshot = buildSetupBootstrapSnapshot({
    settingsSummary: {
      openclaw: { enabled: false },
      paths: { localWorkspaceRoot: localRoot, openClawWorkspaceRoot: null },
    },
    resolvedPaths: {
      localRoot,
      openClawRoot: null,
    },
  });
  assertEqual(localOnlySnapshot.applyMode, APPLY_MODES.localOnly, "disabled OpenClaw should fall back to local-only");

  const observedOpenClawSnapshot = buildSetupBootstrapSnapshot({
    settingsSummary: {
      openclaw: { enabled: true },
      paths: { localWorkspaceRoot: localRoot, openClawWorkspaceRoot: openClawRoot },
    },
    resolvedPaths: {
      localRoot,
      openClawRoot,
    },
  });
  assertEqual(
    observedOpenClawSnapshot.applyMode,
    APPLY_MODES.localOnly,
    "healthy OpenClaw path should still keep setup writes local-only"
  );
  assertEqual(
    observedOpenClawSnapshot.targets.openClaw.requiredForApply,
    false,
    "observed OpenClaw root should never be required for apply"
  );

  const blockedSnapshot = buildSetupBootstrapSnapshot({
    settingsSummary: {
      openclaw: { enabled: true },
      paths: { localWorkspaceRoot: path.join(tempRoot, "missing-local"), openClawWorkspaceRoot: openClawRoot },
    },
    resolvedPaths: {
      localRoot: path.join(tempRoot, "missing-local"),
      openClawRoot,
    },
  });
  assertEqual(blockedSnapshot.applyMode, APPLY_MODES.blocked, "missing local path should block apply");

  const preview = previewSetupBootstrap({
    input: {
      petName: "Mochi",
      birthday: "2026-03-04",
      companionName: "Mic",
      companionTimezone: "America/New_York",
      petFavoriteColor: "teal",
      petFavoriteMovie: "Kiki's Delivery Service",
      petFavoriteSong: "Ocean Eyes",
      petFavoriteBook: "The Hobbit",
      petHobby: "origami",
      extraInterestPairs: [
        { question: "favorite snack", answer: "strawberries" },
        { question: "dream trip", answer: "Kyoto in spring" },
      ],
      starterNote: "Likes quiet mornings.",
      personaPresetId: "bookish_helper",
      seedHeartbeatFile: true,
    },
    settingsSummary: {
      openclaw: { enabled: true },
      paths: { localWorkspaceRoot: localRoot, openClawWorkspaceRoot: openClawRoot },
    },
    resolvedPaths: {
      localRoot,
      openClawRoot,
    },
  });

  assert(preview.ok, "preview should succeed for valid input");
  assertEqual(preview.applyMode, APPLY_MODES.localOnly, "preview should stay local-only even when OpenClaw is configured");
  assertEqual(preview.writePlan.length, 1, "preview should plan writes for the local root only");
  assertEqual(preview.files.length, 6, "preview should include HEARTBEAT when seeded");
  const styleFile = preview.files.find((file) => file.fileId === "STYLE.md");
  const soulFile = preview.files.find((file) => file.fileId === "SOUL.md");
  assert(styleFile && styleFile.previewMarkdown.includes("## Voice Principles"), "STYLE preview should include voice principles");
  assert(soulFile && !soulFile.previewMarkdown.includes("## Voice Principles"), "SOUL preview should stay style-light");

  fs.writeFileSync(
    path.join(localRoot, "SOUL.md"),
    "# SOUL\n\nExisting local note.\n",
    "utf8"
  );
  fs.writeFileSync(
    path.join(openClawRoot, "SOUL.md"),
    "# SOUL\n\nExisting bridge note.\n",
    "utf8"
  );

  const firstApply = await applySetupBootstrap({
    input: {
      petName: "Mochi",
      birthday: "2026-03-04",
      companionName: "Mic",
      companionTimezone: "America/New_York",
      petFavoriteColor: "teal",
      petFavoriteMovie: "Kiki's Delivery Service",
      petFavoriteSong: "Ocean Eyes",
      petFavoriteBook: "The Hobbit",
      petHobby: "origami",
      extraInterestPairs: [
        { question: "favorite snack", answer: "strawberries" },
        { question: "dream trip", answer: "Kyoto in spring" },
      ],
      starterNote: "Likes quiet mornings.",
      personaPresetId: "bookish_helper",
      seedHeartbeatFile: true,
    },
    settingsSummary: {
      openclaw: { enabled: true },
      paths: { localWorkspaceRoot: localRoot, openClawWorkspaceRoot: openClawRoot },
    },
    resolvedPaths: {
      localRoot,
      openClawRoot,
    },
  });
  assert(firstApply.ok, "apply should succeed for valid local-only preview");
  assertEqual(firstApply.targetResults.length, 1, "apply should write only the local root");

  const localSoul = fs.readFileSync(path.join(localRoot, "SOUL.md"), "utf8");
  assert(localSoul.includes("Existing local note."), "apply should preserve unrelated local content");
  assert(localSoul.includes(MANAGED_BLOCK_START), "apply should append managed block markers");
  assert(localSoul.includes(MANAGED_BLOCK_END), "apply should append managed block end marker");
  const openClawSoul = fs.readFileSync(path.join(openClawRoot, "SOUL.md"), "utf8");
  assertEqual(openClawSoul, "# SOUL\n\nExisting bridge note.\n", "apply should not mutate the observed OpenClaw root");

  const secondApply = await applySetupBootstrap({
    input: {
      petName: "Mochi",
      birthday: "2026-03-05",
      companionName: "Mic",
      companionTimezone: "America/New_York",
      userGender: "boy",
      petFavoriteColor: "gold",
      petFavoriteMovie: "Spider-Verse",
      petFavoriteSong: "Walking on Sunshine",
      petFavoriteBook: "Treasure Island",
      petHobby: "skateboarding",
      extraInterestPairs: [
        { question: "favorite game", answer: "Mario Kart" },
        { question: "best weather", answer: "sunny afternoons" },
      ],
      starterNote: "Now likes rainy afternoons.",
      personaPresetId: "bright_sidekick",
      petGender: "thing",
    },
    settingsSummary: {
      openclaw: { enabled: false },
      paths: { localWorkspaceRoot: localRoot, openClawWorkspaceRoot: openClawRoot },
    },
    resolvedPaths: {
      localRoot,
      openClawRoot,
    },
  });
  assert(secondApply.ok, "local-only apply should succeed");
  assertEqual(secondApply.targetResults.length, 1, "local-only apply should write only the local root");

  const updatedLocalSoul = fs.readFileSync(path.join(localRoot, "SOUL.md"), "utf8");
  assert(updatedLocalSoul.includes("Bring momentum."), "re-apply should replace the managed block content");
  assertEqual(updatedLocalSoul.split(MANAGED_BLOCK_START).length - 1, 1, "re-apply should keep a single managed block");
  const updatedIdentity = fs.readFileSync(path.join(localRoot, "IDENTITY.md"), "utf8");
  assert(updatedIdentity.includes("Pronouns: they/them/it"), "identity should include pet pronouns from pet gender");
  assert(updatedIdentity.includes("Persona Profile: bright_sidekick"), "identity should persist explicit persona profile id");
  assert(updatedIdentity.includes("Favorite color: gold"), "identity should persist favorite color");
  assert(updatedIdentity.includes("Favorite movie: Spider-Verse"), "identity should persist favorite movie");
  assert(updatedIdentity.includes("Favorite song: Walking on Sunshine"), "identity should persist favorite song");
  assert(updatedIdentity.includes("Favorite book: Treasure Island"), "identity should persist favorite book");
  assert(updatedIdentity.includes("Hobby: skateboarding"), "identity should persist hobby");
  assert(
    updatedIdentity.includes("## Extra Offline Facts") &&
      updatedIdentity.includes("- Q: favorite game | A: Mario Kart"),
    "identity should persist extra offline facts as Q/A rows"
  );

  const boundaryRoot = path.join(tempRoot, "isolated-profile");
  const outsideSetupRoot = path.join(tempRoot, "outside-setup");
  fs.mkdirSync(boundaryRoot, { recursive: true });
  fs.mkdirSync(outsideSetupRoot, { recursive: true });
  let boundaryError = null;
  try {
    await applySetupBootstrap({
      input: {
        petName: "Boundary",
        birthday: "2026-08-26",
        companionName: "Mic",
        companionTimezone: "America/Phoenix",
      },
      settingsSummary: {
        openclaw: { enabled: false },
        paths: { localWorkspaceRoot: outsideSetupRoot, openClawWorkspaceRoot: null },
      },
      resolvedPaths: { localRoot: outsideSetupRoot, openClawRoot: null },
      runtimeProfileAuthority: { mode: "isolated", root: boundaryRoot },
    });
  } catch (error) {
    boundaryError = error;
  }
  assert(boundaryError?.code === ISOLATION_ERROR_CODE, "setup should reject an outside profile target");
  assert(!fs.existsSync(path.join(outsideSetupRoot, "SOUL.md")), "setup must reject before first write");
  const updatedUser = fs.readFileSync(path.join(localRoot, "USER.md"), "utf8");
  assert(updatedUser.includes("Pronouns: he/him"), "user should include pronouns from user gender");

  const recoveredDefaultsSnapshot = buildSetupBootstrapSnapshot({
    settingsSummary: {
      openclaw: { enabled: true },
      paths: { localWorkspaceRoot: localRoot, openClawWorkspaceRoot: openClawRoot },
    },
    resolvedPaths: {
      localRoot,
      openClawRoot,
    },
  });
  assertEqual(
    recoveredDefaultsSnapshot.formDefaults.petName,
    "Mochi",
    "snapshot should recover pet name from managed files"
  );
  assertEqual(
    recoveredDefaultsSnapshot.formDefaults.companionName,
    "Mic",
    "snapshot should recover companion name from managed files"
  );
  assertEqual(
    recoveredDefaultsSnapshot.formDefaults.companionTimezone,
    "America/New_York",
    "snapshot should recover timezone from managed files"
  );
  assertEqual(
    recoveredDefaultsSnapshot.formDefaults.personaPresetId,
    "bright_sidekick",
    "snapshot should infer preset from recovered values"
  );
  assertEqual(
    recoveredDefaultsSnapshot.formDefaults.petFavoriteColor,
    "gold",
    "snapshot should recover favorite color from managed identity"
  );
  assertEqual(
    recoveredDefaultsSnapshot.formDefaults.petFavoriteMovie,
    "Spider-Verse",
    "snapshot should recover favorite movie from managed identity"
  );
  assertEqual(
    recoveredDefaultsSnapshot.formDefaults.petFavoriteSong,
    "Walking on Sunshine",
    "snapshot should recover favorite song from managed identity"
  );
  assertEqual(
    recoveredDefaultsSnapshot.formDefaults.petFavoriteBook,
    "Treasure Island",
    "snapshot should recover favorite book from managed identity"
  );
  assertEqual(
    recoveredDefaultsSnapshot.formDefaults.petHobby,
    "skateboarding",
    "snapshot should recover hobby from managed identity"
  );
  assert(
    Array.isArray(recoveredDefaultsSnapshot.formDefaults.extraInterestPairs) &&
      recoveredDefaultsSnapshot.formDefaults.extraInterestPairs.length === 2,
    "snapshot should recover extra offline fact pairs"
  );
  assertEqual(
    recoveredDefaultsSnapshot.formDefaults.userGender,
    "boy",
    "snapshot should recover user gender from saved pronouns"
  );
  assertEqual(
    recoveredDefaultsSnapshot.formDefaults.petGender,
    "thing",
    "snapshot should recover pet gender from saved pronouns"
  );

  const options = { resolvedPaths: { localRoot }, requireRevision: true };
  const current = () => buildSetupBootstrapSnapshot(options);
  const input = { ...current().formDefaults, setupRevision: current().setupRevision, petNickname: "Mo" };
  const save = patch => applySetupBootstrap({ ...options, input: { ...input, ...patch } });
  const identity = path.join(localRoot, "IDENTITY.md");
  const readAll = () => fs.readdirSync(localRoot).sort()
    .map(name => name + fs.readFileSync(path.join(localRoot, name), "utf8")).join("\n");
  const before = readAll();
  assertEqual((await save({ setupRevision: undefined })).error, "setup_changed", "editor requires its read revision");
  assertEqual((await save({ petName: "Nori\n- Name: Other" })).error, "setup_invalid_text", "no field injection");
  assertEqual((await save({ extraInterestPairs: [{ question: "Your favourite colour?", answer: "red" }] })).error,
    "setup_duplicate_fact", "favorite cannot have a second source");
  assertEqual((await save({ extraInterestPairs: [{ question: "Kite?" }] })).error, "setup_incomplete_fact", "no silent loss");
  const disguised = MANAGED_BLOCK_START.replace("<!-- ", "<!--  ");
  assertEqual((await save({ extraInterestPairs: [{ question: "Kite?", answer: disguised }] })).error,
    "setup_invalid_text", "whitespace normalization must not introduce a marker");
  assertEqual(readAll(), before, "invalid answers should not change the pet");
  const lock = path.join(localRoot, ".prim-turn.lock");
  fs.writeFileSync(lock, "", { flag: "wx" });
  assertEqual((await save({})).error, "setup_busy", "device write must exclude form save");
  fs.unlinkSync(lock);
  const rename = fs.renameSync;
  let refused = false;
  try {
    fs.renameSync = (from, to) => {
      if (!refused && to === identity) {
        refused = true;
        throw Error("fixture_interruption");
      }
      return rename(from, to);
    };
    await save({ personaPresetId: "gentle_companion" });
    throw Error("expected failure at identity publish");
  } catch (err) {
    assertEqual(err.message, "fixture_interruption", "expected simulated publish failure");
  } finally {
    fs.renameSync = rename;
  }
  assertEqual(readAll(), before, "rollback should preserve all original bytes and remove stages");
  const starterNote = "One line.\nA second thought.\n\nAnother paragraph.";
  assert((await save({ starterNote })).ok, "retry should succeed after rollback");
  assertEqual(current().formDefaults.starterNote, starterNote, "recover the entire multiline setup note");
  assert((await save({ ...current().formDefaults, setupRevision: current().setupRevision, petHobby: "stargazing" })).ok,
    "unrelated edit should succeed");
  assertEqual(current().formDefaults.starterNote, starterNote, "unrelated edit lost a note");
  assertEqual(current().formDefaults.petNickname, "Mo", "nickname roundtrip");
  fs.appendFileSync(identity, "\n    handwritten note\n");
  const edited = readAll();
  assertEqual((await save({})).error, "setup_changed", "stale save must not erase a change");
  assertEqual(readAll(), edited, "stale edit changed files");
  assert((await save({ setupRevision: current().setupRevision })).ok, "reload should permit retry");
  assert(fs.readFileSync(identity, "utf8").endsWith("\n    handwritten note\n"), "keep external indentation");
  fs.appendFileSync(identity, MANAGED_BLOCK_START);
  assertEqual((await save({})).error, "setup_unsafe", "refuse damaged managed block");

  if (process.argv.includes("--links")) {
    const { buildPersonaSnapshot } = require("../persona-snapshot");
    const { buildOfflineRecallResult } = require("../offline-recall");
    const external = path.join(tempRoot, "other-pet");
    const linked = path.join(tempRoot, "linked-pet");
    const alias = path.join(tempRoot, "aliased-pet");
    fs.mkdirSync(external);
    fs.mkdirSync(linked);
    fs.writeFileSync(path.join(external, "IDENTITY.md"), "- Name: OutsideSentinel\n- Favorite color: OutsideSentinel\n");
    fs.symlinkSync(external, alias, "junction");
    fs.linkSync(path.join(external, "IDENTITY.md"), path.join(linked, "IDENTITY.md"));
    for (const workspaceRoot of [alias, linked]) {
      assert(!JSON.stringify(buildPersonaSnapshot({ workspaceRoot })).includes("OutsideSentinel"), "persona alias read");
      const answer = buildOfflineRecallResult({ workspaceRoot, promptText: "What is your name?" });
      assert(answer && !JSON.stringify(answer).includes("OutsideSentinel"), "offline alias read");
      assert(!buildSetupBootstrapSnapshot({ resolvedPaths: { localRoot: workspaceRoot } }).setupRevision, "alias editable");
    }
    fs.unlinkSync(alias);
    console.log("[setup-bootstrap] external junction and hard-link reads refused");
  }
  fs.rmSync(tempRoot, { recursive: true, force: true });
  console.log("[setup-bootstrap] checks passed");
}

if (require.main === module) {
  run().catch((error) => {
    console.error(error.message || String(error));
    process.exit(1);
  });
}

module.exports = {
  run,
};
