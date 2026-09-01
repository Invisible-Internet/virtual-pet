"use strict";

const { createStateRuntime } = require("../state-runtime");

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

function assertIncludes(value, expectedPart, message) {
  if (typeof value !== "string" || !value.includes(expectedPart)) {
    throw new Error(`${message} (expected to include "${expectedPart}")`);
  }
}

function createClock(startMs = 1000) {
  let nowMs = startMs;
  return {
    now() {
      return nowMs;
    },
    advance(deltaMs) {
      nowMs += deltaMs;
      return nowMs;
    },
  };
}

function createRuntime(clock) {
  return createStateRuntime({
    now: () => clock.now(),
    availableClipIds: [
      "IdleReady",
      "Walk",
      "Run",
      "Jump",
      "RunningJump",
      "Roll",
      "Grabbed",
      "Pace",
      "Sleep",
      "Fidget",
      "Sit",
      "Stand",
      "GetUp",
    ],
    scheduleTimeout: () => null,
    clearScheduledTimeout: () => {},
  });
}

function testStartupState() {
  const clock = createClock(1000);
  const runtime = createRuntime(clock);
  const snapshot = runtime.start();

  assertEqual(snapshot.currentState, "Idle", "startup state should be Idle");
  assertEqual(snapshot.visual.clip, "IdleReady", "Idle visual clip mismatch");
  assert(snapshot.visualFallbackUsed === false, "Idle should not start in fallback mode");
}

function testReadingState() {
  const clock = createClock(2000);
  const runtime = createRuntime(clock);
  runtime.start();

  const snapshot = runtime.activateState("Reading", {
    source: "manual",
    reason: "check-script",
    context: {
      title: "FreshRSS release notes",
      sourceLabel: "FreshRSS",
      itemType: "rss article",
    },
  });
  const readingDescription = runtime.describeReading();

  assertEqual(snapshot.currentState, "Reading", "Reading should become active");
  assertEqual(snapshot.visual.clip, "IdleReady", "Reading clip mismatch");
  assertEqual(snapshot.visual.overlay, "book", "Reading overlay mismatch");
  assert(snapshot.visualFallbackUsed === false, "Reading should not need fallback with valid resources");
  assertIncludes(
    readingDescription.text,
    "FreshRSS release notes",
    "Reading description should include the reading title"
  );
}

function testManualReadingDurationOverride() {
  const clock = createClock(2400);
  const runtime = createRuntime(clock);
  runtime.start();

  let snapshot = runtime.activateState("Reading", {
    source: "manual",
    reason: "manual-duration-check",
    durationMs: 900,
    onCompleteStateId: "Idle",
    context: {
      title: "The Pragmatic Programmer",
      sourceLabel: "local library",
    },
  });
  assertEqual(snapshot.currentState, "Reading", "manual reading should start as Reading");

  clock.advance(899);
  snapshot = runtime.tick(clock.now());
  assertEqual(snapshot.currentState, "Reading", "manual reading should remain active before expiry");

  clock.advance(1);
  snapshot = runtime.tick(clock.now());
  assertEqual(snapshot.currentState, "Idle", "manual reading should return to Idle after expiry");
}

function testPoolPlayPhases() {
  const clock = createClock(3000);
  const runtime = createRuntime(clock);
  runtime.start();

  let snapshot = runtime.activateState("PoolPlay", {
    source: "manual",
    reason: "check-script",
  });
  assertEqual(snapshot.phase, "enter", "PoolPlay should start at enter");
  assertEqual(snapshot.visual.clip, "Jump", "PoolPlay enter clip mismatch");

  clock.advance(450);
  snapshot = runtime.tick(clock.now());
  assertEqual(snapshot.phase, "loop", "PoolPlay should advance to loop");
  assertEqual(snapshot.visual.overlay, "poolRing", "PoolPlay loop overlay mismatch");

  clock.advance(1200);
  snapshot = runtime.tick(clock.now());
  assertEqual(snapshot.phase, "exit", "PoolPlay should advance to exit");

  clock.advance(450);
  snapshot = runtime.tick(clock.now());
  assertEqual(snapshot.phase, "recover", "PoolPlay should advance to recover");

  clock.advance(650);
  snapshot = runtime.tick(clock.now());
  assertEqual(snapshot.currentState, "Idle", "PoolPlay should resolve back to Idle");
}

