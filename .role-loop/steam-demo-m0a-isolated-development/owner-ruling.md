# M0A Owner Re-Scope Ruling

- Date: 2026-08-26
- Owner: Mic
- Decision: **Re-scope M0A to Gear 2 after the v1 risk review and successful Windows/Electron spike.**
- Reason: the isolation authority is now settled; preserving strict Gear-3 choreography would require a fourth independent dispatch without adding proportionate value.
- Build owner: Primea, direct in the current session against `plan-v2.md`.
- Independent dispatch budget: **2 total transitional M0A dispatches**:
  1. v1 pre-build risk reviewer (spent; `BLOCKED`, findings incorporated)
  2. one fresh focused source-freeze reviewer (reserved)
- Correction budget: v2 consumed M0A's one bounded correction cycle. Any repeated same-family failure stops for Mic.
- Spec Gate: **passed** for the exact plan-v2 edit surface and acceptance bar.
- External/live authority: none. No provider, credential, live vault, commit, push, or canonical-evidence mutation is authorized.
- Owner Acceptance Gate remains pending the real-app test card and authorized non-secret sentinel hash.

This ruling supersedes Gear-3 role choreography for M0A only. `plan-v1.md` and its blocked risk review remain historical evidence; `plan-v2.md` remains the technical implementation authority.
