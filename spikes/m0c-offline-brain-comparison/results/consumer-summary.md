# M0C Consumer Offline Brain Summary

## What this spike tests

Which local model gives the best basic companion conversation per byte and CPU second on common customer hardware. The pet is **not connected** during M0C; production integration remains out of scope.

## Target profiles

- Minimum: 8 GiB system RAM, CPU-only, 4 threads, 1 slot, 2K context.
- Recommended: 16 GiB system RAM, CPU-only baseline, 8 threads, 1 slot, 4K context.
- Darkstar establishes relative efficiency and measured process footprint. A real representative machine is still required before publishing either hardware spec.

## Results

| Candidate | Model | Peak resident | First token p95 | First sentence p95 | Median generation | Schema | Grounding | Disposition |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Qwen3.5-0.8B Q4_K_M | 0.540 GiB | 922.2 MiB | 94.2 ms | 740.3 ms | 55.3 tok/s | 100% | 76.2% | Eliminated: hallucinates state/weather and misses grounding |
| Qwen3-1.7B Q4_K_M | 1.194 GiB | 2021.0 MiB | 229.3 ms | 743.2 ms | 33.1 tok/s | 100% | 85.7% | Eliminated: authored identity surrender; marginal 8 GiB resident budget |
| SmolLM3-3B Q4_K_M | 1.784 GiB | 3367.5 MiB | 203.9 ms | 1133.2 ms | 19.3 tok/s | 100% | 90.5% | Does not qualify as conservative 8 GiB default; advances to 16 GiB optional tier |

### Smol 16 GiB recommended lane

CPU-only, 8 threads, 1 slot, 4K context:

- peak resident: 3513.1 MiB;
- first token p95: 685.5 ms;
- first sentence p95: 1457.3 ms;
- median generation: 20.7 tok/s;
- resource fit: PASS;
- latency fit: PASS.

## Owner result

Mic scored SmolLM3 **5/5** for character, naturalness, grounding, repetition, and consistency and reported that it performed really well.

## Final disposition

- **8 GiB universal default:** not validated.
- **16 GiB optional local brain:** SmolLM3-3B Q4_K_M is technically eligible and owner-accepted.
- **Universal offline experience:** authored personality/behavior remains required regardless of the local-brain outcome.
- **Publication:** no minimum/recommended spec may be published from Darkstar alone; representative-hardware QA remains mandatory.

## M0C verdict: PARTIAL

No universal 8 GiB local brain is validated. SmolLM3 is approved as the optional 16 GiB candidate, pending representative-hardware QA before release. Authored offline personality and behavior remain universal.