function testMissingVisualFallbackAndNarrationFallback() {
  const clock = createClock(4000);
  const runtime = createRuntime(clock);
  runtime.start();

  const snapshot = runtime.simulateMissingVisualFallback();
  const readingDescription = runtime.describeReading();

  assertEqual(snapshot.currentState, "Reading", "Fallback simulation should still target Reading");
  assert(snapshot.visualFallbackUsed === true, "Fallback simulation should mark visualFallbackUsed");
  assertEqual(snapshot.visual.clip, "IdleReady", "Fallback simulation should resolve to IdleReady");
  assert(
    Array.isArray(snapshot.fallbackReasons) &&
      snapshot.fallbackReasons.includes("clip:MissingClip"),
    "Fallback simulation should report missing clip"
  );
  assert(readingDescription.fallbackUsed === true, "Missing reading context should use fallback narration");
  assertIncludes(
    readingDescription.text,
    "do not have the title handy",
    "Reading fallback narration mismatch"
  );
}

function testMusicState() {
  const clock = createClock(5000);
  const runtime = createRuntime(clock);
  runtime.start();

  const snapshot = runtime.applyMusicState({
    suggestedState: "MusicChill",
    title: "Night Drive",
    artist: "Primea FM",
    album: "Sample Rotation",
    outputRoute: "speaker",
    outputDeviceName: "Desktop Speakers",
    outputDeviceType: "computer",
  });
  const activityDescription = runtime.describeActivity();

  assertEqual(snapshot.currentState, "MusicChill", "Music state should resolve to MusicChill");
  assertEqual(snapshot.visual.overlay, "speaker", "Music state overlay mismatch");
  assertIncludes(
    activityDescription.text,
    "Night Drive",
    "Music description should include the active track"
  );
}

function testMusicStateUnknownRouteFallback() {
  const clock = createClock(5500);
  const runtime = createRuntime(clock);
  runtime.start();

  const snapshot = runtime.applyMusicState({
    suggestedState: "MusicChill",
    title: "Indie Rokkers",
    artist: "MGMT",
    album: "Time to Pretend",
    outputRoute: "unknown",
    outputDeviceName: "unknown_device",
    outputDeviceType: "unknown",
  });

  assertEqual(snapshot.visual.overlay, "musicNote", "Unknown route should use generic music overlay");
}

function testMusicStateWithoutArtistUsesTitle() {
  const clock = createClock(5750);
  const runtime = createRuntime(clock);
  runtime.start();

  const snapshot = runtime.applyMusicState({
    suggestedState: "MusicChill",
    title: "Lo-fi Coding Stream",
    artist: "",
    sourceAppLabel: "Google Chrome",
    outputRoute: "speaker",
    outputDeviceName: "Speakers (Realtek(R) Audio)",
    outputDeviceType: "speaker",
  });
  const activityDescription = runtime.describeActivity();

  assertEqual(snapshot.visual.overlay, "speaker", "Speaker route should remain speaker");
  assertIncludes(
    activityDescription.text,
    "Lo-fi Coding Stream",
    "Music description should still include title when artist is missing"
  );
}

function testMusicStateRespectsHigherPriorityState() {
  const clock = createClock(5900);
  const runtime = createRuntime(clock);
  runtime.start();
  runtime.activateState("Reading", {
    source: "manual",
    reason: "priority-check",
    context: {
      title: "The Pragmatic Programmer",
      sourceLabel: "local library",
    },
  });

  const snapshot = runtime.applyMusicState({
    suggestedState: "MusicChill",
    title: "Wolf Like Me",
    artist: "TV On The Radio",
    outputRoute: "speaker",
  });

  assertEqual(snapshot.currentState, "Reading", "Music should not preempt higher-priority Reading");
}

