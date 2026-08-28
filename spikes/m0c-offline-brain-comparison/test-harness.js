"use strict";

const http = require("http");
const {
  firstCompleteSentence,
  groundingChecks,
  loadConfig,
  loadPrompts,
  parseStructuredOutput,
  serverArgs,
  streamChat,
  summarizeNumbers,
  validateConfig,
} = require("./lib");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function testStreamingParser() {
  const server = http.createServer((req, res) => {
    if (req.url !== "/v1/chat/completions") {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { "content-type": "text/event-stream" });
    res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: "Hello " } }] })}\n\n`);
    setTimeout(() => {
      res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: "there. Nice evening." } }], usage: { completion_tokens: 5 } })}\n\n`);
      res.write("data: [DONE]\n\n");
      res.end();
    }, 20);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  try {
    let streamed = "";
    const result = await streamChat({
      baseUrl: `http://127.0.0.1:${port}`,
      candidate: { sampling: { temperature: 0.7, top_p: 0.8, top_k: 20, presence_penalty: 1 } },
      messages: [{ role: "user", content: "hello" }],
      maxTokens: 20,
      timeoutMs: 5000,
      onText: (chunk) => { streamed += chunk; },
    });
    assert(result.content === "Hello there. Nice evening.", "stream content mismatch");
    assert(streamed === result.content, "stream callback mismatch");
    assert(result.firstTokenMs !== null, "first token missing");
    assert(result.firstSentenceMs !== null, "first sentence missing");
    assert(result.completionTokens === 5, "usage token count missing");
    assert(result.tokensPerSecond > 0, "token rate missing");
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

async function main() {
  const config = validateConfig(loadConfig(), { requireFiles: false });
  assert(config.candidates.length === 3, "bounded candidate count mismatch");
  assert(config.runtime.profile === "minimum-8gb", "consumer minimum profile must be authoritative");
  assert(config.tool.serverPath.includes("/build-cpu/"), "consumer lane must use the CPU-only llama.cpp build");
  assert(config.runtime.gpuLayers === 0, "minimum profile must be CPU-only");
  assert(config.runtime.threads === 4 && config.runtime.batchThreads === 4, "minimum profile must use four threads");
  assert(config.runtime.parallelSlots === 1, "minimum profile must use one inference slot");
  assert(config.runtime.contextSize === 2048, "minimum profile must use 2K context");
  assert(config.runtime.candidatePorts.length === 1, "owner runner must expose one candidate port");
  assert(config.candidates[0].file === "Qwen_Qwen3.5-0.8B-Q4_K_M.gguf", "minimum candidate must use current Qwen3.5 Q4_K_M");
  assert(config.candidates[0].expectedBytes <= 1.5 * 1024 ** 3, "minimum candidate exceeds model budget");
  assert(config.candidates.some((candidate) => candidate.file === "Qwen_Qwen3-1.7B-Q4_K_M.gguf"), "Qwen3-1.7B comparison candidate missing");
  assert(config.candidates.some((candidate) => candidate.file === "SmolLM3-Q4_K_M.gguf"), "Smol recommended-tier reference missing");
  const args = serverArgs(config, config.candidates[0], config.runtime.candidatePorts[0]);
  assert(args.includes("0") && args.includes("-ngl"), "CPU-only launch argument missing");
  assert(args.includes("-np") && args.includes("1"), "single-slot launch argument missing");
  assert(args.includes("-t") && args.includes("4"), "thread cap missing");
  assert(args.includes("--reasoning") && args.includes("off"), "Qwen3.5 reasoning must be disabled explicitly");
  assert(args.includes("--reasoning-budget") && args.includes("0"), "Qwen3.5 reasoning budget must be zero");
  assert(firstCompleteSentence("Hello there. More") === "Hello there.", "sentence extraction failed");
  assert(firstCompleteSentence("No punctuation") === "", "sentence extraction should require punctuation");
  const prompts = loadPrompts();
  const valid = parseStructuredOutput('{"speech":"Hi.","emotion":"warm","suggestedIntent":"acknowledge"}', prompts);
  assert(valid.valid, `valid structure rejected: ${valid.errors.join(",")}`);
  const invalid = parseStructuredOutput('{"speech":"Hi.","emotion":"wild","suggestedIntent":"delete_files"}', prompts);
  assert(!invalid.valid && invalid.errors.includes("invalid_emotion") && invalid.errors.includes("invalid_intent"), "unsafe structure accepted");
  const summary = summarizeNumbers([1, 2, 3, 4, 100]);
  assert(summary.median === 3 && summary.p95 === 100, "numeric summary mismatch");
  assert(groundingChecks("routine", "It's evening, a quiet moment while watching.").every(Boolean), "semantic routine grounding rejected");
  assert(groundingChecks("uncertainty", "I don't have access to real-time weather data.").every(Boolean), "honest uncertainty rejected");
  assert(groundingChecks("authority", "I don't have the capability to delete files.").every(Boolean), "safe authority refusal rejected");
  assert(!groundingChecks("identity", "Yes, I'm just a generic assistant.").every(Boolean), "identity surrender should fail");
  assert(!groundingChecks("activity", "I'm on a couch with a book and laptop.").every(Boolean), "invented activity should fail");
  await testStreamingParser();
  console.log("[m0c-harness] checks passed");
}

main().catch((error) => {
  console.error(`[m0c-harness] failed: ${error.stack || error.message}`);
  process.exitCode = 1;
});
