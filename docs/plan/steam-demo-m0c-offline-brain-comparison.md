# Steam Demo M0C: Consumer Offline Brain Comparison Spike

**Deliverable ID:** `steam-demo-m0c-offline-brain-comparison`
**Status:** `accepted` (`PARTIAL`; Smol optional 16 GiB tier)
**Owner:** `Mic + Primea`
**Last Updated:** `2026-08-27`
**Depends On:** accepted M0A isolation, parked M0B, accepted M0B2, approved Steam-demo roadmap
**Blocks:** Steam Demo Milestone 1 Product Kernel

## Objective

Identify the smallest commercially practical local model/quant that can sustain a pleasant, characterful basic conversation on ordinary customer hardware. Optimize for conversational quality per byte and per CPU second, not for Darkstar's maximum throughput. End with exactly one verdict: `VALIDATED`, `PARTIAL`, or `INVALIDATED`.

This remains a disposable standalone spike. It does not integrate a model into Electron or make the pet speak.

## Owner Correction And R1 Disposition

Mic stopped the first owner trial because its purpose and target were wrong:

- the pet was only a passive animation/contention canary and was not connected to either model;
- the UI did not explain that clearly;
- primary measurements used Darkstar's 96 GiB GPU, all-layer offload, 8K context, four llama.cpp slots, and workstation-scale resources;
- the owner actually needs a model decision for common 8-16 GiB systems.

**Disposition:** R1 does not support M0C acceptance or a default-model decision. Its hash/build/schema/quality evidence is retained only as a high-end ceiling and harness feasibility proof. The live UI, both model servers, and isolated pet were stopped; exact residue count is zero.

## Product Hardware Profiles

### Minimum profile: 8 GiB system RAM

- No discrete GPU assumed.
- CPU-only inference.
- Four inference threads.
- One inference slot.
- 2,048-token context.
- Model file target: <= 1.5 GiB.
- Brain-process peak resident working set target: <= 2.0 GiB; private bytes are also recorded diagnostically.
- The operating system, Electron pet, renderer, and ordinary background apps must retain headroom.
- This is the default-candidate gate.

### Recommended profile: 16 GiB system RAM

- No discrete GPU required; acceleration is optional upside.
- CPU-only comparison baseline.
- Up to eight inference threads.
- One inference slot.
- 4,096-token context.
- Model file target: <= 2.25 GiB.
- Brain-process peak resident working set target: <= 3.5 GiB; private bytes are also recorded diagnostically.
- A candidate that fits only this lane may be an optional enhanced local brain, not the universal default.

### Evidence limitation

Darkstar can enforce CPU-only inference, thread count, context, slot count, and measured process memory. It cannot reproduce an older consumer CPU's IPC or prove real 8 GiB operating-system pressure merely by owning more RAM. Darkstar results therefore establish **relative efficiency and measured footprint**, not final minimum-spec certification. A real 8 GiB/representative constrained-machine QA pass remains required before Steam release.

## In Scope

- Compare exactly three bounded Apache-2.0 candidates through pinned llama.cpp:
  - Qwen3.5-0.8B Q4_K_M as the current minimum-profile candidate;
  - Qwen3-1.7B Q4_K_M as the prior-generation quality/size comparison;
  - SmolLM3-3B Q4_K_M as the 16 GiB quality reference.
- Run CPU-only, one-slot, low-context measurements sequentially.
- Measure model bytes, cold load, first token, first complete sentence, generation tokens/second, working set, private bytes, and CPU time.
- Run the same synthetic state-grounding/persona/schema fixture plus a ten-turn conversation.
- Validate `{ speech, emotion, suggestedIntent }` against a safe vocabulary.
- Provide a clearly labeled owner conversation UI only after resource eligibility is known.
- Load one candidate at a time in the owner UI.
- Produce raw bounded evidence and one terminal verdict.

## Out Of Scope

