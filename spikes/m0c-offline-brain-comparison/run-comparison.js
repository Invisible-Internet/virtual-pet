"use strict";

const fs = require("fs");
const http = require("http");
const path = require("path");
const { spawn } = require("child_process");
const {
  buildSystemPrompt,
  ensureResultsDir,
  loadConfig,
  loadPrompts,
  startCandidateServer,
  stopProcessTree,
  streamChat,
  validateConfig,
} = require("./lib");

function readBody(req, limit = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > limit) reject(new Error("request too large"));
    });
    req.on("end", () => {
      try { resolve(body ? JSON.parse(body) : {}); } catch (error) { reject(error); }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, value) {
  const body = `${JSON.stringify(value)}\n`;
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "content-length": Buffer.byteLength(body), "cache-control": "no-store" });
  res.end(body);
}

function serveFile(res, filePath, contentType) {
  const body = fs.readFileSync(filePath);
  res.writeHead(200, { "content-type": contentType, "content-length": body.length, "cache-control": "no-store" });
  res.end(body);
}

async function main() {
  const base = validateConfig(loadConfig());
  const prompts = loadPrompts();
  const candidate = base.candidates.find((item) => item.id === "smol-q4");
  if (!candidate) throw new Error("Smol optional-tier candidate missing");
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
    },
  };
  const port = base.runtime.candidatePorts[0];
  const conversation = [{ role: "system", content: buildSystemPrompt(prompts) }];
  let uiServer = null;
  let modelServer = null;
  let closing = false;

  async function ensureModel() {
    if (modelServer?.child?.exitCode === null) return modelServer;
    modelServer = await startCandidateServer(config, candidate, port, { logSuffix: "-owner-smol-16gb" });
    return modelServer;
  }

  async function cleanup() {
    if (closing) return;
    closing = true;
    if (uiServer) await new Promise((resolve) => uiServer.close(resolve));
    if (modelServer?.child) await stopProcessTree(modelServer.child);
    modelServer = null;
  }

  process.once("SIGINT", () => cleanup().finally(() => process.exit(0)));
  process.once("SIGTERM", () => cleanup().finally(() => process.exit(0)));

  try {
    const resultsDir = ensureResultsDir();
    uiServer = http.createServer(async (req, res) => {
      const url = new URL(req.url, `http://${config.runtime.host}:${config.runtime.uiPort}`);
      try {
        if (req.method === "GET" && url.pathname === "/") {
          return serveFile(res, path.join(__dirname, "ui", "index.html"), "text/html; charset=utf-8");
        }
        if (req.method === "GET" && url.pathname === "/api/info") {
          return sendJson(res, 200, {
            ready: true,
            purpose: "Decide whether SmolLM3 is good enough for an optional 16 GiB local-brain tier.",
            notProven: "No 8 GiB default model is validated. The pet is not connected in M0C.",
            candidate: candidate.name,
            profile: {
              id: config.runtime.profile,
              cpuOnly: true,
              threads: config.runtime.threads,
              slots: config.runtime.parallelSlots,
              contextSize: config.runtime.contextSize,
            },
            modelLoaded: Boolean(modelServer?.child?.exitCode === null),
            prompts: prompts.qualityPrompts.map(({ id, text }) => ({ id, text })),
          });
        }
        if (req.method === "POST" && url.pathname === "/api/chat") {
          const body = await readBody(req);
          const message = typeof body.message === "string" ? body.message.trim() : "";
          if (!message) return sendJson(res, 400, { error: "message_required" });
          await ensureModel();
          conversation.push({ role: "user", content: `${message} /no_think` });
          res.writeHead(200, { "content-type": "text/plain; charset=utf-8", "transfer-encoding": "chunked", "cache-control": "no-store" });
          const result = await streamChat({
            baseUrl: `http://${config.runtime.host}:${port}`,
            candidate,
            messages: conversation,
            maxTokens: config.runtime.maxTokens,
            timeoutMs: config.runtime.requestTimeoutMs,
            onText: (chunk) => res.write(chunk),
          });
          conversation.push({ role: "assistant", content: result.content });
          res.end();
          return;
        }
        if (req.method === "POST" && url.pathname === "/api/score") {
          const body = await readBody(req);
          const allowed = ["character", "naturalness", "grounding", "repetition", "consistency"];
          const score = {};
          for (const key of allowed) {
            const value = Number(body[key]);
            if (!Number.isInteger(value) || value < 1 || value > 5) return sendJson(res, 400, { error: `invalid_${key}` });
            score[key] = value;
          }
          const result = { savedAt: new Date().toISOString(), candidate: candidate.name, profile: config.runtime.profile, score };
          fs.writeFileSync(path.join(resultsDir, "owner-smol-16gb-score.json"), `${JSON.stringify(result, null, 2)}\n`, "utf8");
          return sendJson(res, 200, { saved: true, average: Object.values(score).reduce((sum, value) => sum + value, 0) / allowed.length });
        }
        return sendJson(res, 404, { error: "not_found" });
      } catch (error) {
        if (!res.headersSent) return sendJson(res, 500, { error: error.message });
        res.end(`\n[ERROR] ${error.message}`);
      }
    });

    await new Promise((resolve, reject) => {
      uiServer.once("error", reject);
      uiServer.listen(config.runtime.uiPort, config.runtime.host, resolve);
    });
    const url = `http://${config.runtime.host}:${config.runtime.uiPort}/`;
    console.log(`[m0c-ui] ready ${url} (Smol 16 GiB optional-tier conversation; pet not connected)`);
    spawn("cmd.exe", ["/d", "/c", "start", "", url], { windowsHide: true, detached: true, stdio: "ignore" }).unref();
    await new Promise(() => {});
  } catch (error) {
    await cleanup();
    throw error;
  }
}

main().catch((error) => {
  console.error(`[m0c-ui] failed: ${error.stack || error.message}`);
  process.exitCode = 1;
});