function testMusicDanceDurationOverride() {
  const clock = createClock(5950);
  const runtime = createRuntime(clock);
  runtime.start();

  let snapshot = runtime.applyMusicState({
    suggestedState: "MusicDance",
    title: "Quick Burst",
    artist: "Test Artist",
    durationMs: 1200,
    onCompleteStateId: "Idle",
  });
  assertEqual(snapshot.currentState, "MusicDance", "MusicDance override should become active");

  clock.advance(1199);
  snapshot = runtime.tick(clock.now());
  assertEqual(snapshot.currentState, "MusicDance", "MusicDance should remain before override expiry");

  clock.advance(1);
  snapshot = runtime.tick(clock.now());
  assertEqual(snapshot.currentState, "Idle", "MusicDance should resolve to Idle after override expiry");
}

function testFreshRssReadingState() {
  const clock = createClock(6000);
  const runtime = createRuntime(clock);
  runtime.start();

  let snapshot = runtime.applyFreshRssReading({
    items: [
      {
        source: "FreshRSS releases",
        title: "FreshRSS 1.28.1",
        url: "https://example.invalid/freshrss",
      },
    ],
  });
  const readingDescription = runtime.describeReading();

  assertEqual(snapshot.currentState, "Reading", "FreshRSS reading should resolve to Reading");
  assertEqual(snapshot.visual.overlay, "rssCard", "FreshRSS reading overlay mismatch");
  assertIncludes(
    readingDescription.text,
    "FreshRSS 1.28.1",
    "FreshRSS reading description should include the latest title"
  );

  clock.advance(11999);
  snapshot = runtime.tick(clock.now());
  assertEqual(snapshot.currentState, "Reading", "FreshRSS reading should remain active before expiry");

  clock.advance(1);
  snapshot = runtime.tick(clock.now());
  assertEqual(snapshot.currentState, "Idle", "FreshRSS reading should return to Idle after expiry");
}

function testMediaWatchModeLaneVisualOverrides() {
  const clock = createClock(6000);
  const runtime = createRuntime(clock);
  runtime.start();

  // 14b: watch dwell entries and focus-hold re-activations carry lane-driven
  // visual overrides (Walk/Run/IdleReady) on top of WatchMode. Re-activating
  // the same state must not reset the clip, and the state must hold while
  // the dwell duration is alive.
  let snapshot = runtime.activateState("WatchMode", {
    source: "media",
    reason: "media_playing_video_watch_mode",
    durationMs: 30000,
    visualOverrides: {
      clip: "Walk",
      direction: "Left",
    },
  });
  assertEqual(snapshot.currentState, "WatchMode", "media watch mode should activate");
  assertEqual(snapshot.visual.clip, "Walk", "patrol lane clip should apply to WatchMode");
  assertEqual(snapshot.visual.direction, "Left", "patrol lane direction should apply to WatchMode");

  clock.advance(2000);
  snapshot = runtime.tick(clock.now());
  assertEqual(snapshot.currentState, "WatchMode", "watch mode should hold well before expiry");
  assertEqual(snapshot.visual.clip, "Walk", "walk clip should survive ticks within the dwell");

  // Focus-hold extension re-activates the same state with the next lane clip.
  snapshot = runtime.activateState("WatchMode", {
    source: "media",
    reason: "media_playing_video_watch_mode",
    durationMs: 12000,
    visualOverrides: {
      clip: "Run",
      direction: "Right",
    },
  });
  assertEqual(snapshot.currentState, "WatchMode", "extended watch dwell should stay in WatchMode");
  assertEqual(snapshot.visual.clip, "Run", "run-bounce lane clip should re-apply on extension");
  assertEqual(snapshot.visual.direction, "Right", "run-bounce lane direction should re-apply on extension");

  // Perch settling after a lane move returns the resting pose.
  snapshot = runtime.activateState("WatchMode", {
    source: "media",
    reason: "media_playing_video_watch_mode",
    durationMs: 12000,
    visualOverrides: {
      clip: "IdleReady",
      direction: "Up",
    },
  });
  assertEqual(snapshot.visual.clip, "IdleReady", "perch lane should settle WatchMode back to IdleReady");
  assertEqual(snapshot.currentState, "WatchMode", "perch lane re-activation should keep WatchMode active");
}

