# M0C Offline Brain Comparison Spike

Disposable standalone comparison for the Virtual Pet M0C verdict. It tests conversation quality and resource efficiency; it does not connect the pet to a model or integrate production runtime code.

## Pinned authority

- Deliverable: `docs/plan/steam-demo-m0c-offline-brain-comparison.md`
- llama.cpp: v0.3.0 / `c1d0e7a004015f23bc0233470b747b596f29b264`, CPU-only build for customer-baseline evidence
- Qwen3.5-0.8B Q4_K_M and Qwen3-1.7B Q4_K_M minimum candidates; SmolLM3-3B Q4_K_M recommended-tier reference
- Models/tooling live under `L:\AI_Models\VirtualPet\M0C`
- Public loopback only; no credentials or personal memory
- Baseline lane: CPU-only, four threads, one slot, 2K context, one model at a time

## Commands

```bash
node spikes/m0c-offline-brain-comparison/test-harness.js
node spikes/m0c-offline-brain-comparison/run-automated.js
node spikes/m0c-offline-brain-comparison/run-automated.js --candidate=qwen35-q4
node spikes/m0c-offline-brain-comparison/run-recommended-profile.js
node spikes/m0c-offline-brain-comparison/run-comparison.js
```

The automated lane runs candidates sequentially and writes bounded evidence under `results/`; candidate-specific runs survive the host time cap. `results/consumer-summary.*` is the compact durable aggregation. The owner UI now tests only resource-eligible SmolLM3 as a disclosed 16 GiB optional-tier candidate and states plainly that the pet is not connected.

## Verdict

Automated evidence does not validate an 8 GiB default. Pending Smol's optional-tier owner score and representative low-memory hardware QA. Final status must be exactly `VALIDATED`, `PARTIAL`, or `INVALIDATED`.
