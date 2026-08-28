"use strict";

const fs = require("fs");
const path = require("path");
const {
  buildSystemPrompt,
  ensureResultsDir,
  loadConfig,
  loadPrompts,
  processMetrics,
  startCandidateServer,
  stopProcessTree,
  streamChat,
  summarizeNumbers,
  validateConfig,
  verifyCandidateFile,
} = require("./lib");

async function main() {
  const base = validateConfig(loadConfig());
  const prompts = loadPrompts();
  const candidate = base.candidates.find((item) => item.id === "smol-q4");
  if (!candidate) throw new Error("Smol recommended-tier candidate missing");
  const config = {
    ...base,
    runtime: {
      ...base.runtime,
      profile: "recommended-16gb",
      contextSize: 4096,
      threads: 8,
      batchThreads: 8,
      parallelSlots: 1,
      gpuLayers: 0,
      limits: {
        modelBytes: 2415919104,
        workingSetBytes: 3758096384,
        firstTokenP95Ms: 1500,
        firstSentenceP95Ms: 4000,
        tokensPerSecondMedian: 8,
      },
    },
  };
  const verification = await verifyCandidateFile(candidate);
  if (!verification.ok) throw new Error("Smol file verification failed");
  let server = null;
  try {
    server = await startCandidateServer(config, candidate, base.runtime.candidatePorts[0], { logSuffix: "-recommended-16gb" });
    const baseUrl = `http://${config.runtime.host}:${base.runtime.candidatePorts[0]}`;
    const messages = [{ role: "system", content: buildSystemPrompt(prompts) }];
    const turns = [];
    const memory = [await processMetrics(server.child.pid)];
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
      memory.push(await processMetrics(server.child.pid));
      turns.push({ turn: index + 1, user, ...result });
    }
    const peakWorkingSetBytes = Math.max(...memory.map((item) => item.WorkingSetBytes));
    const peakPrivateBytes = Math.max(...memory.map((item) => item.PrivateBytes));
    const firstToken = summarizeNumbers(turns.map((turn) => turn.firstTokenMs));
    const firstSentence = summarizeNumbers(turns.map((turn) => turn.firstSentenceMs));
    const rate = summarizeNumbers(turns.map((turn) => turn.tokensPerSecond));
    const result = {
      schemaVersion: "virtual-pet-m0c-recommended-profile-v1",
      generatedAt: new Date().toISOString(),
      profile: config.runtime,
      candidate: { id: candidate.id, name: candidate.name, tier: candidate.tier, expectedBytes: candidate.expectedBytes },
      verification,
      loadMs: server.loadMs,
      peakWorkingSetBytes,
      peakPrivateBytes,
      firstToken,
      firstSentence,
      tokensPerSecond: rate,
      resourceEligible: candidate.expectedBytes <= config.runtime.limits.modelBytes && peakWorkingSetBytes <= config.runtime.limits.workingSetBytes,
      latencyEligible: firstToken.p95 <= config.runtime.limits.firstTokenP95Ms && firstSentence.p95 <= config.runtime.limits.firstSentenceP95Ms && rate.median >= config.runtime.limits.tokensPerSecondMedian,
      turns,
    };
    const dir = ensureResultsDir();
    fs.writeFileSync(path.join(dir, "latest-recommended-16gb.json"), `${JSON.stringify(result, null, 2)}\n`, "utf8");
    const report = [
      "# M0C Recommended 16 GiB Profile",
      "",
      `Candidate: ${candidate.name}`,
      `Runtime: CPU-only, ${config.runtime.threads} threads, ${config.runtime.parallelSlots} slot, ${config.runtime.contextSize} context`,
      `Model: ${(candidate.expectedBytes / 1024 ** 3).toFixed(3)} GiB`,
      `Peak resident: ${(peakWorkingSetBytes / 1024 ** 2).toFixed(1)} MiB`,
      `Peak private: ${(peakPrivateBytes / 1024 ** 2).toFixed(1)} MiB`,
      `First token p95: ${firstToken.p95.toFixed(1)} ms`,
      `First sentence p95: ${firstSentence.p95.toFixed(1)} ms`,
      `Median generation: ${rate.median.toFixed(1)} tok/s`,
      `Resource fit: ${result.resourceEligible ? "PASS" : "MISS"}`,
      `Latency fit: ${result.latencyEligible ? "PASS" : "MISS"}`,
      "",
      "> Darkstar establishes relative headroom only. A real representative 16 GiB machine remains required before publication.",
      "",
    ].join("\n");
    fs.writeFileSync(path.join(dir, "latest-recommended-16gb.md"), report, "utf8");
    console.log(report);
  } finally {
    if (server?.child) await stopProcessTree(server.child);
  }
}

main().catch((error) => {
  console.error(`[m0c-recommended] failed: ${error.stack || error.message}`);
  process.exitCode = 1;
});