function testBoredLaneHoldUntilReactivated() {
  const clock = createClock(9000);
  const runtime = createRuntime(clock);
  runtime.start();

  // 14b slice-3 regression: lane-owned Bored beats activate with a dwell
  // duration AND holdUntilReactivated. The state timer must NOT force a
  // Bored -> Idle exit mid-beat (the churn bug: Bored -> Idle -> Bored ...),
  // while the frozen per-beat visual must survive ticks.
  let snapshot = runtime.activateState("Bored", {
    source: "media",
    reason: "media_watch_bored",
    durationMs: 3000,
    holdUntilReactivated: true,
    visualOverrides: {
      clip: "Fidget",
      direction: "Down",
    },
  });
  assertEqual(snapshot.currentState, "Bored", "bored beat should activate");
  assertEqual(snapshot.visual.clip, "Fidget", "fidget clip should apply to Bored");

  // Well past the beat dwell — hold must keep the state parked.
  clock.advance(5000);
  snapshot = runtime.tick(clock.now());
  assertEqual(snapshot.currentState, "Bored", "holdUntilReactivated must prevent Bored -> Idle expiry (churn regression)");
  assertEqual(snapshot.visual.clip, "Fidget", "bored beat clip should survive ticks");

  // The lane machine re-activates the next beat with a new clip.
  snapshot = runtime.activateState("Bored", {
    source: "media",
    reason: "media_watch_bored",
    durationMs: 4000,
    holdUntilReactivated: true,
    visualOverrides: {
      clip: "Sleep",
      direction: "Down",
      overlay: "sleepZ",
    },
  });
  assertEqual(snapshot.currentState, "Bored", "re-activated bored beat should keep Bored");
  assertEqual(snapshot.visual.clip, "Sleep", "sleep clip should replace the fidget visual on beat change");
  assertEqual(snapshot.visual.overlay, "sleepZ", "sleep overlay should apply on the sleep beat");

  // Non-hold activation of the same state still obeys its duration (exits
  // stay owned by whoever explicitly activates without the hold flag).
  clock.advance(1000);
  snapshot = runtime.activateState("Bored", {
    source: "media",
    reason: "media_watch_bored",
    durationMs: 2000,
  });
  assertEqual(snapshot.currentState, "Bored", "non-held bored activation should activate normally");
  clock.advance(2000);
  snapshot = runtime.tick(clock.now());
  assertEqual(snapshot.currentState, "Idle", "non-held Bored should still expire to the default state");
}

