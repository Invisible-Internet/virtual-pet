"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const {
  SHELL_WINDOW_TABS,
  buildObservabilityDetail,
  buildObservabilitySnapshot,
  resolveShellWindowTabForAction,
} = require("../shell-observability");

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

function createWorkspace(root, files) {
  fs.mkdirSync(root, { recursive: true });
  for (const fileId of files) {
    fs.writeFileSync(path.join(root, fileId), `# ${fileId}\n`, "utf8");
  }
}

function run() {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "virtual-pet-observability-"));
  const localRoot = path.join(tempRoot, "local");
  createWorkspace(localRoot, ["SOUL.md", "STYLE.md", "IDENTITY.md", "USER.md", "MEMORY.md"]);

  const healthy = buildObservabilitySnapshot({
    capabilitySnapshot: {
      runtimeState: "healthy",
      capabilities: [],
    },
    openclawCapabilityState: {
      state: "healthy",
      reason: "httpConfigured",
    },
    behaviorSnapshot: {
      roamMode: "desktop",
      roamPhase: "rest",
      decisionReason: "desktop_avoidance_active",
      pacingReason: "pacing_rest_window",
      pacingDelayMs: 3200,
      fallbackReason: "none",
      reentryReason: "none",
      monitorAvoidMs: 45000,
      nextDecisionAtMs: 1700000002200,
      windowAvoidanceState: "healthy",
      windowAvoidanceReason: "foreground_window_soft_inspect_only",
      windowAvoidMarginPx: 24,
      foregroundWindowBounds: {
        x: 420,
        y: 180,
        width: 1080,
        height: 760,
      },
      foregroundWindowWindowId: "0xABCD",
      foregroundWindowRevision: 3,
      windowInspectState: "active",
      windowInspectReason: "foreground_window_inspect_bottom_edge_active",
      windowInspectAnchorLane: "bottom_edge",
      windowInspectAnchorPoint: {
        x: 960,
        y: 928,
      },
      windowInspectDwellMs: 2500,
      avoidMaskBounds: {
        x: 396,
        y: 156,
        width: 1128,
        height: 808,
      },
      windowAvoidFallback: "none",
      windowAvoidCooldownEntries: [
        {
          windowId: "0xABCD",
          remainingMs: 92000,
          expiresAtMs: 1700000094000,
          sourceReason: "manual_drag_window_correction",
        },
      ],
      activeAvoidedDisplays: [
        {
          displayId: "1001",
          remainingMs: 18000,
          expiresAtMs: 1700000019000,
          sourceReason: "manual_drag_monitor_correction",
        },
      ],
      lastManualCorrection: {
        fromDisplayId: "1001",
        toDisplayId: "1002",
        recordedAtMs: 1700000001400,
      },
      coreDay: {
        status: "running",
        mode: "wake_preview",
        rate: 60,
        currentRoutineId: "morning_routine",
        currentRoutineLabel: "Morning Routine",
        nextRoutineId: null,
        nextRoutineLabel: null,
        revision: 1,
        semantic: {
          sessionStatus: "running",
          routineId: "morning_routine",
          routineLabel: "Morning Routine",
          activityId: "brush_teeth",
          activityLabel: "Brushing Teeth",
          phaseId: "engaged",
          phaseLabel: "Engaged",
          behaviorId: "brush_teeth_a",
          behaviorLabel: "Brush Teeth - Block A",
          animationId: "Fidget",
          animationLabel: "Fidget (placeholder for Brush Teeth - Block A)",
          targetId: "bathroom_sink_placeholder",
          targetLabel: "Temporary Hygiene Station",
          targetAcquired: true,
          stationActive: true,
          overlayId: "hygieneStationPlaceholder",
          presentationNote: "placeholder hygiene presentation",
          semanticElapsedMs: 90000,
          semanticTargetMs: 180000,
          completedLoops: 1,
          requiredLoops: 3,
          previewTimePaused: true,
          nextLabel: "Rising / Get Up",
        },
      },
    },
    memorySnapshot: {
      requestedAdapterMode: "obsidian",
      activeAdapterMode: "obsidian",
      fallbackReason: "none",
      lastOfflineRecall: {
        ts: 1700000000999,
        recallType: "identity_name",
        degradedReason: "none",
        evidenceTags: ["identity.name"],
      },
      lastOfflinePersonaReply: {
        ts: 1700000001222,
        intent: "smalltalk",
        personaState: "ready",
        personaReason: "none",
        personaMode: "gentle_companion",
        selectionHash: "abc12345",
        styleProfile: {
          warmth: "high",
          playfulness: "low",
          curiosity: "high",
          openerStyle: "warm_reflective",
          closerStyle: "supportive_note",
          emojiPolicy: "none",
        },
      },
      lastPersonaSnapshot: {
        builtAt: 1700000001333,
        schemaVersion: "vp-persona-snapshot-v1",
        state: "ready",
        degradedReason: "none",
        derivedFrom: ["SOUL.md", "STYLE.md", "IDENTITY.md", "USER.md", "MEMORY.md"],
        fieldCount: 8,
        fieldKeys: [
          "pet_name",
          "pet_pronouns",
        ],
      },
      lastPersonaExport: {
        ts: 1700000001666,
        mode: "online_dialog",
        schemaVersion: "vp-persona-export-v1",
        snapshotVersion: "vp-persona-snapshot-v1",
        state: "ready",
        degradedReason: "none",
        summary: "Persona ready for Nori.",
        fieldCount: 2,
        byteSize: 480,
        highlightCount: 1,
        facts: [
          {
            key: "pet_name",
            value: "Nori",
            provenanceTag: "IDENTITY.md:Name",
          },
          {
            key: "pet_pronouns",
            value: "she/her",
            provenanceTag: "IDENTITY.md:Pronouns",
          },
        ],
      },
      lastProactivePolicy: {
        ts: 1700000001777,
        proactiveState: "suppressed",
        lastAttemptReason: "suppressed_dialog_open",
        suppressionReason: "suppressed_dialog_open",
        backoffTier: 2,
        cooldownMs: 720000,
        cooldownRemainingMs: 210000,
        nextEligibleAt: 1700000211777,
        repeatGuardWindowMs: 1800000,
        lastOpenerHash: "def67890",
        awaitingUserEngagement: true,
      },
    },
    settingsSummary: {
      profile: {
        mode: "isolated",
        root: localRoot,
        settingsOverridePath: path.join(localRoot, "settings", "settings.json"),
        logsRoot: path.join(localRoot, "logs"),
        acceptanceArtifactsRoot: path.join(localRoot, "acceptance"),
      },
      memory: {
        enabled: true,
        adapterMode: "obsidian",
        writeLegacyJsonl: false,
      },
      openclaw: {
        enabled: true,
        transport: "http",
        mode: "online",
        agentId: "main",
        baseUrl: "http://127.0.0.1:18789/bridge/dialog",
        authTokenConfigured: false,
      },
      paths: {
        localWorkspaceRoot: localRoot,
        openClawWorkspaceRoot: null,
        obsidianVaultRoot: "W:\\AI\\OpenClaw\\Memory\\Vault",
      },
    },
    settingsSourceMap: {
      baseConfig: "config/settings.json",
      localConfig: "config/settings.local.json",
      "paths.localWorkspaceRoot": "env",
    },
    settingsFiles: {
      baseConfigPath: "config/settings.json",
      localConfigPath: "config/settings.local.json",
    },
    validationWarnings: [],
    validationErrors: [],
    resolvedPaths: {
      localRoot,
      openClawRoot: null,
      obsidianRoot: "W:\\AI\\OpenClaw\\Memory\\Vault",
    },
    trayAvailable: true,
  });

  assertEqual(healthy.overview.runtimeState, "healthy", "healthy snapshot runtime state mismatch");
  assertEqual(healthy.rows.bridge.state, "healthy", "bridge row should be healthy");
  assertEqual(healthy.rows.memory.state, "healthy", "memory row should be healthy");
  assertEqual(healthy.rows.behavior.state, "healthy", "behavior row should be healthy");
  assertEqual(
    healthy.rows.behavior.avoidCount,
    1,
    "behavior row should include one active avoided display"
  );
  assertEqual(
    healthy.rows.behavior.coreDayStatus,
    "running",
    "behavior row should expose the active Core Day preview status"
  );
  assertEqual(
    healthy.rows.behavior.coreDayCurrentRoutineLabel,
    "Morning Routine",
    "behavior row should expose the active Core Day routine"
  );
  assertEqual(
    healthy.rows.behavior.coreDaySemantic.activityLabel,
    "Brushing Teeth",
    "behavior normalization should preserve the semantic Activity"
  );
  assertEqual(
    healthy.rows.behavior.coreDaySemantic.previewTimePaused,
    true,
    "behavior normalization should preserve the preview presentation fence"
  );
  assertEqual(
    healthy.rows.behavior.coreDaySemantic.animationLabel,
    "Fidget (placeholder for Brush Teeth - Block A)",
    "behavior normalization should preserve honest placeholder Animation copy"
  );
  assertEqual(
    healthy.rows.behavior.coreDaySemantic.stationActive,
    true,
    "behavior normalization should preserve active station lifecycle"
  );
  const dressingObservability = buildObservabilitySnapshot({
    behaviorSnapshot: {
      roamMode: "zone",
      coreDay: {
        status: "running",
        mode: "morning_dress_preview",
        semantic: {
          sessionStatus: "running",
          activityId: "get_dressed",
          activityLabel: "Getting Dressed",
          outfitChangeState: "placeholder_only",
          clothingPixelsChanged: false,
          persistence: "none",
          fromOutfitLabel: "Sleepwear",
          toOutfitLabel: "Core Day Outfit",
        },
      },
    },
  });
  assertEqual(
    dressingObservability.rows.behavior.coreDaySemantic.outfitChangeState,
    "placeholder_only",
    "behavior normalization should preserve the no-real-outfit boundary"
  );
  const fullDayObservability = buildObservabilitySnapshot({
    behaviorSnapshot: {
      roamMode: "zone",
      coreDay: {
        status: "running",
        mode: "full_day_skeleton_preview",
        rate: 60,
        currentRoutineId: "lunch",
        currentRoutineLabel: "Lunch",
        nextRoutineId: "afternoon_hobby_rest",
        nextRoutineLabel: "Afternoon Hobby/Rest",
        anchorNumber: 4,
        anchorCount: 9,
        anchorPositionLabel: "Anchor 4/9",
        anchorAdvanceReason: "preview anchor advance",
        semantic: {
          sessionStatus: "running",
          routineId: "lunch",
          routineLabel: "Lunch",
          activityId: "eat_lunch",
          activityLabel: "Eat Lunch",
          phaseId: "eating",
          phaseLabel: "Eating",
          behaviorId: "eat_lunch",
          behaviorLabel: "Eat Lunch",
          animationId: "Sit",
          animationLabel: "Sit (placeholder for Eat Lunch)",
          mealVariant: "lunch",
          anchorNumber: 4,
          anchorCount: 9,
          heldCondition: "routine_boundary",
          confirmationFenceComplete: true,
          nextLabel: "Afternoon Hobby/Rest / Resting",
        },
      },
    },
  });
  assertEqual(fullDayObservability.rows.behavior.coreDayAnchorNumber, 4, "observability should preserve Anchor N/9");
  assertEqual(fullDayObservability.rows.behavior.coreDayAnchorCount, 9, "observability should preserve the anchor count");
  assertEqual(
    fullDayObservability.rows.behavior.coreDayAnchorAdvanceReason,
    "preview anchor advance",
    "observability should preserve scheduler-owned preview jumps"
  );
  assertEqual(
    fullDayObservability.rows.behavior.coreDaySemantic.mealVariant,
    "lunch",
    "observability should preserve shared meal variant identity"
  );
  assertEqual(
    fullDayObservability.rows.behavior.coreDaySemantic.heldCondition,
    "routine_boundary",
    "observability should preserve sustained Routine ownership"
  );
  assertEqual(
    dressingObservability.rows.behavior.coreDaySemantic.clothingPixelsChanged,
    false,
    "behavior normalization should preserve unchanged clothing pixels"
  );
  assertEqual(
    dressingObservability.rows.behavior.coreDaySemantic.persistence,
    "none",
    "behavior normalization should preserve zero wardrobe persistence"
  );
  assertEqual(
    healthy.rows.memory.lastOfflineRecall?.recallType,
    "identity_name",
    "memory row should include normalized last recall type"
  );
  assertEqual(
    healthy.rows.memory.lastPersonaSnapshot?.schemaVersion,
    "vp-persona-snapshot-v1",
    "memory row should include normalized persona snapshot summary"
  );
  assertEqual(
    healthy.rows.memory.lastPersonaExport?.mode,
    "online_dialog",
    "memory row should include normalized persona export metadata"
  );
  assertEqual(
    healthy.rows.canonicalFiles.localWorkspace.readableCount,
    5,
    "local canonical files should be readable"
  );
  assert(
    healthy.rows.paths.activeLayers.includes("env"),
    "paths row should include env as an active layer"
  );
  assertEqual(healthy.rows.paths.profileMode, "isolated", "paths row should expose profile mode");
  assertEqual(healthy.rows.paths.profileRoot, localRoot, "paths row should expose profile root");
  assert(
    healthy.rows.paths.logsRoot === path.join(localRoot, "logs") &&
      healthy.rows.paths.acceptanceArtifactsRoot === path.join(localRoot, "acceptance"),
    "paths row should expose isolated log and acceptance roots"
  );
  const memoryDetail = buildObservabilityDetail({
    snapshot: healthy,
    subjectId: "memory",
    settingsSourceMap: {},
  });
  assert(
    memoryDetail.provenance.some(
      (entry) => entry.label === "Last Recall Type" && entry.value === "identity name"
    ),
    "memory detail should include last recall provenance"
  );
  assert(
    memoryDetail.provenance.some(
      (entry) => entry.label === "Last Persona Export Mode" && entry.value === "online dialog"
    ),
    "memory detail should include persona export mode provenance"
  );
  assert(
    memoryDetail.provenance.some(
      (entry) => entry.label === "Last Offline Persona Intent" && entry.value === "smalltalk"
    ),
    "memory detail should include offline persona intent provenance"
  );
  assert(
    memoryDetail.provenance.some(
      (entry) => entry.label === "Last Proactive Reason" && entry.value === "suppressed dialog open"
    ),
    "memory detail should include proactive reason provenance"
  );
  assert(
    memoryDetail.provenance.some(
      (entry) =>
        entry.label === "Next Proactive Eligible In" &&
        typeof entry.value === "string" &&
        entry.value.length > 0
    ),
    "memory detail should include proactive countdown provenance"
  );
  const behaviorDetail = buildObservabilityDetail({
    snapshot: healthy,
    subjectId: "behavior",
    settingsSourceMap: {},
  });
  assertEqual(
    behaviorDetail.subject.label,
    "Developer details for Behavior",
    "behavior diagnostics should use an unambiguous developer heading"
  );
  assert(
    behaviorDetail.provenance.some(
      (entry) =>
        entry.label === "Decision Reason" && entry.value === "desktop avoidance active"
    ),
    "behavior detail should include decision reason provenance"
  );
  assert(
    behaviorDetail.provenance.some(
      (entry) => entry.label === "Display 1001"
    ),
    "behavior detail should include avoided display provenance"
  );
  assert(
    behaviorDetail.provenance.some(
      (entry) =>
        entry.label === "Window Avoidance Reason" &&
        entry.value === "foreground window soft inspect only"
    ),
    "behavior detail should include window avoidance reason provenance"
  );
  assert(
    behaviorDetail.provenance.some(
      (entry) =>
        entry.label === "Window Inspect Reason" &&
        entry.value === "foreground window inspect bottom edge active"
    ),
    "behavior detail should include window inspect reason provenance"
  );
  assert(
    behaviorDetail.provenance.some(
      (entry) => entry.label === "Window 0xABCD"
    ),
    "behavior detail should include window cooldown provenance"
  );
  assert(
    !behaviorDetail.provenance.some((entry) => entry.label === "Core Day"),
    "developer behavior detail should not duplicate the primary Core Day Now authority"
  );

  const personaSnapshotDegraded = buildObservabilitySnapshot({
    capabilitySnapshot: {
      runtimeState: "degraded",
      capabilities: [],
    },
    openclawCapabilityState: {
      state: "healthy",
      reason: "requestSuccess",
    },
    behaviorSnapshot: {
      roamMode: "desktop",
      roamPhase: "rest",
      decisionReason: "desktop_nominal",
      pacingReason: "pacing_rest_window",
      pacingDelayMs: 2800,
      fallbackReason: "none",
      reentryReason: "none",
      monitorAvoidMs: 45000,
      nextDecisionAtMs: 1700000003000,
      activeAvoidedDisplays: [],
    },
    memorySnapshot: {
      requestedAdapterMode: "obsidian",
      activeAdapterMode: "obsidian",
      fallbackReason: "none",
      lastPersonaSnapshot: {
        builtAt: 1700000002000,
        schemaVersion: "vp-persona-snapshot-v1",
        state: "degraded",
        degradedReason: "canonical_missing",
        derivedFrom: ["STYLE.md", "MEMORY.md"],
        fieldCount: 2,
        fieldKeys: ["tone_keywords"],
      },
    },
    settingsSummary: {
      memory: {
        enabled: true,
        adapterMode: "obsidian",
        writeLegacyJsonl: false,
      },
      openclaw: {
        enabled: true,
        transport: "http",
        mode: "online",
        agentId: "main",
        baseUrl: "http://127.0.0.1:18789/bridge/dialog",
        authTokenConfigured: false,
      },
      paths: {
        localWorkspaceRoot: localRoot,
        openClawWorkspaceRoot: null,
        obsidianVaultRoot: "W:\\AI\\OpenClaw\\Memory\\Vault",
      },
    },
    settingsSourceMap: {
      baseConfig: "config/settings.json",
    },
    settingsFiles: {
      baseConfigPath: "config/settings.json",
    },
    validationWarnings: [],
    validationErrors: [],
    resolvedPaths: {
      localRoot,
      openClawRoot: null,
      obsidianRoot: "W:\\AI\\OpenClaw\\Memory\\Vault",
    },
    trayAvailable: true,
  });
  assertEqual(
    personaSnapshotDegraded.rows.memory.state,
    "degraded",
    "memory row should degrade when persona snapshot is degraded"
  );
  assertEqual(
    personaSnapshotDegraded.rows.memory.reason,
    "persona_snapshot_canonical_missing",
    "memory row reason should include persona degraded reason"
  );

  const degraded = buildObservabilitySnapshot({
    capabilitySnapshot: {
      runtimeState: "degraded",
      capabilities: [],
    },
    openclawCapabilityState: {
      state: "failed",
      reason: "startupError",
    },
    behaviorSnapshot: {
      roamMode: "desktop",
      roamPhase: "rest",
      decisionReason: "avoidance_exhausted_fallback",
      pacingReason: "pacing_retry_window",
      pacingDelayMs: 4200,
      fallbackReason: "avoidance_exhausted_fallback",
      reentryReason: "none",
      monitorAvoidMs: 45000,
      nextDecisionAtMs: 1700000004200,
      windowAvoidanceState: "healthy",
      windowAvoidanceReason: "foreground_window_soft_inspect_only",
      windowAvoidMarginPx: 24,
      foregroundWindowBounds: null,
      foregroundWindowWindowId: null,
      foregroundWindowRevision: 0,
      windowInspectState: "idle",
      windowInspectReason: "none",
      windowInspectAnchorLane: "none",
      windowInspectAnchorPoint: null,
      windowInspectDwellMs: 2500,
      avoidMaskBounds: null,
      windowAvoidFallback: "none",
      windowAvoidCooldownEntries: [],
      activeAvoidedDisplays: [
        {
          displayId: "1001",
          remainingMs: 2000,
          expiresAtMs: 1700000005000,
          sourceReason: "manual_drag_monitor_correction",
        },
        {
          displayId: "1002",
          remainingMs: 2100,
          expiresAtMs: 1700000005100,
          sourceReason: "manual_fling_monitor_correction",
        },
      ],
    },
    memorySnapshot: {
      requestedAdapterMode: "obsidian",
      activeAdapterMode: "local",
      fallbackReason: "startup_failed",
    },
    settingsSummary: {
      memory: {
        enabled: true,
        adapterMode: "obsidian",
        writeLegacyJsonl: true,
      },
      openclaw: {
        enabled: true,
        transport: "http",
        mode: "offline",
        agentId: "main",
        baseUrl: "http://127.0.0.1:18789/bridge/dialog",
        authTokenConfigured: false,
      },
      paths: {
        localWorkspaceRoot: localRoot,
        openClawWorkspaceRoot: path.join(tempRoot, "missing-openclaw"),
        obsidianVaultRoot: "W:\\AI\\OpenClaw\\Memory\\Vault",
      },
    },
    settingsSourceMap: {
      baseConfig: "config/settings.json",
    },
    settingsFiles: {
      baseConfigPath: "config/settings.json",
    },
    validationWarnings: ["[settings] OpenClaw workspace root does not exist yet; runtime will stay non-destructive."],
    validationErrors: [],
    resolvedPaths: {
      localRoot,
      openClawRoot: path.join(tempRoot, "missing-openclaw"),
      obsidianRoot: "W:\\AI\\OpenClaw\\Memory\\Vault",
    },
    trayAvailable: false,
  });

  assertEqual(degraded.overview.runtimeState, "degraded", "degraded snapshot runtime state mismatch");
  assertEqual(degraded.rows.bridge.state, "failed", "failed bridge should surface");
  assertEqual(degraded.rows.provider.state, "degraded", "provider row should degrade when bridge fails");
  assertEqual(degraded.rows.memory.state, "degraded", "memory fallback should degrade");
  assertEqual(
    degraded.rows.behavior.state,
    "degraded",
    "behavior row should degrade when fallback is active"
  );
  assertEqual(
    degraded.rows.behavior.reason,
    "avoidance_exhausted_fallback",
    "behavior degraded reason should surface fallback"
  );
  assertEqual(
    degraded.rows.validation.state,
    "degraded",
    "validation warnings should degrade the validation row"
  );
  assertEqual(
    degraded.rows.paths.state,
    "degraded",
    "path warnings should degrade the paths row"
  );

  const windowDegraded = buildObservabilitySnapshot({
    capabilitySnapshot: {
      runtimeState: "degraded",
      capabilities: [],
    },
    openclawCapabilityState: {
      state: "healthy",
      reason: "requestSuccess",
    },
    behaviorSnapshot: {
      roamMode: "desktop",
      roamPhase: "rest",
      decisionReason: "foreground_window_nominal",
      pacingReason: "pacing_rest_window",
      pacingDelayMs: 3200,
      fallbackReason: "none",
      reentryReason: "none",
      monitorAvoidMs: 45000,
      nextDecisionAtMs: 1700000005200,
      windowAvoidanceState: "degraded",
      windowAvoidanceReason: "foreground_window_query_failed",
      windowAvoidMarginPx: 24,
      foregroundWindowBounds: null,
      foregroundWindowWindowId: null,
      foregroundWindowRevision: 0,
      windowInspectState: "idle",
      windowInspectReason: "none",
      windowInspectAnchorLane: "none",
      windowInspectAnchorPoint: null,
      windowInspectDwellMs: 2500,
      avoidMaskBounds: null,
      windowAvoidFallback: "none",
      windowAvoidCooldownEntries: [],
      activeAvoidedDisplays: [],
    },
    memorySnapshot: {
      requestedAdapterMode: "obsidian",
      activeAdapterMode: "obsidian",
      fallbackReason: "none",
    },
    settingsSummary: {
      memory: {
        enabled: true,
        adapterMode: "obsidian",
        writeLegacyJsonl: false,
      },
      openclaw: {
        enabled: true,
        transport: "http",
        mode: "online",
        agentId: "main",
        baseUrl: "http://127.0.0.1:18789/bridge/dialog",
        authTokenConfigured: false,
      },
      paths: {
        localWorkspaceRoot: localRoot,
        openClawWorkspaceRoot: null,
        obsidianVaultRoot: "W:\\AI\\OpenClaw\\Memory\\Vault",
      },
    },
    settingsSourceMap: {
      baseConfig: "config/settings.json",
    },
    settingsFiles: {
      baseConfigPath: "config/settings.json",
    },
    validationWarnings: [],
    validationErrors: [],
    resolvedPaths: {
      localRoot,
      openClawRoot: null,
      obsidianRoot: "W:\\AI\\OpenClaw\\Memory\\Vault",
    },
    trayAvailable: true,
  });
  assertEqual(
    windowDegraded.rows.behavior.state,
    "degraded",
    "behavior row should degrade when foreground-window provider is degraded"
  );
  assertEqual(
    windowDegraded.rows.behavior.reason,
    "foreground_window_query_failed",
    "behavior row should surface foreground-window degraded reason"
  );

  const disabled = buildObservabilitySnapshot({
    capabilitySnapshot: {
      runtimeState: "degraded",
      capabilities: [],
    },
    openclawCapabilityState: {
      state: "healthy",
      reason: "requestSuccess",
    },
    behaviorSnapshot: {
      roamMode: "zone",
      roamPhase: "idle",
      decisionReason: "none",
      pacingReason: "none",
      pacingDelayMs: 0,
      fallbackReason: "none",
      reentryReason: "none",
      monitorAvoidMs: 45000,
      nextDecisionAtMs: 0,
      activeAvoidedDisplays: [],
    },
    memorySnapshot: {
      requestedAdapterMode: "obsidian",
      activeAdapterMode: "obsidian",
      fallbackReason: "none",
    },
    settingsSummary: {
      memory: {
        enabled: true,
        adapterMode: "obsidian",
        writeLegacyJsonl: false,
      },
      openclaw: {
        enabled: false,
        transport: "ws",
        mode: "online",
        agentId: "main",
        baseUrl: "ws://127.0.0.1:18789",
        authTokenConfigured: false,
      },
      paths: {
        localWorkspaceRoot: localRoot,
        openClawWorkspaceRoot: null,
        obsidianVaultRoot: "W:\\AI\\OpenClaw\\Memory\\Vault",
      },
    },
    settingsSourceMap: {
      baseConfig: "config/settings.json",
    },
    settingsFiles: {
      baseConfigPath: "config/settings.json",
    },
    validationWarnings: [],
    validationErrors: [],
    resolvedPaths: {
      localRoot,
      openClawRoot: null,
      obsidianRoot: "W:\\AI\\OpenClaw\\Memory\\Vault",
    },
    trayAvailable: true,
  });
  assertEqual(disabled.rows.bridge.state, "disabled", "bridge row should disable when openclaw is disabled");
  assertEqual(disabled.rows.bridge.mode, "offline", "disabled bridge should always report offline mode");
  assertEqual(
    disabled.rows.behavior.state,
    "disabled",
    "behavior row should disable outside desktop roam mode"
  );

  assertEqual(
    resolveShellWindowTabForAction("open-inventory", SHELL_WINDOW_TABS.status),
    SHELL_WINDOW_TABS.inventory,
    "inventory action should route to inventory tab"
  );
  assertEqual(
    resolveShellWindowTabForAction("open-status", SHELL_WINDOW_TABS.inventory),
    SHELL_WINDOW_TABS.status,
    "status action should route to status tab"
  );
  assertEqual(
    resolveShellWindowTabForAction("open-setup", SHELL_WINDOW_TABS.inventory),
    SHELL_WINDOW_TABS.setup,
    "setup action should route to setup tab"
  );
  assertEqual(
    resolveShellWindowTabForAction("open-settings", SHELL_WINDOW_TABS.inventory),
    SHELL_WINDOW_TABS.settings,
    "settings action should route to settings tab"
  );

  fs.rmSync(tempRoot, { recursive: true, force: true });
  console.log("[shell-observability] checks passed");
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
