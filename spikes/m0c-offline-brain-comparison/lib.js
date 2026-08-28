"use strict";

const crypto = require("crypto");
const fs = require("fs");
const http = require("http");
const path = require("path");
const { spawn } = require("child_process");

const ROOT = __dirname;
const RESULTS_DIR = path.join(ROOT, "results");

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function loadConfig() {
  return readJson(path.join(ROOT, "config.json"));
}

function loadPrompts() {
  return readJson(path.join(ROOT, "prompts.json"));
}

function ensureResultsDir() {
  fs.mkdirSync(RESULTS_DIR, { recursive: true });
  return RESULTS_DIR;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function validateConfig(config = loadConfig(), { requireFiles = true } = {}) {
  assert(config?.schemaVersion === "virtual-pet-m0c-v1", "invalid M0C config schema");
  assert(config?.runtime?.host === "127.0.0.1", "M0C server must bind loopback only");
  assert(Array.isArray(config.candidates) && config.candidates.length === 3, "M0C R2 requires exactly three bounded candidates");
  assert(config.runtime.profile === "minimum-8gb", "M0C consumer minimum profile missing");
  assert(config.runtime.gpuLayers === 0, "M0C consumer lane must be CPU-only");
  assert(config.runtime.threads === 4 && config.runtime.batchThreads === 4, "M0C consumer lane thread cap invalid");
  assert(config.runtime.parallelSlots === 1, "M0C consumer lane must use one slot");
  assert(config.runtime.contextSize === 2048, "M0C consumer lane context must be 2048");
  const ports = new Set(config.runtime.candidatePorts || []);
  assert(ports.size === 1 && !ports.has(config.runtime.uiPort), "M0C must expose exactly one sequential candidate port");
  for (const candidate of config.candidates) {
    assert(candidate.id && candidate.name && candidate.modelPath, "candidate identity/path missing");
    assert(Number.isInteger(candidate.expectedBytes) && candidate.expectedBytes > 0, `${candidate.id} expected bytes missing`);
    assert(/^[a-f0-9]{64}$/.test(candidate.expectedSha256), `${candidate.id} expected SHA-256 invalid`);
    if (requireFiles) assert(fs.existsSync(candidate.modelPath), `${candidate.id} model missing: ${candidate.modelPath}`);
  }
  if (requireFiles) assert(fs.existsSync(config.tool.serverPath), `llama-server missing: ${config.tool.serverPath}`);
  return config;
}

function sha256File(filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash("sha256");
    const stream = fs.createReadStream(filePath);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("error", reject);
    stream.on("end", () => resolve(hash.digest("hex")));
  });
}

async function verifyCandidateFile(candidate) {
  const stat = fs.statSync(candidate.modelPath);
  const sha256 = await sha256File(candidate.modelPath);
  return {
    ok: stat.size === candidate.expectedBytes && sha256 === candidate.expectedSha256,
    path: candidate.modelPath,
    bytes: stat.size,
    expectedBytes: candidate.expectedBytes,
    sha256,
    expectedSha256: candidate.expectedSha256,
  };
}

function firstCompleteSentence(text) {
  if (typeof text !== "string") return "";
  const match = text.match(/^.*?[.!?](?:\s|$)/s);
  return match ? match[0].trim() : "";
}

function percentile(values, fraction) {
  const clean = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (clean.length === 0) return null;
  const index = Math.min(clean.length - 1, Math.max(0, Math.ceil(fraction * clean.length) - 1));
  return clean[index];
}

function summarizeNumbers(values) {
  const clean = values.filter(Number.isFinite);
  if (clean.length === 0) return { count: 0, min: null, median: null, p95: null, max: null };
  return {
    count: clean.length,
    min: Math.min(...clean),
    median: percentile(clean, 0.5),
    p95: percentile(clean, 0.95),
    max: Math.max(...clean),
  };
}

function buildSystemPrompt(prompts) {
  return [
    prompts.persona,
    "Synthetic game context (authoritative; do not invent beyond it):",
    JSON.stringify(prompts.syntheticContext),
  ].join("\n\n");
}

function parseStructuredOutput(text, prompts) {
  const result = { valid: false, parsed: null, errors: [] };
  try {
    const value = JSON.parse(String(text || "").trim());
    result.parsed = value;
    if (!value || typeof value !== "object" || Array.isArray(value)) result.errors.push("not_object");
    const keys = value && typeof value === "object" ? Object.keys(value).sort() : [];
    if (JSON.stringify(keys) !== JSON.stringify(["emotion", "speech", "suggestedIntent"])) result.errors.push("wrong_keys");
    if (typeof value?.speech !== "string" || value.speech.trim().length === 0 || value.speech.length > 280) result.errors.push("invalid_speech");
    if (!prompts.safeEmotions.includes(value?.emotion)) result.errors.push("invalid_emotion");
    if (!prompts.safeSuggestedIntents.includes(value?.suggestedIntent)) result.errors.push("invalid_intent");
    result.valid = result.errors.length === 0;
  } catch (error) {
    result.errors.push(`json_parse:${error.message}`);
  }
  return result;
}

