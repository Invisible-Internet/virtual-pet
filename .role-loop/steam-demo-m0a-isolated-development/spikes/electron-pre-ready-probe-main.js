"use strict";

const fs = require("fs");
const path = require("path");
const { app } = require("electron");

const EXIT_REFUSED = 41;
const EXIT_BOUNDARY_FAILED = 43;
const PROFILE_SCHEMA = "vp-runtime-profile-probe-v1";
const CREDENTIAL_CANARY_KEYS = Object.freeze([
  "PET_OPENCLAW_AUTH_TOKEN",
  "PET_OPENCLAW_PET_COMMAND_SECRET",
  "OPENAI_API_KEY",
]);

function comparePath(value) {
  return path.resolve(value).replace(/[\\/]+$/, "").toLowerCase();
}

function isContained(root, candidate) {
  const rootKey = comparePath(root);
  const candidateKey = comparePath(candidate);
  return candidateKey === rootKey || candidateKey.startsWith(`${rootKey}${path.sep}`.toLowerCase());
}

function emit(payload) {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}

function refuse(code) {
  emit({ kind: "probe_refused", code, ready: false });
  app.exit(EXIT_REFUSED);
  setTimeout(() => process.exit(EXIT_REFUSED), 250);
}

app.setName("VirtualPetM0AProbe");

const profileRoot = process.env.VP_PROBE_ROOT || "";
const profileParent = process.env.VP_PROBE_PARENT || "";
const profileId = process.env.VP_PROBE_ID || "";
const projectRoot = process.env.VP_PROBE_PROJECT_ROOT || "";

let refusal = null;
if (!path.isAbsolute(profileRoot) || !path.isAbsolute(profileParent) || !path.isAbsolute(projectRoot)) {
  refusal = "invalid_absolute_path";
} else if (!/^[a-z0-9-]{12,80}$/i.test(profileId)) {
  refusal = "invalid_profile_id";
} else if (path.basename(profileRoot).toLowerCase() !== profileId.toLowerCase()) {
  refusal = "profile_id_root_mismatch";
} else if (comparePath(path.dirname(profileRoot)) !== comparePath(profileParent)) {
  refusal = "profile_not_direct_child";
} else if (isContained(projectRoot, profileRoot) || isContained(profileRoot, projectRoot)) {
  refusal = "profile_project_overlap";
} else if (!fs.existsSync(profileParent) || !fs.statSync(profileParent).isDirectory()) {
  refusal = "profile_parent_missing";
} else if (fs.existsSync(profileRoot)) {
  refusal = "profile_root_exists";
}

if (refusal) {
  refuse(refusal);
} else {
  const canonicalParent = fs.realpathSync.native(profileParent);
  if (comparePath(canonicalParent) !== comparePath(profileParent)) {
    refusal = "profile_parent_alias";
    refuse(refusal);
  } else {
    fs.mkdirSync(profileRoot);
    const canonicalRoot = fs.realpathSync.native(profileRoot);
    if (
      comparePath(path.dirname(canonicalRoot)) !== comparePath(canonicalParent) ||
      path.basename(canonicalRoot).toLowerCase() !== profileId.toLowerCase()
    ) {
      refusal = "post_create_canonical_mismatch";
      refuse(refusal);
    } else {
      const markerPath = path.join(canonicalRoot, ".virtual-pet-isolated-profile.json");
      fs.writeFileSync(
        markerPath,
        `${JSON.stringify({ schemaVersion: PROFILE_SCHEMA, profileId, canonicalRoot }, null, 2)}\n`,
        { encoding: "utf8", flag: "wx" }
      );

      const paths = {
        userData: path.join(canonicalRoot, "user-data"),
        sessionData: path.join(canonicalRoot, "session-data"),
        crashDumps: path.join(canonicalRoot, "crash-dumps"),
        logs: path.join(canonicalRoot, "logs"),
      };
      for (const target of Object.values(paths)) {
        fs.mkdirSync(target);
      }

      app.setPath("userData", paths.userData);
      app.setPath("sessionData", paths.sessionData);
      app.setPath("crashDumps", paths.crashDumps);
      app.setAppLogsPath(paths.logs);

      const receivedCredentialKeys = CREDENTIAL_CANARY_KEYS.filter((key) =>
        Object.prototype.hasOwnProperty.call(process.env, key)
      );

      app.whenReady().then(() => {
        const boundPaths = {
          userData: app.getPath("userData"),
          sessionData: app.getPath("sessionData"),
          crashDumps: app.getPath("crashDumps"),
          logs: app.getPath("logs"),
        };
        const everyPathContained = Object.values(boundPaths).every((target) =>
          isContained(canonicalRoot, target)
        );
        const report = {
          schemaVersion: PROFILE_SCHEMA,
          ready: true,
          profileId,
          canonicalRoot,
          boundPaths,
          everyPathContained,
          receivedCredentialKeys,
          pid: process.pid,
        };
        fs.writeFileSync(
          path.join(canonicalRoot, "bound-path-report.json"),
          `${JSON.stringify(report, null, 2)}\n`,
          "utf8"
        );
        emit({
          kind: "probe_ready",
          ready: true,
          profileId,
          canonicalRoot,
          everyPathContained,
          receivedCredentialKeyCount: receivedCredentialKeys.length,
        });
        app.exit(everyPathContained && receivedCredentialKeys.length === 0 ? 0 : EXIT_BOUNDARY_FAILED);
      });
    }
  }
}
