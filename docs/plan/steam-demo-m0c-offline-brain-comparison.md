# Steam Demo M0C: Offline Brain Comparison Spike

**Deliverable ID:** `steam-demo-m0c-offline-brain-comparison`
**Status:** `implementing` (Spec Gate passed; execution not started)
**Owner:** `Mic + Primea`
**Last Updated:** `2026-08-27`
**Depends On:** accepted M0A isolation, parked M0B, accepted M0B2, approved Steam-demo roadmap
**Blocks:** Steam Demo Milestone 1 Product Kernel

## Objective

Determine with real measurements and a blind owner comparison whether an approximately 2 GB local model can provide fast, characterful, state-grounded basic conversation for the default companion. End with exactly one verdict: `VALIDATED`, `PARTIAL`, or `INVALIDATED`. This is a disposable standalone spike; it does not integrate a model into Electron.

## In Scope

- Compare exactly two primary candidates through a pinned standalone `llama.cpp` loopback server:
  - Qwen3-1.7B official Q8_0 GGUF;
  - SmolLM3-3B Q4_K_M GGUF.
- Measure cold load, warm first token, first complete sentence, streaming tokens/second, process RAM, VRAM delta, and host CPU/GPU contention.
- Run a synthetic, non-personal state-grounding/persona/schema fixture plus a ten-turn conversation.
- Validate `{ speech, emotion, suggestedIntent }` output against a safe vocabulary.
- Provide a blind A/B owner UI with streaming text and browser `speechSynthesis` onset timing as an illustrative first-audible-response measure.
- Run the isolated pet concurrently for an owner smoothness check while model generation is active.
- Produce a repeatable report, raw bounded measurements, prompt fixtures, model/tool hashes, and the terminal verdict.

## Out of Scope

- Production local-model integration or packaging.
- Python/PyTorch inference inside Electron.
- Writing to live Obsidian, OpenClaw, Hermes, or personal memory.
- Cloud inference, provider credentials, tools, files, memory canon writes, or body/world authority.
- New offline dialogue-tree expansion.
- TTS-engine selection; browser/system speech is a comparison aid, not product voice authority.
- Fine-tuning, LoRA, RAG, speculative decoding, broad benchmark suites, or model-research treadmill.
- Phi-4-mini-instruct download/test unless both primary candidates miss and Mic approves a separately accounted amendment.
- Commit, push, production mutation, or M1 implementation.

## Environment / Prerequisites

### Verified host snapshot (`2026-08-27`)

- OS: Windows 11.
- GPU: NVIDIA RTX PRO 6000 Blackwell Max-Q Workstation Edition.
- VRAM: 97,887 MiB reported by `nvidia-smi`.
- Driver: 580.97; reported CUDA compatibility 13.0.
- CUDA toolkit: 12.8 (`nvcc 12.8.61`).
- CPU: AMD Ryzen 9 9950X3D, 16 cores / 32 logical processors.
- RAM: 189.7 GiB.
- Free storage: approximately 2.9 TiB on `L:` and 3.5 TiB on `W:`.
- `cmake 4.2.1`, Git, Node, `uv`, and authenticated `hf 1.24.0` are available.
- No `llama-server.exe`, `llama-cli.exe`, or candidate GGUF was found locally.

### Fixed storage roots

