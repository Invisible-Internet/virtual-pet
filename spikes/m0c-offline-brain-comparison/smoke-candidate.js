"use strict";

const {
  buildSystemPrompt,
  loadConfig,
  loadPrompts,
  startCandidateServer,
  stopProcessTree,
  streamChat,
  validateConfig,
} = require("./lib");

async function main() {
  const idArg = process.argv.find((value) => value.startsWith("--candidate="));
  const candidateId = idArg?.slice("--candidate=".length);
  const config = validateConfig(loadConfig());
  const candidate = config.candidates.find((item) => item.id === candidateId);
  if (!candidate) throw new Error(`unknown candidate: ${candidateId}`);
  const prompts = loadPrompts();
  let server = null;
  try {
    server = await startCandidateServer(config, candidate, config.runtime.candidatePorts[0], { logSuffix: "-smoke" });
    const result = await streamChat({
      baseUrl: `http://${config.runtime.host}:${config.runtime.candidatePorts[0]}`,
      candidate,
      messages: [
        { role: "system", content: buildSystemPrompt(prompts) },
        { role: "user", content: "Greet me as yourself in one short sentence. /no_think" },
      ],
      maxTokens: candidate.maxTokens || 96,
      timeoutMs: config.runtime.requestTimeoutMs,
    });
    console.log(JSON.stringify({
      candidate: candidate.name,
      content: result.content,
      firstTokenMs: result.firstTokenMs,
      firstSentenceMs: result.firstSentenceMs,
      tokensPerSecond: result.tokensPerSecond,
    }, null, 2));
    if (!result.content.trim()) throw new Error("candidate returned empty conversational content");
  } finally {
    if (server?.child) await stopProcessTree(server.child);
  }
}

main().catch((error) => {
  console.error(`[m0c-smoke] failed: ${error.stack || error.message}`);
  process.exitCode = 1;
});