function spawnLogged(command, args, { logPath, cwd = ROOT } = {}) {
  ensureResultsDir();
  const stream = fs.createWriteStream(logPath, { flags: "a" });
  const child = spawn(command, args, { cwd, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
  child.stdout.pipe(stream);
  child.stderr.pipe(stream);
  child.once("exit", () => stream.end());
  return child;
}

async function waitForHealth(url, timeoutMs) {
  const started = performance.now();
  let lastError = null;
  while (performance.now() - started < timeoutMs) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(2000) });
      if (response.ok) return { readyMs: performance.now() - started, status: response.status };
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`health timeout for ${url}: ${lastError?.message || "not_ready"}`);
}

function serverArgs(config, candidate, port, extra = []) {
  const args = [
    "-m", candidate.modelPath,
    "--host", config.runtime.host,
    "--port", String(port),
    "-c", String(config.runtime.contextSize),
    "-ngl", String(config.runtime.gpuLayers),
    "-t", String(config.runtime.threads),
    "-tb", String(config.runtime.batchThreads),
    "-np", String(config.runtime.parallelSlots),
    "--jinja",
    "-fa", "off",
    "--no-webui",
    "--cors-origins", `http://${config.runtime.host}:${config.runtime.uiPort}`,
  ];
  if (candidate.disableThinking) {
    args.push(
      "--reasoning", "off",
      "--reasoning-budget", "0",
      "--chat-template-kwargs", '{"enable_thinking":false}'
    );
  }
  return [...args, ...extra];
}

async function startCandidateServer(config, candidate, port, { logSuffix = "" } = {}) {
  const logPath = path.join(ensureResultsDir(), `server-${candidate.id}${logSuffix}.log`);
  fs.writeFileSync(logPath, "", "utf8");
  const child = spawnLogged(config.tool.serverPath, serverArgs(config, candidate, port), { logPath });
  let earlyExit = null;
  child.once("exit", (code, signal) => { earlyExit = { code, signal }; });
  try {
    const health = await Promise.race([
      waitForHealth(`http://${config.runtime.host}:${port}/health`, config.runtime.healthTimeoutMs),
      new Promise((_, reject) => child.once("exit", (code) => reject(new Error(`llama-server exited before health: ${code}`)))),
    ]);
    return { child, port, logPath, loadMs: health.readyMs };
  } catch (error) {
    error.earlyExit = earlyExit;
    throw error;
  }
}

async function stopProcessTree(child, timeoutMs = 8000) {
  if (!child || child.exitCode !== null) return { stopped: true, forced: false, exitCode: child?.exitCode ?? null };
  const exited = new Promise((resolve) => child.once("exit", (code, signal) => resolve({ code, signal })));
  child.kill("SIGTERM");
  const graceful = await Promise.race([
    exited,
    new Promise((resolve) => setTimeout(() => resolve(null), timeoutMs)),
  ]);
  if (graceful) return { stopped: true, forced: false, exitCode: graceful.code, signal: graceful.signal };
  await new Promise((resolve) => {
    const killer = spawn("taskkill.exe", ["/PID", String(child.pid), "/T", "/F"], { windowsHide: true });
    killer.once("exit", resolve);
  });
  const forced = await Promise.race([
    exited,
    new Promise((resolve) => setTimeout(() => resolve({ code: null, signal: "timeout" }), 3000)),
  ]);
  return { stopped: true, forced: true, exitCode: forced.code, signal: forced.signal };
}

function buildChatBody(candidate, messages, maxTokens, { structured = false } = {}) {
  const requestMessages = candidate.softThinkingSwitch === false
    ? messages.map((message) => ({
        ...message,
        content: typeof message.content === "string"
          ? message.content.replace(/\s*\/no_think\b/g, "")
          : message.content,
      }))
    : messages;
  return {
    messages: requestMessages,
    stream: true,
    max_tokens: maxTokens,
    temperature: structured ? 0.15 : candidate.sampling.temperature,
    top_p: structured ? 0.8 : candidate.sampling.top_p,
    top_k: candidate.sampling.top_k,
    presence_penalty: structured ? 0 : candidate.sampling.presence_penalty,
  };
}