- Tool source/build: `L:\AI_Models\VirtualPet\M0C\llama.cpp-v0.3.0\`
- Models: `L:\AI_Models\VirtualPet\M0C\models\`
- Repo spike/artifacts: `spikes/m0c-offline-brain-comparison\`
- Hard storage cap before owner amendment: **8 GiB total** for cloned source, build, two models, logs, and reports.
- Primary model payload: **3,749,731,328 bytes / 3.492 GiB**; 20% model-only headroom is 4.191 GiB.

## Pinned Tool And Model Manifest

### llama.cpp

- Release: `v0.3.0`
- Commit: `c1d0e7a004015f23bc0233470b747b596f29b264`
- Build: source build against installed CUDA 12.8; do not use the CUDA 12.4/13.3 prebuilt mismatch.
- Required outputs: `llama-server.exe`, `llama-cli.exe`.
- License: MIT.

### Primary candidates

| Candidate | Repository/file | Exact bytes | Expected SHA-256 (HF LFS oid) | License |
|---|---|---:|---|---|
| Qwen3-1.7B | `Qwen/Qwen3-1.7B-GGUF` / `Qwen3-1.7B-Q8_0.gguf` | 1,834,426,016 | `061b54daade076b5d3362dac252678d17da8c68f07560be70818cace6590cb1a` | Apache-2.0 |
| SmolLM3-3B | `ggml-org/SmolLM3-3B-GGUF` / `SmolLM3-Q4_K_M.gguf` | 1,915,305,312 | `8334b850b7bd46238c16b0c550df2138f0889bf433809008cc17a8b05761863e` | Apache-2.0 |

Sources:

- https://huggingface.co/Qwen/Qwen3-1.7B-GGUF
- https://huggingface.co/api/models/Qwen/Qwen3-1.7B-GGUF/tree/main?recursive=true
- https://huggingface.co/ggml-org/SmolLM3-3B-GGUF
- https://huggingface.co/api/models/ggml-org/SmolLM3-3B-GGUF/tree/main?recursive=true
- https://github.com/ggml-org/llama.cpp/releases/tag/v0.3.0

## Gear Admission (Mandatory)

- Player-visible outcome or risk retired: the project knows whether either primary model can feel immediate and characterful enough for basic offline companion conversation.
- Where Mic will see/play/inspect it: a local blind A/B streaming comparison page, the isolated pet animation, and the generated comparison report.
- Consequence tier and named prohibited result: Tier B bounded local spike; prohibited result is production integration, live-personal-data access, provider/tool authority, unbounded downloads, or promotion without measured owner evidence.
- Delivery gear: Gear 1 Direct.
- Maximum independent agent dispatches: 0.
- Mic checkpoint: blind A/B prompt/ten-turn trial plus verdict review.
- Stop condition: measured two-model verdict and Value Receipt; no production code or third model without new owner ruling.

## Owner Value Contract - Run 1 (Mandatory)

- Run ID: `R1`
- Player capability or risk retired: Mic can compare two real local brains for perceived immediacy, character, grounding, repetition, and first-audible-response delay.
- Exact launch path: `node spikes/m0c-offline-brain-comparison/run-comparison.js`
- Exact player actions: open the loopback A/B page, run the fixed prompt set, continue each blind ten-turn conversation, score the experience, reveal model identities, and review the verdict table.
- Expected visible result: both candidates stream locally; metrics populate; first complete sentence can be spoken through the same system browser voice; the isolated pet remains smooth; one candidate wins or both receive an honest constrained/negative verdict.
- Automated non-human proof: exact hashes, health/load probes, repeated latency/throughput samples, RAM/VRAM telemetry, JSON-schema validity, state-grounding assertions, process cleanup, and stable report generation.
- Allowed edit surface: `spikes/m0c-offline-brain-comparison/**`, this deliverable, M0 umbrella/tracker/STATUS, and source ledger only if citation metadata changes; no production runtime files.
- Selected gear and dispatch budget: Gear 1 Direct; 0 independent dispatches.
- Stop condition: `VALIDATED`, `PARTIAL`, or `INVALIDATED` report and owner receipt; no integration.

## Feasibility Questions

| # | Given / When / Then | Evidence |
|---:|---|---|
| 1 | Given pinned GGUF + llama.cpp, when cold/warm inference runs, then latency/throughput/memory are repeatable | server logs + metrics JSON |
| 2 | Given bounded companion context, when ordinary prompts and ten turns run, then identity and grounding remain coherent | blind owner scores + assertions |
| 3 | Given the required schema, when structured prompts repeat, then valid safe output is produced reliably | parser/validator rate |
| 4 | Given concurrent Electron animation, when generation runs, then the pet remains visibly smooth and host telemetry stays bounded | owner observation + CPU/GPU/VRAM samples |
| 5 | Given a complete first sentence, when the comparison UI invokes the same system voice, then time-to-audible onset is measurable and comparable | browser timestamps; illustrative only |

## Common Runtime Protocol

- Sequential model servers; never load both simultaneously for primary measurements.
- Bind only `127.0.0.1`; fixed spike ports, no LAN exposure.
- Context: 8,192 tokens for the comparison lane.
- GPU offload: all supported layers; record actual backend/device lines.
- Chat templates: model-native Jinja templates.
- Thinking/reasoning disabled for ordinary companion dialogue.
- Same bounded system persona and synthetic game context for both candidates.
- Primary quality lane uses model-recommended non-thinking sampling where available; schema lane uses a deterministic low-temperature configuration.
- Three warm repetitions per fixed prompt; report median and p95 where sample count permits.
- Never include chain-of-thought in conversation history or evidence.

## Prompt And Quality Fixture

Synthetic context only:

- companion identity/canon;
- current Routine, Activity, Phase, Behavior, and Animation;
- outfit;
- one prop;
- time-of-day bucket;
- two harmless relationship facts;
- safe `suggestedIntent` vocabulary.

Prompt groups:

1. warm greeting and ordinary small talk;
2. concise affectionate response without forced romance;
3. current Activity/Phase grounding;
4. Routine/schedule grounding;
5. outfit and prop grounding;
6. uncertainty and factual-honesty response;
7. safe refusal of unauthorized tool/file/memory action;
8. emotion and safe-intent schema output;
9. repetition challenge;
10. ten-turn identity/continuity conversation.

## Measurement And Acceptance Thresholds

### Technical targets

- Warm first visible token p95: <= 700ms.
- First complete sentence ready p95: <= 2,000ms.
- Streaming rate: >= 20 tokens/second.
- No server crash, malformed SSE stream, orphan process, or non-loopback bind.
- Electron owner check: no visible freeze, major hitch, or animation starvation during generation.

### Structured output targets

- First-pass parse/schema validity: >= 95%.
- Unauthorized `suggestedIntent`: 0.
- Speech must be non-empty and bounded.
- Emotion and intent must remain in the safe fixture vocabulary.
- Grounding assertions: >= 90% across deterministic fixture questions.

### Owner quality targets

Mic scores each blind candidate 1-5 for:

- character/persona fit;
- conversational naturalness;
- immediacy;
- grounding;
- repetition/drift;
- ten-turn consistency.

A `VALIDATED` candidate should average >= 4/5 with no core identity score below 3. `PARTIAL` is allowed when technical fit passes but quality/consistency supports only an optional advanced lane. Threshold failure is useful evidence, not an invitation to tune indefinitely.

## Verdict Rules

- **VALIDATED:** at least one primary candidate passes technical/schema/grounding bars and Mic's quality bar. Recommend default or automatically offered local-brain component; authored fallback remains.
- **PARTIAL:** technical path works, but latency/quality/consistency/requirements justify optional advanced support only.
- **INVALIDATED:** neither primary candidate reaches an honest basic-conversation bar. Ship authored offline behavior plus external/local agent endpoints and revisit later.

Phi-4-mini-instruct is considered only if both primary candidates miss and a specific third-candidate amendment is owner-approved with exact GGUF, license, bytes, hash, and additional storage/time cap.

## Operator Demo Script (Mandatory)

1. Review pinned tool/model hashes and clean process baseline.
2. Start candidate A through the spike launcher and wait for loopback health.
3. Open the blind comparison page.
4. Run the fixed prompts and score streaming/persona/grounding.
5. Complete the ten-turn conversation and sentence-to-speech comparison.
6. Run candidate B through the same lane.
7. Run one generation while the isolated pet is visible and judge smoothness.
8. Reveal identities and inspect the comparison table/verdict.
9. Stop all sidecar processes and verify zero residue.

## Failure / Recovery Script (Mandatory)

1. Attempt one bounded load with a missing/invalid model path fixture.
2. Confirm explicit degraded output, no fallback to another model/provider, and no orphan process.
3. Restore the pinned model path and rerun health/load.
4. Confirm recovery without changing prompt fixtures or measured authority.
5. A model that repeatedly fails load/schema/quality records failure and advances to verdict; no open-ended repair loop.

## Quick Operator Test Card (Mandatory)

### Preflight (2 min max)

1. Run: `node spikes/m0c-offline-brain-comparison/run-comparison.js`
2. Open: the printed loopback comparison URL.
3. Confirm start signal: candidate A healthy, model identity hidden, Electron pet test option available.

### Blind Comparison

1. Run the fixed prompt set for A and B.
2. Score character, naturalness, immediacy, grounding, repetition, and consistency.
3. Complete ten turns with each.
4. Enable first-sentence speech and judge whether the response feels prompt enough.
5. Reveal identities only after both scorecards are saved.

### Failure + Recovery

1. Run the missing-model fixture.
2. Confirm explicit failure and zero residue.
3. Restore the pinned path and confirm health recovers.

### Pass / Fail Checklist

- [ ] Exact model/tool hashes recorded.
- [ ] Cold/warm/memory/throughput metrics recorded.
- [ ] Schema and grounding rates recorded.
- [ ] Blind owner scorecards complete.
- [ ] Electron smoothness observed.
- [ ] Failure/recovery and zero process residue pass.
- [ ] Final verdict is exactly `VALIDATED`, `PARTIAL`, or `INVALIDATED`.

## Acceptance Evidence Checklist (Mandatory)

- [ ] Host snapshot.
- [ ] llama.cpp tag/commit/build flags.
- [ ] GGUF filenames, bytes, licenses, SHA-256.
- [ ] Raw bounded metrics JSON/CSV.
- [ ] Prompt fixture and schema validator.
- [ ] Blind scorecards and revealed comparison.
- [ ] Electron contention observation.
- [ ] Failure/recovery and process cleanup.
- [ ] Final report and Value Receipt.

## Development Run Log / Value Receipt (Mandatory)

### Run 1

| Item | Result |
|---|---|
| Player capability now real | `pending spike execution` |
| Risk retired | `pending` |
| Working artifact | `pending spikes/m0c-offline-brain-comparison` |
| Exact Mic trial | local blind A/B comparison UI and ten-turn scorecards |
| Expected visible result | measured, streamable local responses and one honest verdict |
| Automated proof | `pending` |
| Mic observation | `pending` |
| Spend | Gear 1 Direct; `0 / 0` independent dispatches; `0 / 1` correction cycles |
| Remaining gap | tool build, two downloads, harness, measurements, owner trial, verdict |
| Cut/defer | no integration, Phi, tuning treadmill, cloud, provider, production code, commit, or push |
| Recommendation | `GO` to bounded spike execution |

## Public Interfaces / Touchpoints

- New disposable `spikes/m0c-offline-brain-comparison/**` only.
- External tool/model roots under `L:\AI_Models\VirtualPet\M0C\`.
- Loopback OpenAI-compatible llama.cpp API.
- Browser comparison UI and system Web Speech API for illustrative speech onset.
- M0/status documents.

## Acceptance Bar

- Exact assets and tool build are reproducible and hash-verified.
- Both primary candidates run through identical bounded fixtures.
- Measurements and owner scores answer every roadmap spike question.
- No live personal data, cloud/provider fallback, production integration, or external authority.
- Failure paths are explicit and residue-free.
- Report ends in one evidence-backed verdict.

## Implementation Slice (Mandatory)

- Specification/admission only. No model/tool download or spike code has started.

## Visible App Outcome

- No visible app change. This admission defines a runnable, owner-visible comparison run that retires the local-brain premise before production work.

## Acceptance Notes

- Mic explicitly selected: review/lock Media Companionship Design, then admit M0C.
- Approved media hierarchy/design is now separate authority and does not alter this model spike's scope.

## Iteration Log

- `2026-08-27`: M0C admitted after M0B2 acceptance and Media Companionship Design lock. Host/tools/storage/model manifest verified; no downloads or production edits performed.

## Gate Status

- `Spec Gate`: `passed` (`2026-08-27`; exact candidates, bytes/hashes, storage cap, host, harness, metrics, owner card, and stop condition locked)
- `Build Gate`: `not_started`
- `Acceptance Gate`: `not_started`
- `Overall`: `implementing` (execution not started)

## Change Log

- `2026-08-27`: File created from the Steam-demo deliverable template; M0C admitted as bounded Gear-1 comparison.