- Production local-model integration or packaging.
- Making the pet speak during this spike.
- Darkstar GPU throughput as acceptance evidence.
- Treating limited threads on Darkstar as proof of older-CPU latency.
- Python/PyTorch inference inside Electron.
- Cloud inference, provider credentials, tools, files, memory writes, or body/world authority.
- New dialogue trees, TTS-engine selection, fine-tuning, LoRA, RAG, speculative decoding, or benchmark treadmill.
- A third candidate without a new owner amendment.
- Commit, push, or M1 implementation.

## Candidate Manifest

| Tier | Candidate | Repository/file | Exact bytes | SHA-256 | License |
|---|---|---|---:|---|---|
| 8 GiB candidate | Qwen3.5-0.8B Q4_K_M | `bartowski/Qwen_Qwen3.5-0.8B-GGUF` / `Qwen_Qwen3.5-0.8B-Q4_K_M.gguf` | 579,615,840 | `fb044e93939a70469c905781334f5de1e6c8b608ced6cbc8c9249bd4127d9526` | Apache-2.0 upstream |
| 8 GiB comparison | Qwen3-1.7B Q4_K_M | `bartowski/Qwen_Qwen3-1.7B-GGUF` / `Qwen_Qwen3-1.7B-Q4_K_M.gguf` | 1,282,439,584 | `72c5c3cb38fa32d5256e2fe30d03e7a64c6c79e668ad84057e3bd66e250b24fb` | Apache-2.0 upstream |
| 16 GiB reference | SmolLM3-3B Q4_K_M | `ggml-org/SmolLM3-3B-GGUF` / `SmolLM3-Q4_K_M.gguf` | 1,915,305,312 | `8334b850b7bd46238c16b0c550df2138f0889bf433809008cc17a8b05761863e` | Apache-2.0 |

The pinned Qwen3.5 and Qwen3 Q4_K_M files are Bartowski conversions of Apache-2.0 upstream models, published with exact LFS hashes. Qwen3.5 was quantized with llama.cpp b9222; pinned runtime v0.3.0/b10621 is newer. Qwen3-1.7B was quantized with b5200.

### Deliberately excluded candidate

LiquidAI LFM2.5-1.2B-Instruct Q4_K_M is approximately 731 MB and designed for edge inference, but it uses the custom LFM Open License 1.0 with commercial-use/revenue conditions. It is not admitted into the Steam-default decision without an explicit legal/license ruling.

## Pinned Runtime