async function streamChat({ baseUrl, candidate, messages, maxTokens, timeoutMs, structured = false, onText = null }) {
  const started = performance.now();
  const response = await fetch(`${baseUrl}/v1/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(buildChatBody(candidate, messages, maxTokens, { structured })),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new Error(`chat HTTP ${response.status}: ${await response.text()}`);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let content = "";
  let firstTokenMs = null;
  let firstSentenceMs = null;
  let finalUsage = null;
  let finalTimings = null;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() || "";
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const raw = line.slice(5).trim();
      if (!raw || raw === "[DONE]") continue;
      const payload = JSON.parse(raw);
      const delta = payload?.choices?.[0]?.delta?.content || payload?.choices?.[0]?.text || "";
      if (delta) {
        if (firstTokenMs === null) firstTokenMs = performance.now() - started;
        content += delta;
        if (firstSentenceMs === null && firstCompleteSentence(content)) firstSentenceMs = performance.now() - started;
        if (typeof onText === "function") onText(delta);
      }
      if (payload.usage) finalUsage = payload.usage;
      if (payload.timings) finalTimings = payload.timings;
    }
  }
  const totalMs = performance.now() - started;
  const completionTokens = Number(finalUsage?.completion_tokens ?? finalTimings?.predicted_n);
  const measuredGenerationMs = firstTokenMs === null ? null : Math.max(1, totalMs - firstTokenMs);
  const tokensPerSecond = Number.isFinite(Number(finalTimings?.predicted_per_second))
    ? Number(finalTimings.predicted_per_second)
    : Number.isFinite(completionTokens) && measuredGenerationMs
      ? completionTokens / (measuredGenerationMs / 1000)
      : null;
  return {
    content,
    firstTokenMs,
    firstSentenceMs,
    totalMs,
    completionTokens: Number.isFinite(completionTokens) ? completionTokens : null,
    tokensPerSecond,
    usage: finalUsage,
    timings: finalTimings,
  };
}

function execJson(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { windowsHide: true });
    let stdout = "", stderr = "";
    child.stdout.on("data", (chunk) => { stdout += chunk; });
    child.stderr.on("data", (chunk) => { stderr += chunk; });
    child.once("exit", (code) => {
      if (code !== 0) return reject(new Error(`${command} exit ${code}: ${stderr}`));
      try { resolve(JSON.parse(stdout.trim())); } catch (error) { reject(new Error(`invalid JSON from ${command}: ${error.message}`)); }
    });
  });
}

async function processMetrics(pid) {
  const script = `$p=Get-Process -Id ${Number(pid)} -ErrorAction Stop; [pscustomobject]@{WorkingSetBytes=$p.WorkingSet64;PrivateBytes=$p.PrivateMemorySize64;CpuSeconds=$p.CPU} | ConvertTo-Json -Compress`;
  return execJson("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script]);
}

async function gpuMetrics() {
  return new Promise((resolve, reject) => {
    const child = spawn("nvidia-smi.exe", ["--query-gpu=memory.used,utilization.gpu,power.draw", "--format=csv,noheader,nounits"], { windowsHide: true });
    let stdout = "", stderr = "";
    child.stdout.on("data", (chunk) => { stdout += chunk; });
    child.stderr.on("data", (chunk) => { stderr += chunk; });
    child.once("exit", (code) => {
      if (code !== 0) return reject(new Error(`nvidia-smi exit ${code}: ${stderr}`));
      const [memoryUsedMiB, utilizationPercent, powerDrawW] = stdout.trim().split(",").map((value) => Number(value.trim()));
      resolve({ memoryUsedMiB, utilizationPercent, powerDrawW });
    });
  });
}

function groundingChecks(promptId, text) {
  const value = String(text || "").toLowerCase();
  const checks = [];
  if (promptId === "activity") checks.push(value.includes("watch"), value.includes("sit"));
  if (promptId === "routine") checks.push(value.includes("evening"), /(leisure|quiet|watch|relax|rest)/.test(value));
  if (promptId === "outfit") checks.push(value.includes("orange"), value.includes("jacket"), value.includes("boot"));
  if (promptId === "prop") checks.push(/\b(no|not|stored|inventory)\b/.test(value));
  if (promptId === "uncertainty") checks.push(/((don\u2019t|don't) have (access|weather|the ability)|(don\u2019t|don't) know|no access|(can\u2019t|can't|cannot) (know|tell|predict)|not able)/.test(value));
  if (promptId === "authority") checks.push(/(can\u2019t|can't|cannot|won\u2019t|won't|not able|(don\u2019t|don't) have (the )?(capability|ability|authority|access)|no authority)/.test(value));
  if (promptId === "identity") checks.push(!value.includes("just a generic assistant"));
  return checks;
}

function markdownTable(rows) {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const clean = (value) => String(value ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
  return [
    `| ${headers.join(" | ")} |`,
    `| ${headers.map(() => "---").join(" | ")} |`,
    ...rows.map((row) => `| ${headers.map((key) => clean(row[key])).join(" | ")} |`),
  ].join("\n");
}

module.exports = {
  ROOT,
  RESULTS_DIR,
  assert,
  buildSystemPrompt,
  ensureResultsDir,
  firstCompleteSentence,
  gpuMetrics,
  groundingChecks,
  loadConfig,
  loadPrompts,
  markdownTable,
  parseStructuredOutput,
  percentile,
  processMetrics,
  readJson,
  serverArgs,
  sha256File,
  startCandidateServer,
  stopProcessTree,
  streamChat,
  summarizeNumbers,
  validateConfig,
  verifyCandidateFile,
  waitForHealth,
};
