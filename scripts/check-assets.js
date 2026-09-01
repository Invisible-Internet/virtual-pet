"use strict";

const fs = require("fs");
const path = require("path");

const PROJECT_ROOT = path.join(__dirname, "..");
const CHARACTERS_ROOT = path.join(PROJECT_ROOT, "assets", "characters");
const HYGIENE_PLACEHOLDER_PATH = path.join(
  PROJECT_ROOT,
  "assets",
  "overlays",
  "hygiene-station-placeholder.svg"
);
const WARDROBE_PLACEHOLDER_PATH = path.join(
  PROJECT_ROOT,
  "assets",
  "overlays",
  "wardrobe-station-placeholder.svg"
);
const MEAL_PLACEHOLDER_PATH = path.join(
  PROJECT_ROOT,
  "assets",
  "overlays",
  "meal-activity-placeholder.svg"
);
const REQUIRED_DIRECTIONS = Object.freeze([
  "Down",
  "DownRight",
  "Right",
  "UpRight",
  "Up",
  "UpLeft",
  "Left",
  "DownLeft",
]);
const REQUIRED_STATES = Object.freeze([
  "IdleReady",
  "Walk",
  "Run",
  "Jump",
  "RunningJump",
  "Roll",
  "Grabbed",
]);
// 14b slice 3: hue-shifted placeholder states (dev art until bespoke sheets
// land; each must resolve through the same direction/manifest pipeline).
const REQUIRED_PLACEHOLDER_STATES = Object.freeze([
  "Pace",
  "Sleep",
  "Fidget",
  "Sit",
  "Stand",
  "SitAlt",
  "GetUp",
  "SitDown",
]);

function asPositiveInt(value, fallback) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric <= 0) return fallback;
  return Math.max(1, Math.round(numeric));
}

// Read a PNG's pixel width/height straight from the IHDR chunk so the
// row-stacked sheet layout can be validated without any image dependency.
// PNG: 8-byte signature, then IHDR (length:4 + "IHDR":4 + width:4 + height:4,
// big-endian). Returns null if the file is missing or not a PNG.
function readPngDimensions(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const buffer = Buffer.alloc(24);
  let handle = null;
  try {
    handle = fs.openSync(filePath, "r");
    const bytesRead = fs.readSync(handle, buffer, 0, 24, 0);
    if (bytesRead < 24) return null;
  } finally {
    if (handle) fs.closeSync(handle);
  }
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  for (let i = 0; i < 8; i += 1) {
    if (buffer[i] !== signature[i]) return null;
  }
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  if (!width || !height) return null;
  return { width, height };
}

function fail(message) {
  throw new Error(message);
}

function ensureDirectionSet(manifest, characterId) {
  if (!Array.isArray(manifest.directions)) {
    fail(`[${characterId}] "directions" must be an array.`);
  }
  for (const requiredDirection of REQUIRED_DIRECTIONS) {
    if (!manifest.directions.includes(requiredDirection)) {
      fail(`[${characterId}] missing required direction "${requiredDirection}".`);
    }
  }
}

function validateState(characterId, stateName, state, cell) {
  if (!state || typeof state !== "object") {
    fail(`[${characterId}] state "${stateName}" is missing.`);
  }
  if (typeof state.sheetPattern !== "string" || state.sheetPattern.trim().length === 0) {
    fail(`[${characterId}] state "${stateName}" is missing "sheetPattern".`);
  }
  if (asPositiveInt(state.columns, 0) < 1) {
    fail(`[${characterId}] state "${stateName}" has invalid "columns".`);
  }
  if (asPositiveInt(state.frameCount, 0) < 1) {
    fail(`[${characterId}] state "${stateName}" has invalid "frameCount".`);
  }
  if (asPositiveInt(state.fps, 0) < 1) {
    fail(`[${characterId}] state "${stateName}" has invalid "fps".`);
  }
  if (typeof state.loop !== "boolean") {
    fail(`[${characterId}] state "${stateName}" is missing boolean "loop".`);
  }

  if (state.hitboxPx) {
    const hitbox = state.hitboxPx;
    const requiredHitboxKeys = ["x", "y", "width", "height"];
    for (const key of requiredHitboxKeys) {
      if (!Number.isFinite(Number(hitbox[key]))) {
        fail(`[${characterId}] state "${stateName}" hitbox is missing "${key}".`);
      }
    }
    if (hitbox.width <= 0 || hitbox.height <= 0) {
      fail(`[${characterId}] state "${stateName}" hitbox dimensions must be positive.`);
    }
    if (hitbox.x < 0 || hitbox.y < 0 || hitbox.x >= cell.width || hitbox.y >= cell.height) {
      fail(`[${characterId}] state "${stateName}" hitbox origin must be inside cell.`);
    }
  }
}