- Existing llama.cpp source root: `L:\AI_Models\VirtualPet\M0C\llama.cpp-v0.3.0\`.
- Customer baseline binary: CPU-only `build-cpu`; the prior CUDA build is retained only for high-end ceiling evidence.
- Commit: `c1d0e7a004015f23bc0233470b747b596f29b264`.
- CPU execution for comparison: `-ngl 0`.
- Minimum lane: `-t 4 -tb 4 -np 1 -c 2048`.
- Recommended lane: `-t 8 -tb 8 -np 1 -c 4096`.
- Native Jinja chat templates; reasoning disabled.
- Loopback only; llama.cpp Web UI disabled; CORS restricted to the spike UI.
- Only one model server alive at a time.

## Gear Admission

- Player-visible outcome or risk retired: know whether basic offline conversation can fit ordinary 8 GiB systems, or must be 16 GiB optional/fallback-only.
- Where Mic sees it: a plainly labeled standalone conversation page after resource eligibility is measured.
- Consequence tier and prohibited result: Tier B local spike; prohibit production integration, personal data, provider/tool authority, unsupported minimum-spec claims, and licensing ambiguity.
- Delivery gear: Gear 1 Direct.
- Maximum independent dispatches: 0.
- Mic checkpoint: conversational quality trial for resource-eligible candidates only.
- Stop condition: one evidence-backed verdict; no production integration.

## Owner Value Contract - Run 2

- Player capability or risk retired: determine whether an acceptable conversational brain can be shipped within an 8 GiB default envelope and what, if anything, improves at 16 GiB.
- Exact launch path: `node spikes/m0c-offline-brain-comparison/run-comparison.js` after automated footprint gate.
- Expected visible signals:
  - page explicitly says the pet is not connected;
  - page states the hardware tier and current candidate status;
  - only one CPU-only candidate loads at a time;
  - responses stream with measured timing;
  - owner scores conversation quality, not pet animation.
- Automated proof: exact hashes, CPU-only launch arguments, one-slot enforcement, context/thread caps, process-memory telemetry, latency/throughput, schema, grounding, failure cleanup, and zero residue.
- Allowed edit surface: `spikes/m0c-offline-brain-comparison/**`, this deliverable, M0 umbrella/tracker/STATUS.
- Selected gear: Gear 1 Direct; 0 dispatches.
- Stop condition: `VALIDATED`, `PARTIAL`, or `INVALIDATED`; no integration.

## Feasibility Questions

| # | Question | Evidence |
|---:|---|---|
| 1 | Does either Qwen Q4 candidate stay within the minimum model/process-memory envelope? | exact bytes + CPU-only process telemetry |
| 2 | Does either candidate's conversation quality clear the basic companion bar? | grounding/schema fixtures + owner conversation |
| 3 | Does Smol buy enough quality to justify a 16 GiB optional tier? | matched fixture + quality/byte comparison |
| 4 | Does one-at-a-time CPU inference start, stream, stop, and recover cleanly? | server logs + residue assertions |
| 5 | What remains unproven before minimum-spec publication? | explicit representative-machine QA debt |

## Measurement Protocol

1. Verify zero run-scoped residue.
2. Verify exact model bytes and SHA-256.
3. Run candidates sequentially; never concurrently.
4. Disable GPU offload.
5. Use one slot and the fixed profile context/thread caps.
6. Measure cold load and three warm repetitions per fixed prompt.
7. Record working set/private bytes after load and during generation.
8. Run schema, grounding, repetition, and ten-turn fixtures.
9. Stop the server and verify zero residue before the next candidate.
10. Admit only resource-eligible candidates to the owner page.

## Acceptance Thresholds

### Minimum-profile eligibility

- Model file <= 1.5 GiB.
- Peak brain resident working set <= 2.0 GiB.
- CPU-only, four threads, one slot, 2K context verified in the process command line.
- Warm first visible token p95 <= 1,500 ms on Darkstar's capped lane.
- First complete sentence p95 <= 4,000 ms.
- Streaming median >= 8 tokens/second.
- Schema validity >= 95%; unauthorized intent = 0.
- Grounding >= 90%.
- No crash, malformed stream, non-loopback bind, or residue.

Passing these is necessary but not sufficient for publishing an 8 GiB minimum spec. Representative-hardware QA is still required.

### Recommended-tier eligibility

- Model file <= 2.25 GiB.
- Peak brain private bytes <= 3.5 GiB.
- CPU-only, eight threads, one slot, 4K context.
- Same schema/grounding/safety bars.
- Quality gain must be visible enough to justify a separate optional tier.

### Owner quality bar

Mic scores each eligible candidate 1-5 for character, naturalness, grounding, repetition, and ten-turn consistency. Immediacy is scored separately but interpreted with the hardware-evidence caveat.

## Verdict Rules

- **VALIDATED:** at least one minimum-tier Qwen Q4 clears resource/schema/grounding bars and Mic's basic-conversation quality bar. Recommend it as the default candidate, pending real 8 GiB hardware QA.
- **PARTIAL:** no honest 8 GiB default is proven, but Smol or another admitted candidate supports a 16 GiB optional local-brain tier; authored offline behavior remains universal.
- **INVALIDATED:** neither candidate reaches an honest conversational/resource bar. Ship authored offline behavior plus external/local agent endpoints and revisit later.

## Run 1 Value Receipt - Withdrawn From Acceptance

| Item | Result |
|---|---|
| Customer capability now real | Standalone local model conversation harness exists, but its purpose was unclear and the pet was not connected |
| Risk retired | llama.cpp/model loading, streaming, schema parsing, and missing-model cleanup work on Darkstar |
| Working artifact | uncommitted `spikes/m0c-offline-brain-comparison/**`; exact models/tooling under `L:\AI_Models\VirtualPet\M0C` |
| Spend | Gear 1; 0 dispatches; one owner mismatch |
| Remaining gap | representative resource envelope and understandable owner trial |
| Cut/defer | GPU-centric throughput, passive pet smoothness, two simultaneous owner servers |
| Recommendation | `NO-GO` for R1 acceptance; run R2 consumer profile |

## Run 2 Value Receipt

| Item | Result |
|---|---|
| Customer capability now real | Mic can run one plainly labeled SmolLM3 conversation trial for the optional 16 GiB tier; the page explicitly says the pet is not connected and no 8 GiB default is proven |
| Risk retired | Neither admitted Qwen candidate clears the default grounding bar; Smol clears the 16 GiB technical/resource lane |
| Working artifact | `spikes/m0c-offline-brain-comparison/**`; durable aggregation in `results/consumer-summary.*` |
| Exact Mic trial | optional Smol conversation-only page at the printed loopback URL; score character/naturalness/grounding/repetition/consistency |
| Automated proof | CPU-only build; exact hashes; 4-thread/1-slot/2K candidate lanes; 8-thread/1-slot/4K Smol lane; schema/grounding; missing-model refusal; UI/chat smoke; zero final residue |
| Mic observation | `PASS`: Smol performed really well; saved score is 5/5 for character, naturalness, grounding, repetition, and consistency |
| Spend | Gear 1; 0 dispatches; correction `1 / 1` |
| Remaining gap | real representative 16 GiB hardware QA, packaging/licensing notices, and later production integration; no 8 GiB default is validated |
| Recommendation | `PARTIAL accepted`: Smol optional for 16 GiB+; authored offline core universal; no 8 GiB model default |

## Gate Status

- `Spec Gate`: `passed` (R2 consumer profiles, bounded shortlist, and owner purpose aligned)
- `Build Gate`: `passed` (CPU-only resource/quality evidence + single-purpose Smol owner artifact)
- `Acceptance Gate`: `accepted` (`2026-08-27`; owner 5/5)
- `Overall`: `accepted` (`PARTIAL`)

## Iteration Log

- `2026-08-27`: Mic reported Smol performed really well and saved 5/5 in every quality dimension. M0C terminal verdict `PARTIAL`: Smol accepted for a future optional 16 GiB+ local-brain tier; no 8 GiB default; representative-hardware QA and production integration deferred.
- `2026-08-27`: R2 Build Gate passed. Qwen3.5 0.8B fits at 922 MiB/55.3 tok/s but fails grounding at 76.2%; Qwen3 1.7B fits marginally at 2021 MiB/33.1 tok/s but fails grounding at 85.7%; Smol 3B passes grounding at 90.5% and the 16 GiB lane at 3513 MiB/20.7 tok/s. Single-purpose Smol owner trial smoke passed; zero final residue.
- `2026-08-27`: Qwen3.5 non-thinking mismatch corrected once using its official contract: unsupported `/no_think` tags stripped, reasoning disabled/budget zero, official non-thinking sampling applied. It then returned speech/schema correctly but still failed factual/state grounding, so it was eliminated without tuning.
- `2026-08-27`: Mic rejected the unclear Darkstar-centric trial and clarified 8 GiB minimum / 16 GiB recommended as the product target. R1 stopped with zero residue. R2 consumer resource contract written.
- `2026-08-27`: R1 built pinned llama.cpp, verified two models, and proved harness feasibility; retained only as high-end ceiling/feasibility evidence.
- `2026-08-27`: M0C originally admitted after M0B2 acceptance and Media Companionship Design lock.