function testBoredClipAvailabilityGate() {
  // 14b slice-3 field-test regression: the "pet stayed on the same idle
  // animation the whole time" symptom. Its root cause was a runtime built
  // from a STALE clip allowlist (the pre-slice 7-state manifest) that
  // silently stripped every placeholder clip (Fidget/Pace/Sleep/Sit/Stand)
  // down to the IdleReady fallback. The override must fall back EXPLICITLY
  // (visualFallbackUsed + fallbackReasons) so the always-on state log can
  // surface it — never silently look like "nothing changed".
  const clock = createClock(12000);
  const staleRuntime = createStateRuntime({
    now: () => clock.now(),
    availableClipIds: [
      "IdleReady",
      "Walk",
      "Run",
      "Jump",
      "RunningJump",
      "Roll",
      "Grabbed",
    ],
    scheduleTimeout: () => null,
    clearScheduledTimeout: () => {},
  });
  staleRuntime.start();
  const stale = staleRuntime.activateState("Bored", {
    source: "media",
    reason: "media_watch_bored",
    visualOverrides: { clip: "Fidget", direction: "Down" },
    holdUntilReactivated: true,
  });
  assertEqual(stale.currentState, "Bored", "stale-allowlist Bored activation should still activate");
  assertEqual(stale.visual.clip, "IdleReady", "unavailable Fidget clip must fall back to IdleReady");
  assert(stale.visualFallbackUsed === true, "stale-allowlist clip override must be flagged as a visual fallback");
  assert(
    Array.isArray(stale.fallbackReasons) &&
      stale.fallbackReasons.includes("clip:Fidget"),
    "stale-allowlist fallback must name the unavailable clip"
  );

  // With the full manifest clip list (the live main.js path), the same
  // override survives untouched — the Bored beat visibly uses its clip.
  const current = createRuntime(createClock(12000));
  current.start();
  const ok = current.activateState("Bored", {
    source: "media",
    reason: "media_watch_bored",
    visualOverrides: { clip: "Fidget", direction: "Down" },
    holdUntilReactivated: true,
  });
  assertEqual(ok.visual.clip, "Fidget", "full-allowlist Fidget clip must survive the availability gate");
  assert(ok.visualFallbackUsed === false, "full-allowlist clip override must not be flagged as a fallback");
}

function testCoreDayWakeUpIsHeldBySemanticBehaviorRevisions() {
  const clock = createClock(13000);
  const runtime = createRuntime(clock);
  runtime.start();

  let snapshot = runtime.activateState("WakeUp", {
    source: "core_day",
    reason: "core_day_behavior_transition",
    holdUntilReactivated: true,
    context: {
      coreDayRoutineId: "morning_routine",
      coreDayLabel: "Morning Routine",
    },
    visualOverrides: { clip: "Fidget", overlay: "sleepZ", direction: "Down" },
  });

  assertEqual(snapshot.currentState, "WakeUp", "Core Day Waking Up presentation should activate");
  assertEqual(snapshot.phase, null, "internal StateRuntime phases must not impersonate Activity Phases");
  assertEqual(snapshot.visual.clip, "Fidget", "Stir Awake should use the Fidget clip");
  assertEqual(snapshot.nextTransitionAtMs, null, "semantic owner should hold the presentation state");
  assertIncludes(
    snapshot.description.doing,
    "Morning Routine",
    "Core Day state description should name the routine"
  );

  clock.advance(6000);
  snapshot = runtime.tick(clock.now());
  assertEqual(snapshot.visual.clip, "Fidget", "clip completion must not advance semantic Behavior");

  snapshot = runtime.activateState("WakeUp", {
    source: "core_day",
    reason: "core_day_behavior_transition",
    holdUntilReactivated: true,
    visualOverrides: { clip: "GetUp", direction: "Down" },
  });
  assertEqual(snapshot.phase, null, "semantic reactivation should remain free of internal phases");
  assertEqual(snapshot.visual.clip, "GetUp", "Rising should explicitly reactivate GetUp");
}

function testMorningBrushUsesHeldHygienePlaceholderPresentation() {
  const clock = createClock(16000);
  const runtime = createRuntime(clock);
  runtime.start();
  const snapshot = runtime.activateState("Hygiene", {
    source: "core_day",
    reason: "core_day_behavior_transition",
    holdUntilReactivated: true,
    context: {
      coreDayActivityLabel: "Brushing Teeth",
      coreDayBehaviorLabel: "Brush Teeth - Block A",
    },
    visualOverrides: {
      clip: "Fidget",
      overlay: "hygieneStationPlaceholder",
      direction: "Down",
      label: "Fidget (placeholder for Brush Teeth - Block A)",
    },
  });

  assertEqual(snapshot.currentState, "Hygiene", "Brushing Teeth should activate the Hygiene state");
  assertEqual(snapshot.phase, null, "Hygiene presentation should not own semantic Phases");
  assertEqual(snapshot.visual.clip, "Fidget", "Hygiene should preserve the Behavior-owned placeholder clip");
  assertEqual(snapshot.visual.overlay, "hygieneStationPlaceholder", "Hygiene should preserve the station vignette");
  assertEqual(snapshot.nextTransitionAtMs, null, "semantic Behavior revisions should hold Hygiene presentation");
}

