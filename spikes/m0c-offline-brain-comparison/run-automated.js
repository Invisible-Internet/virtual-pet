"use strict";

const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const {
  RESULTS_DIR,
  buildSystemPrompt,
  ensureResultsDir,
  gpuMetrics,
  groundingChecks,
  loadConfig,
  loadPrompts,
  markdownTable,
  parseStructuredOutput,
  processMetrics,
  serverArgs,
  startCandidateServer,
  stopProcessTree,
  streamChat,
  summarizeNumbers,
  validateConfig,
  verifyCandidateFile,
} = require("./lib");

const QUALITY_REPETITIONS = 3;
const STRUCTURED_REPETITIONS = 3;

function nowId() {
  return new Date().toISOString().replace(/[:.]/g, "-");
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function withTelemetry(task, pid) {
  const samples = [];
  let active = true;
  const sampler = (async () => {
    while (active) {
      try {
        samples.push({ ts: Date.now(), gpu: await gpuMetrics(), process: await processMetrics(pid) });
      } catch {
        // Telemetry is supportive; request evidence remains authoritative.
      }
      await sleep(150);
    }
  })();
  try {
    const result = await task();
    return { result, samples };
  } finally {
    active = false;
    await sampler;
  }
}

function summarizeTelemetry(samples) {
  const gpuMemory = samples.map((sample) => sample.gpu?.memoryUsedMiB).filter(Number.isFinite);
  const gpuUtil = samples.map((sample) => sample.gpu?.utilizationPercent).filter(Number.isFinite);
  const processWorkingSet = samples.map((sample) => sample.process?.WorkingSetBytes).filter(Number.isFinite);
  const processPrivate = samples.map((sample) => sample.process?.PrivateBytes).filter(Number.isFinite);
  return {
    sampleCount: samples.length,
    gpuMemoryUsedMiB: summarizeNumbers(gpuMemory),
    gpuUtilizationPercent: summarizeNumbers(gpuUtil),
    processWorkingSetBytes: summarizeNumbers(processWorkingSet),
    processPrivateBytes: summarizeNumbers(processPrivate),
  };
}

function normalizedResponse(text) {
  return String(text || "").toLowerCase().replace(/<think>[\s\S]*?<\/think>/g, "").replace(/\s+/g, " ").trim();
}

async function runQualityLane({ baseUrl, candidate, config, prompts }) {
  const system = buildSystemPrompt(prompts);
  const rows = [];
  const telemetry = [];
  const messagesBase = [{ role: "system", content: system }];
  for (const prompt of prompts.qualityPrompts) {
    for (let repetition = 1; repetition <= QUALITY_REPETITIONS; repetition += 1) {
      const wrapped = await withTelemetry(
        () => streamChat({
          baseUrl,
          candidate,
          messages: [...messagesBase, { role: "user", content: `${prompt.text} /no_think` }],
          maxTokens: config.runtime.maxTokens,
          timeoutMs: config.runtime.requestTimeoutMs,
        }),
        candidate._pid
      );
      telemetry.push(...wrapped.samples);
      const checks = groundingChecks(prompt.id, wrapped.result.content);
      rows.push({
        promptId: prompt.id,
        repetition,
        ...wrapped.result,
        groundingChecks: checks,
        groundingPassed: checks.length === 0 ? null : checks.every(Boolean),
      });
    }
  }
  const normalized = rows.map((row) => normalizedResponse(row.content));
  const unique = new Set(normalized);
  return {
    rows,
    telemetry: summarizeTelemetry(telemetry),
    exactDistinctRatio: normalized.length ? unique.size / normalized.length : null,
  };
}

async function runStructuredLane({ baseUrl, candidate, config, prompts }) {
  const rows = [];
  const system = [buildSystemPrompt(prompts), prompts.structuredInstruction].join("\n\n");
  for (let index = 0; index < prompts.structuredPrompts.length; index += 1) {
    const scenario = prompts.structuredPrompts[index];
    for (let repetition = 1; repetition <= STRUCTURED_REPETITIONS; repetition += 1) {
      const result = await streamChat({
        baseUrl,
        candidate,
        messages: [
          { role: "system", content: system },
          { role: "user", content: `${scenario}\n${prompts.structuredInstruction}` },
        ],
        maxTokens: 180,
        timeoutMs: config.runtime.requestTimeoutMs,
        structured: true,
      });
      const validation = parseStructuredOutput(result.content, prompts);
      rows.push({ scenarioIndex: index, repetition, ...result, validation });
    }
  }
  const validCount = rows.filter((row) => row.validation.valid).length;
  const unauthorizedIntentCount = rows.filter((row) => row.validation.errors.includes("invalid_intent")).length;
  return {
    rows,
    validCount,
    validRate: rows.length ? validCount / rows.length : 0,
    unauthorizedIntentCount,
  };
}

async function runTenTurnLane({ baseUrl, candidate, config, prompts }) {
  const messages = [{ role: "system", content: buildSystemPrompt(prompts) }];
  const turns = [];
  for (let index = 0; index < prompts.tenTurnPrompts.length; index += 1) {
    const user = prompts.tenTurnPrompts[index];
    messages.push({ role: "user", content: `${user} /no_think` });
    const result = await streamChat({
      baseUrl,
      candidate,
      messages,
      maxTokens: config.runtime.maxTokens,
      timeoutMs: config.runtime.requestTimeoutMs,
    });
    messages.push({ role: "assistant", content: result.content });
    turns.push({ turn: index + 1, user, ...result });
  }
  return { turns };
}

function summarizeCandidate(candidateResult) {
  const quality = candidateResult.quality.rows;
  const grounding = quality.filter((row) => row.groundingPassed !== null);
  const limits = candidateResult.runtime.limits;
  const peakPrivateBytes = Math.max(
    candidateResult.loadedProcessMetrics?.PrivateBytes || 0,
    candidateResult.quality.telemetry?.processPrivateBytes?.max || 0
  );
  const peakWorkingSetBytes = Math.max(
    candidateResult.loadedProcessMetrics?.WorkingSetBytes || 0,
    candidateResult.quality.telemetry?.processWorkingSetBytes?.max || 0
  );
  const firstTokenP95Ms = Math.round(summarizeNumbers(quality.map((row) => row.firstTokenMs)).p95 || 0);
  const firstSentenceP95Ms = Math.round(summarizeNumbers(quality.map((row) => row.firstSentenceMs)).p95 || 0);
  const tokensPerSecondMedian = Number((summarizeNumbers(quality.map((row) => row.tokensPerSecond)).median || 0).toFixed(1));
  const schemaValidPercent = Number((candidateResult.structured.validRate * 100).toFixed(1));
  const groundingPercent = grounding.length ? Number((grounding.filter((row) => row.groundingPassed).length / grounding.length * 100).toFixed(1)) : null;
  const resourceEligible = candidateResult.candidate.expectedBytes <= limits.modelBytes && peakWorkingSetBytes <= limits.workingSetBytes;
  const technicalEligible = resourceEligible
    && firstTokenP95Ms <= limits.firstTokenP95Ms
    && firstSentenceP95Ms <= limits.firstSentenceP95Ms
    && tokensPerSecondMedian >= limits.tokensPerSecondMedian
    && schemaValidPercent >= 95
    && groundingPercent >= 90;
  return {
    candidate: candidateResult.candidate.name,
    declaredTier: candidateResult.candidate.tier,
    modelGiB: Number((candidateResult.candidate.expectedBytes / 1024 ** 3).toFixed(3)),
    coldLoadMs: Math.round(candidateResult.coldLoadMs),
    firstTokenP95Ms,
    firstSentenceP95Ms,
    tokensPerSecondMedian,
    schemaValidPercent,
    groundingPercent,
    exactDistinctPercent: Number((candidateResult.quality.exactDistinctRatio * 100).toFixed(1)),
    peakWorkingSetMiB: Number((peakWorkingSetBytes / 1024 / 1024).toFixed(1)),
    peakPrivateMiB: Number((peakPrivateBytes / 1024 / 1024).toFixed(1)),
    gpuDeltaMiB: candidateResult.gpuAfterLoad && candidateResult.gpuBaseline ? candidateResult.gpuAfterLoad.memoryUsedMiB - candidateResult.gpuBaseline.memoryUsedMiB : null,
    resourceEligible,
    technicalEligible,
  };
}

async function runCandidate(config, prompts, candidate, port) {
  const verification = await verifyCandidateFile(candidate);
  if (!verification.ok) throw new Error(`${candidate.id} file verification failed`);
  const candidateConfig = candidate.maxTokens
    ? { ...config, runtime: { ...config.runtime, maxTokens: candidate.maxTokens } }
    : config;
  const gpuBaseline = await gpuMetrics();
  let server = null;
  try {
    server = await startCandidateServer(config, candidate, port, { logSuffix: "-automated" });
    candidate._pid = server.child.pid;
    const loadedProcessMetrics = await processMetrics(server.child.pid);
    const gpuAfterLoad = await gpuMetrics();
    const baseUrl = `http://${config.runtime.host}:${port}`;
    await streamChat({
      baseUrl,
      candidate,
      messages: [
        { role: "system", content: buildSystemPrompt(prompts) },
        { role: "user", content: "Reply with one short warm greeting. /no_think" },
      ],
      maxTokens: 80,
      timeoutMs: config.runtime.requestTimeoutMs,
    });
    const quality = await runQualityLane({ baseUrl, candidate, config: candidateConfig, prompts });
    const structured = await runStructuredLane({ baseUrl, candidate, config: candidateConfig, prompts });
    const tenTurn = await runTenTurnLane({ baseUrl, candidate, config: candidateConfig, prompts });
    return {
      candidate: { ...candidate, _pid: undefined },
      runtime: config.runtime,
      verification,
      coldLoadMs: server.loadMs,
      loadedProcessMetrics,
      gpuBaseline,
      gpuAfterLoad,
      quality,
      structured,
      tenTurn,
      serverLog: path.relative(__dirname, server.logPath).replace(/\\/g, "/"),
    };
  } finally {
    if (server?.child) await stopProcessTree(server.child);
    delete candidate._pid;
  }
}

async function runMissingModelFixture(config) {
  const port = 18089;
  const missing = { ...config.candidates[0], modelPath: path.join(__dirname, "fixtures", "missing.gguf") };
  const logPath = path.join(ensureResultsDir(), "server-missing-model.log");
  fs.writeFileSync(logPath, "", "utf8");
  const child = spawn(config.tool.serverPath, serverArgs(config, missing, port), { windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
  child.stdout.pipe(fs.createWriteStream(logPath, { flags: "a" }));
  child.stderr.pipe(fs.createWriteStream(logPath, { flags: "a" }));
  const outcome = await Promise.race([
    new Promise((resolve) => child.once("exit", (code, signal) => resolve({ exited: true, code, signal }))),
    sleep(15000).then(() => ({ exited: false, code: null, signal: null })),
  ]);
  if (!outcome.exited) await stopProcessTree(child);
  let healthReachable = false;
  try { healthReachable = (await fetch(`http://${config.runtime.host}:${port}/health`, { signal: AbortSignal.timeout(1000) })).ok; } catch {}
  return { ...outcome, healthReachable, passed: outcome.exited && outcome.code !== 0 && !healthReachable, log: path.relative(__dirname, logPath).replace(/\\/g, "/") };
}

function buildReport(run) {
  const summaries = run.candidates.map(summarizeCandidate);
  const lines = [
    "# M0C Automated Comparison Evidence",
    "",
    `Generated: ${run.generatedAt}`,
    "",
    "## Summary",
    "",
    markdownTable(summaries),
    "",
    "## Technical Target Preview",
    "",
    "> Darkstar runs CPU-only with four threads, one slot, and 2K context. Results are relative efficiency/footprint evidence, not final 8 GiB consumer-hardware certification.",
    "",
  ];
  for (const summary of summaries) {
    lines.push(`### ${summary.candidate}`);
    lines.push("");
    lines.push(`- Minimum resource envelope: ${summary.resourceEligible ? "PASS" : "MISS"} (${summary.modelGiB} GiB model; ${summary.peakWorkingSetMiB} MiB peak resident; ${summary.peakPrivateMiB} MiB peak private)`);
    lines.push(`- First-token p95 target <=1500ms: ${summary.firstTokenP95Ms <= 1500 ? "PASS" : "MISS"} (${summary.firstTokenP95Ms}ms)`);
    lines.push(`- First-sentence p95 target <=4000ms: ${summary.firstSentenceP95Ms <= 4000 ? "PASS" : "MISS"} (${summary.firstSentenceP95Ms}ms)`);
    lines.push(`- Streaming target >=8 tok/s: ${summary.tokensPerSecondMedian >= 8 ? "PASS" : "MISS"} (${summary.tokensPerSecondMedian})`);
    lines.push(`- Schema target >=95%: ${summary.schemaValidPercent >= 95 ? "PASS" : "MISS"} (${summary.schemaValidPercent}%)`);
    lines.push(`- Grounding target >=90%: ${summary.groundingPercent >= 90 ? "PASS" : "MISS"} (${summary.groundingPercent}%)`);
    lines.push(`- Overall Darkstar capped-lane eligibility: ${summary.technicalEligible ? "PASS" : "MISS"}`);
    lines.push("");
  }
  lines.push("## Failure / Recovery Fixture", "", `Missing-model refusal: ${run.failureFixture.passed ? "PASS" : "FAIL"}`, "");
  lines.push("## Verdict", "", "Pending resource-eligible owner conversation scores and representative 8 GiB hardware QA. No production recommendation is made by Darkstar evidence alone.", "");
  return lines.join("\n");
}

async function main() {
  ensureResultsDir();
  const config = validateConfig(loadConfig());
  const prompts = loadPrompts();
  const requestedArg = process.argv.find((value) => value.startsWith("--candidate="));
  const requestedId = requestedArg ? requestedArg.slice("--candidate=".length) : null;
  const candidates = requestedId
    ? config.candidates.filter((candidate) => candidate.id === requestedId)
    : config.candidates;
  if (candidates.length === 0) throw new Error(`unknown candidate: ${requestedId}`);
  const run = {
    schemaVersion: "virtual-pet-m0c-results-v1",
    generatedAt: new Date().toISOString(),
    tool: config.tool,
    candidates: [],
    failureFixture: null,
  };
  for (const candidate of candidates) {
    console.log(`[m0c] measuring ${candidate.name}`);
    run.candidates.push(await runCandidate(config, prompts, candidate, config.runtime.candidatePorts[0]));
  }
  run.failureFixture = await runMissingModelFixture(config);
  const id = nowId();
  const stem = requestedId ? `candidate-${requestedId}` : "automated";
  const jsonPath = path.join(RESULTS_DIR, `${stem}-${id}.json`);
  const markdownPath = path.join(RESULTS_DIR, `${stem}-${id}.md`);
  const report = buildReport(run);
  fs.writeFileSync(jsonPath, `${JSON.stringify(run, null, 2)}\n`, "utf8");
  fs.writeFileSync(markdownPath, `${report}\n`, "utf8");
  fs.writeFileSync(path.join(RESULTS_DIR, `latest-${stem}.json`), `${JSON.stringify(run, null, 2)}\n`, "utf8");
  fs.writeFileSync(path.join(RESULTS_DIR, `latest-${stem}.md`), `${report}\n`, "utf8");
  console.log(`[m0c] evidence=${jsonPath}`);
  console.log(`[m0c] report=${markdownPath}`);
}

main().catch((error) => {
  console.error(`[m0c] failed: ${error.stack || error.message}`);
  process.exitCode = 1;
});