function checkCharacter(characterDir) {
  const characterId = path.basename(characterDir);
  const manifestPath = path.join(characterDir, "manifest.json");
  if (!fs.existsSync(manifestPath)) {
    fail(`[${characterId}] missing manifest.json`);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const cell = {
    width: asPositiveInt(manifest?.cell?.width, 0),
    height: asPositiveInt(manifest?.cell?.height, 0),
  };
  if (!cell.width || !cell.height) {
    fail(`[${characterId}] invalid cell size.`);
  }
  if (asPositiveInt(manifest?.display?.targetHeightPx, 0) < 1) {
    fail(`[${characterId}] invalid display.targetHeightPx.`);
  }
  ensureDirectionSet(manifest, characterId);

  if (!manifest.states || typeof manifest.states !== "object") {
    fail(`[${characterId}] missing states object.`);
  }

  for (const requiredState of REQUIRED_STATES) {
    validateState(characterId, requiredState, manifest.states[requiredState], cell);
  }
  for (const requiredState of REQUIRED_PLACEHOLDER_STATES) {
    validateState(characterId, requiredState, manifest.states[requiredState], cell);
  }

  const sheetLayout = manifest.sheetLayout === "row_per_direction" ? "row_per_direction" : null;
  const missingFiles = [];
  for (const [stateName, state] of Object.entries(manifest.states)) {
    const pattern = state.sheetPattern;
    if (sheetLayout === "row_per_direction") {
      // One file per state; each direction occupies its own row (row index =
      // direction index, S-first clockwise). Frames run left-to-right within
      // the row, wrapping to extra rows per direction when frameCount exceeds
      // columns.
      if (/\{dir\}/.test(pattern)) {
        fail(
          `[${characterId}] state "${stateName}" row_per_direction sheetPattern must not contain "{dir}".`
        );
      }
      const fileName = pattern.replace(/\{state\}/g, stateName);
      const filePath = path.join(characterDir, fileName);
      if (!fs.existsSync(filePath)) {
        missingFiles.push(path.relative(PROJECT_ROOT, filePath).replace(/\\/g, "/"));
        continue;
      }
      const dims = readPngDimensions(filePath);
      if (!dims) {
        fail(`[${characterId}] state "${stateName}" sheet is not a readable PNG.`);
      }
      const rowsPerDirection = Math.ceil(asPositiveInt(state.frameCount, 0) / asPositiveInt(state.columns, 1));
      const minWidth = asPositiveInt(state.columns, 1) * cell.width;
      const minHeight = REQUIRED_DIRECTIONS.length * rowsPerDirection * cell.height;
      if (dims.width < minWidth || dims.height < minHeight) {
        fail(
          `[${characterId}] state "${stateName}" sheet is ${dims.width}x${dims.height}, ` +
            `expected at least ${minWidth}x${minHeight} (${REQUIRED_DIRECTIONS.length} direction rows x ${rowsPerDirection} frame row(s)).`
        );
      }
      continue;
    }

    for (const direction of REQUIRED_DIRECTIONS) {
      const fileName = pattern
        .replace(/\{dir\}/g, direction)
        .replace(/\{state\}/g, stateName);
      const filePath = path.join(characterDir, fileName);
      if (!fs.existsSync(filePath)) {
        missingFiles.push(path.relative(PROJECT_ROOT, filePath).replace(/\\/g, "/"));
      }
    }
  }

  if (missingFiles.length > 0) {
    const preview = missingFiles.slice(0, 12);
    const suffix = missingFiles.length > preview.length ? `\n...and ${missingFiles.length - preview.length} more` : "";
    fail(
      `[${characterId}] missing sprite sheets:\n${preview.map((value) => `- ${value}`).join("\n")}${suffix}`
    );
  }

  console.log(`[assets] ${characterId}: manifest OK (${Object.keys(manifest.states).length} states)`);
}

function main() {
  if (!fs.existsSync(CHARACTERS_ROOT)) {
    fail("assets/characters directory does not exist.");
  }
  const characterDirs = fs
    .readdirSync(CHARACTERS_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(CHARACTERS_ROOT, entry.name));

  if (characterDirs.length === 0) {
    fail("No character directories found in assets/characters.");
  }

  for (const characterDir of characterDirs) {
    checkCharacter(characterDir);
  }

  if (!fs.existsSync(HYGIENE_PLACEHOLDER_PATH)) {
    fail("Missing assets/overlays/hygiene-station-placeholder.svg");
  }
  const hygienePlaceholder = fs.readFileSync(HYGIENE_PLACEHOLDER_PATH, "utf8");
  if (!hygienePlaceholder.includes("<svg") || !hygienePlaceholder.includes("HYGIENE PLACEHOLDER")) {
    fail("Hygiene station placeholder must be an SVG with an honest placeholder label.");
  }
  if (!fs.existsSync(WARDROBE_PLACEHOLDER_PATH)) {
    fail("Missing assets/overlays/wardrobe-station-placeholder.svg");
  }
  const wardrobePlaceholder = fs.readFileSync(WARDROBE_PLACEHOLDER_PATH, "utf8");
  if (
    !wardrobePlaceholder.includes("<svg") ||
    !wardrobePlaceholder.includes("WARDROBE PLACEHOLDER") ||
    !wardrobePlaceholder.includes("sleepwear -&gt; day outfit")
  ) {
    fail("Wardrobe station placeholder must be an SVG with honest unchanged-outfit labeling.");
  }
  if (!fs.existsSync(MEAL_PLACEHOLDER_PATH)) {
    fail("Missing assets/overlays/meal-activity-placeholder.svg");
  }
  const mealPlaceholder = fs.readFileSync(MEAL_PLACEHOLDER_PATH, "utf8");
  if (
    !mealPlaceholder.includes("<svg") ||
    !mealPlaceholder.includes("MEAL PLACEHOLDER") ||
    !mealPlaceholder.includes("no food") ||
    !mealPlaceholder.includes("no inventory")
  ) {
    fail("Meal Activity placeholder must be an SVG with honest no-food/no-inventory labeling.");
  }

  console.log("[assets] checks passed");
}

if (require.main === module) {
  try {
    main();
  } catch (error) {
    console.error(error.message || String(error));
    process.exit(1);
  }
}

module.exports = {
  run: main,
};