function testMorningDressUsesHeldWardrobePlaceholderPresentation() {
  const clock = createClock(17000);
  const runtime = createRuntime(clock);
  runtime.start();
  const snapshot = runtime.activateState("Dressing", {
    source: "core_day",
    reason: "core_day_behavior_transition",
    holdUntilReactivated: true,
    context: {
      coreDayActivityLabel: "Getting Dressed",
      coreDayBehaviorLabel: "Change Clothes",
      coreDayOutfitChangeState: "placeholder_only",
      coreDayClothingPixelsChanged: false,
      coreDayPersistence: "none",
    },
    visualOverrides: {
      clip: "Fidget",
      overlay: "wardrobeStationPlaceholder",
      direction: "Down",
      label: "Fidget (placeholder for Change Clothes)",
    },
  });

  assertEqual(snapshot.currentState, "Dressing", "Getting Dressed should activate the Dressing state");
  assertEqual(snapshot.phase, null, "Dressing presentation should not own semantic Phases");
  assertEqual(snapshot.visual.clip, "Fidget", "Dressing should preserve the Behavior-owned placeholder clip");
  assertEqual(snapshot.visual.overlay, "wardrobeStationPlaceholder", "Dressing should preserve the wardrobe vignette");
  assertEqual(snapshot.nextTransitionAtMs, null, "semantic Behavior revisions should hold Dressing presentation");
  assertEqual(snapshot.context.coreDayClothingPixelsChanged, false, "Dressing context should preserve unchanged clothing pixels");
}

function testFullDayMealCueResolvesThroughHeldStateAuthority() {
  const clock = createClock(18000);
  const runtime = createRuntime(clock);
  runtime.start();
  const snapshot = runtime.activateState("Idle", {
    source: "core_day",
    reason: "core_day_behavior_transition",
    holdUntilReactivated: true,
    context: {
      coreDayActivityLabel: "Eat Lunch",
      coreDayPhaseLabel: "Eating",
      coreDayBehaviorLabel: "Eat Lunch",
      coreDayMealVariant: "lunch",
    },
    visualOverrides: {
      clip: "Fidget",
      overlay: "mealActivityPlaceholder",
      direction: "Down",
      label: "Fidget (placeholder for Eat Lunch)",
    },
  });

  assertEqual(snapshot.currentState, "Idle", "meal cue should reuse held Idle presentation");
  assertEqual(snapshot.visual.clip, "Fidget", "meal cue should preserve Behavior-owned clip authority");
  assertEqual(snapshot.visual.overlay, "mealActivityPlaceholder", "meal cue should resolve exactly without fallback");
  assert(snapshot.visualFallbackUsed === false, "first-party meal cue should never fall through state authority");
  assertEqual(snapshot.nextTransitionAtMs, null, "semantic Behavior revisions should hold meal presentation");
}

function run() {
  testStartupState();
  testReadingState();
  testManualReadingDurationOverride();
  testPoolPlayPhases();
  testMissingVisualFallbackAndNarrationFallback();
  testMusicState();
  testMusicStateUnknownRouteFallback();
  testMusicStateWithoutArtistUsesTitle();
  testMusicStateRespectsHigherPriorityState();
  testMusicDanceDurationOverride();
  testFreshRssReadingState();
  testMediaWatchModeLaneVisualOverrides();
  testBoredLaneHoldUntilReactivated();
  testBoredClipAvailabilityGate();
  testCoreDayWakeUpIsHeldBySemanticBehaviorRevisions();
  testMorningBrushUsesHeldHygienePlaceholderPresentation();
  testMorningDressUsesHeldWardrobePlaceholderPresentation();
  testFullDayMealCueResolvesThroughHeldStateAuthority();
  console.log("[state-runtime] checks passed");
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
