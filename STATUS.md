# STATUS.md — virtual-pet

> Since `2026-08-25` (Mic's directive): AI session status updates go to THIS
> file, not `AGENTS.md`. Do not write status updates to `AGENTS.md`.
> `AGENTS.md` is static project/process authority and routes agents to the
> proportional workflow; this file alone owns current state.

## Current Deliverable
- `steam-demo-m0-truth-before-production`
- Workflow State: `specifying` (M0A accepted; M0B/M0C pending separate admission)
- Product Authority: `docs/plan/00-product-vision.md`
- Steam Demo Roadmap: `docs/plan/00-steam-demo-roadmap.md`
- Last Completed Deliverable: `14ab-active-window-avoidance` (closed 2026-03-09)
- Prior Active Deliverable: `14b-event-driven-watch-behavior` (`blocked`; one M0 close-or-park attempt remains)

## Gate Status (`steam-demo-m0-truth-before-production`)
- `M0A Spec Gate`: `passed` (`2026-08-26`; plan v2 exact surface)
- `M0 umbrella Spec Gate`: `in_progress` (M0B/M0C remain)
- `M0A Build Gate`: `passed_by_owner_override` (`2026-08-26`; 0 P0/P1; test-only P2 logged)
- `M0A Acceptance Gate`: `accepted` (`2026-08-27`; GO with UX debt)
- Mic re-scoped the now-settled M0A boundary to Gear 2: Primea direct build plus one fresh final focused review. Product edits are authorized only on plan v2's exact surface. M0B/M0C remain Gear-1 direct work.

## Approved Product Direction (`2026-08-25`)
**A living AI companion for your desktop**, built as five reinforcing layers:

- Mind: authored local personality, optional local brain, generic agent endpoint, Hermes/OpenClaw adapters.
- Body: one authored heroine with animation, outfits, touch, text, and voice.
- Life: a self-sufficient real-time day with sleep/wake, meals, hobby/work, leisure, and wind-down.
- World: touch, food, props, activity scenes, and desktop/media context.
- Toybox: data-driven content packs that mature into DLC, community mods, then permissioned plugins.

The Steam demo container is **One Day With Her**. Normal play follows real local time; deterministic accelerated preview/test mode proves the full day.

## Current Build Outcome
**M0A accepted** — Mic gave `GO with UX debt` after the real sentinel-backed trial proved exact isolated paths, clean exit, zero residue, contained reflections, unchanged live sentinel, and unchanged canonical evidence. The missing reflection action and contradictory locked control faces remain explicit nonblocking debt.

## Workflow Reset Value Receipt

| Item | Result |
|---|---|
| Player capability now real | Future development runs must end runnable with an exact Mic trial; player-facing work cannot advance on tests/docs alone |
| Risk retired | Full Architect/Builder/Critic is no longer the default; stale rolling status was removed from `AGENTS.md`; same-family work stops after one correction |
| Working artifact | `AGENTS.md`, `docs/plan/00-development-workflow.md`, deliverable template, ADR-0024, and M0 gear/value contracts |
| Exact Mic trial | Read the Gear selector and Value Receipt sections; confirm M0A is Gear 3 while M0B/M0C are Gear 1 |
| Expected visible result | Clear 0/1/3 dispatch budgets, one-correction cap, and a required answer to "what did my money buy?" after every run |
| Automated proof | Roadmap citations `8/8`; local links `75` with `0` missing; `18` changed text files with `0` trailing-whitespace findings; authority checks `11/11`; `git diff --check` passed; no production-source changes |
| Mic observation | `pass` - Mic gave `GO` to adopt this workflow for M0 |
| Spend | Gear 1 Direct; `0` independent agent dispatches; `0` correction cycles; model token/wall-time totals not exposed |
| Remaining gap | Workflow reset accepted; current M0A architecture receipt is below |
| Cut/defer | No global skill/profile change; no production code; no commit/push; no full-loop dispatch for M0B/M0C |
| Recommendation | `GO accepted` - use this policy for M0 and review its value after the M0 checkpoints |

## M0A Architecture / Spike Value Receipt

| Item | Result |
|---|---|
| Player capability now real | None yet; this prerequisite run retired the Windows/Electron feasibility premise before product code |
| Risk retired | Proven that a pre-ready Electron child can bind user data, session data, crash dumps, and logs under one profile root; invalid overlap can stop before `ready`; credential canaries can be stripped; launcher exits without child residue |
| Working artifact | `.role-loop/steam-demo-m0a-isolated-development/plan-v2.md` and `spikes/spike-result.json` |
| Exact trial | `node .role-loop/steam-demo-m0a-isolated-development/spikes/run-electron-pre-ready-spike.js` |
| Expected result | Exit `0`; 12/12 checks true; valid child `0`; invalid child `41`; zero process residue |
| Automated proof | Spike passed 12/12; repository and normal candidate manifests unchanged; no unexpected product-source changes; v1 review recorded six blocking findings |
| Mic observation | `pass` - Mic selected Gear 2 direct build plus one fresh final review |
| Spend | 1 independent risk-review dispatch (13m44s); 1/1 correction cycle; token count not exposed |
| Remaining gap | Direct product implementation, source-freeze review, and owner app trial |
| Cut/defer | No arbitrary roots, automatic deletion, general sandbox, provider tests, model-cache behavior, packaging, canonical evidence refresh, commit, or push |
| Recommendation | `GO accepted` - build plan v2 directly; reserve the second and final M0A dispatch for source freeze |

## M0A Direct Build Value Receipt (Source Freeze)

| Item | Result |
|---|---|
| Player capability now real | `npm start` opens the real pet in a unique isolated profile; Status exposes profile/settings/log/acceptance roots; normal mode is explicit |
| Risk retired | Profile ownership and Electron paths bind before readiness; credential env is stripped; settings/memory/setup/log writers fail closed; ordinary acceptance cannot rewrite tracked evidence |
| Working artifact | `runtime-profile-policy.js`, `scripts/launch-isolated-profile.js`, guarded runtime consumers, visible Status rows, and M0A checks |
| Exact trial | `npm start` -> tray `Status` -> `Paths / Sources` -> `Run Reflection Now` -> tray `Quit` |
| Expected visible result | Pet runs offline; Profile Mode is `isolated`; every mutable root shares one temp profile; no provider prompt; quit leaves no profile process |
| Automated proof | Isolation lane green; source-freeze syntax/contracts/layout/assets green; acceptance `30/30`; canonical report hashes unchanged; machine-path scan `0`; unrelated deletions `0` |
| Mic observation | `blocked before trial` - final reviewer returned `NO-GO` |
| Spend | `2 / 2` independent dispatches spent; `1 / 1` correction cycle spent; final review found 2 P1 and 2 P2 |
| Remaining gap | P1 canonical-artifact alias bypass; P1 swallowed tagged boundary errors; owner decision on exceptional correction/review budget |
| Cut/defer | Forced-parent-kill hardening, automatic profile deletion, provider tests, model cache use, packaging, canonical evidence refresh, commit, and push |
| Recommendation | `NO-GO — OWNER DECISION REQUIRED`; do not run the acceptance card on this source freeze |

## M0A Closure Exception Receipt (Pending Verdict)

| Item | Result |
|---|---|
| Capability/risk closure | Canonical artifact aliases now require canonical intent; tagged refusals terminate isolated handling; malformed profile settings refuse; launcher lifecycle matrix expanded |
| Exact proof | `npm run check:isolation`; explicit syntax/contracts/layout/assets/acceptance source freeze |
| Automated result | All green; acceptance `30/30`; canonical hashes unchanged; machine-authority hits `0`; deletions `0` |
| Source seal | 23 files; digest `176520c81e3a0d40a3cf5544cc7a578055778116faf16c2b72fbe63766c1451b` |
| Spend | dispatch `3 / 3`; correction `2 / 2` including Mic's explicit closure exception |
| Mic observation | `pass` on proportional Build-Gate override; sentinel-backed app trial pending |
| Recommendation | `GO to Mic checkpoint`; keep the two assertion upgrades as nonblocking debt |

## M0A Mic Trial Receipt (`2026-08-27`)

| Item | Result |
|---|---|
| Core isolation | `PASS` - exact profile root, clean exit `0`, zero residue, owned marker, contained log/memory artifacts |
| Live sentinel | `PASS` - authorized Primea SOUL SHA-256 unchanged; no content printed |
| Tracked evidence | `PASS` - canonical JSON/Markdown hashes unchanged |
| Reflection proof | `PASS by automatic lane` - two contained `online_reflection_run` observations; promised manual action not discoverable |
| Integration authority | `PASS runtime / FAIL presentation` - capabilities disabled, but Spotify/FreshRSS dropdown faces say Enabled while VALUE says Disabled |
| Mic observation | `GO M0A with both UX defects logged as nonblocking debt` |
| Recommendation | `GO accepted`; M0A terminal, do not reopen for retained debt |

## Next 3 Actions
1. Stop here; do not auto-start M0B.
2. When Mic says continue, prepare M0B's separate Gear-1 close-or-park Owner Value Contract.
3. Preserve M0A's two UX and two test assertions as debt without reopening the accepted isolation milestone.

## Open Items / Deferred
- M0A UX debt: expose/discover `Run Reflection Now`; render locked integration controls with their actual disabled value instead of a contradictory Enabled face.
- Nonblocking M0A test debt: literal absent-PID fixture and exact `profileRoot === getExpectedProfileRoot(profileId)` assertion.
- `14b` is blocked from further broad iteration; only its one M0 close-or-park attempt is admitted.
- The prior families 11-15 execution order is historical/technical backlog, not current roadmap authority.
- Public mods, code plugins, multiple companions, full dictation, broad assistant integrations, mouse tag, and 16-direction expansion are deferred by the approved roadmap.
- Cozy Home and Assistant Workday remain named future content packs after Core Day + Pool Day prove Content Pack v1.

## Changelog
- `2026-08-27`: Mic gave final `GO M0A with both UX defects logged as nonblocking debt`. M0A Spec/Build/Acceptance gates are terminal; M0B/M0C remain separately gated and were not started.
- `2026-08-27`: Mic ran the sentinel-backed isolated app card. Core isolation passed: exact root, clean exit, zero residue, contained automatic reflections, sentinel unchanged, canonical evidence unchanged. Two UX defects remain: missing reflection action and contradictory locked integration dropdown labels. Owner ruling pending.
- `2026-08-26`: Mic proportionally overrode the evidence-only terminal `NO-GO`: M0A Build Gate passed with 0 P0/P1; two launcher assertion upgrades logged as nonblocking debt. Sentinel-backed Mic acceptance card is next.
- `2026-08-26`: Terminal closure review returned mechanical `NO-GO` with 0 P0, 0 P1, and one residual evidence-only P2: literal absent-PID and exact-root assertions are missing, although the reviewer probe confirmed both runtime behaviors correct. Dispatch 3/3 and correction 2/2 exhausted; owner proportionality decision required.
- `2026-08-26`: Owner-exception closure source froze. All four prior findings have RED/GREEN coverage; full source-freeze suite and acceptance `30/30` passed; canonical hashes remained unchanged. Dispatch 3/3 terminal closure review is running.
- `2026-08-26`: Mic authorized one closure exception covering the exact 2 P1 + 2 P2 findings and one extra focused review. Plan v3 is bounded; M0A Build Gate moved to `iterating`; budgets are correction 2/2 and dispatch 2/3.
- `2026-08-26`: Final M0A focused review returned `NO-GO` with two P1s: canonical acceptance destination bypass via `--artifact-dir`, and swallowed tagged isolation refusals in main-process memory/diagnostics catches. Two P2 evidence/strictness gaps were also recorded. Budget 2/2 and correction 1/1 are exhausted; owner decision required.
- `2026-08-26`: M0A direct build source froze. Default isolated launch worked in a real GUI smoke; explicit regression lanes and acceptance `30/30` passed; tracked canonical evidence remained unchanged. Final focused review dispatch 2/2 is running; Acceptance remains open.
- `2026-08-26`: Mic re-scoped settled M0A authority to Gear 2. M0A Spec Gate passed for plan v2; Primea direct build authorized with one fresh final review reserved (2 total independent dispatches).
- `2026-08-26`: M0A plan v1 received `BLOCKED` with six P0/P1 findings. A disposable Windows Electron spike passed 12/12. Plan v2 consumed the one correction cycle and stopped for Mic's role/dispatch-budget decision. No production source changed.
- `2026-08-25`: Mic gave `GO` on the workflow reset owner checkpoint. Policy is active for M0; M0 Spec Gate remains `not_started`.
- `2026-08-25`: Adopted the project-only three-gear workflow (Direct/Focused/Full, budgets 0/1/3), one correction cycle, and mandatory Owner Value Contract/Value Receipt after every development run. M0A is Gear 3; M0B/M0C are Gear 1. No visible app change.
- `2026-08-25`: Mic approved the five-layer product vision and `One Day With Her` Steam-demo roadmap. Workflow pivoted from subsystem-family order to Steam Demo Milestone 0; `14b` blocked for one close-or-park attempt. No visible app change.
- `2026-08-25`: file created per Mic's directive (replaces AGENTS.md as the
  status-update location).
