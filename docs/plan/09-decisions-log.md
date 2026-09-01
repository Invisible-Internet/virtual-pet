# Decisions Log (ADR Style)

Related:
- Tracker: [`00-progress-tracker.md`](./00-progress-tracker.md)
- Roadmap: [`00-master-roadmap.md`](./00-master-roadmap.md)

## ADR-0001: Keep Canvas Runtime Baseline
- **Date:** 2026-02-26
- **Decision:** Continue with existing Canvas runtime for current roadmap.
- **Rationale:** Current runtime is stable and already supports drag/fling/sprite state behavior. Renderer rewrite would delay high-value integration work.
- **Alternatives Considered:** DOM/CSS migration now, Pixi migration now.
- **Impacted Files/Modules:** `renderer.js`, `renderer-sprite-runtime.js`, planning deliverables D01-D10.
- **Confirmation Note (2026-02-26):** Team reaffirmed no renderer migration in current roadmap scope.

## ADR-0002: Use Capability Registry (Built-in Modules) for v1
- **Date:** 2026-02-26
- **Decision:** Implement built-in capability registry with enable/disable + health + degraded mode. No dynamic plugin loading for capability-engine modules in v1.
- **Rationale:** Delivers modularity and fallback behavior without introducing dynamic loading complexity.
- **Alternatives Considered:** Dynamic plugin loader in v1, monolithic integration logic.
- **Impacted Files/Modules:** D02 architecture docs, D02b extension framework boundaries, future `main` capability orchestrator modules.

## ADR-0003: OpenClaw-First Integration Orchestration
- **Date:** 2026-02-26
- **Decision:** Route integrations (FreshRSS, Spotify, weather/chat) through OpenClaw-first intent model.
- **Rationale:** Keeps external service logic centralized and consistent with assistant strategy while preserving local deterministic control.
- **Alternatives Considered:** Direct app integrations first, mixed ownership.
- **Impacted Files/Modules:** D04, D06, intent/suggestion contracts.

## ADR-0004: Memory Pipeline Writes via Pet, Summaries via OpenClaw
- **Date:** 2026-02-26
- **Decision:** Pet writes observations; OpenClaw returns summaries/promotions; pet applies guarded writes.
- **Rationale:** Prevents uncontrolled write paths and keeps core data consistency/governance in app control plane.
- **Alternatives Considered:** OpenClaw direct writes, dual-writer model.
- **Impacted Files/Modules:** D05, memory adapters, promotion/mutation logs.

## ADR-0005: Memory Adapter Strategy - Local Default with Optional Obsidian
- **Date:** 2026-02-26
- **Decision:** Implement memory adapter abstraction with `local` as default and `obsidian` as optional adapter.
- **Rationale:** Supports immediate implementation with fallback and future replacement of Obsidian without architecture breakage.
- **Alternatives Considered:** Obsidian-only, defer memory architecture.
- **Impacted Files/Modules:** D05, settings/memory config, fallback behavior.

## ADR-0006: Mixed State Extensibility Model
- **Date:** 2026-02-26
- **Decision:** Use config-first state definitions with optional code hooks for advanced states.
- **Rationale:** Balances extensibility and maintainability while avoiding state-engine sprawl.
- **Alternatives Considered:** Data-only states, code-only states.
- **Impacted Files/Modules:** D07 state extension design, state catalog/hook contracts.

## ADR-0007: Conversation UX Is Text-First Resilient with Optional Voice
- **Date:** 2026-02-26
- **Decision:** Conversation must remain usable via local chat input/output and bubble UI regardless of OpenClaw/STT/TTS availability; voice is additive, not required for baseline operation.
- **Rationale:** Keeps interaction dependable in degraded environments and avoids hard dependency on external voice/runtime services.
- **Alternatives Considered:** Voice-first interaction with no text fallback, OpenClaw-required chat path.
- **Impacted Files/Modules:** D03 contracts, D04 bridge spec, D07b dialog surface and talk-feedback bindings, D08 acceptance matrix.

## ADR-0008: Introspection and Autonomy Outputs Are Bounded and Auditable
- **Date:** 2026-02-26
- **Decision:** Introspection responses are limited to approved narrative/technical payloads; autonomous mutation and announcement behavior must be threshold-gated, rate-limited, and logged.
- **Rationale:** Preserves user trust and debuggability while preventing uncontrolled behavior changes.
- **Alternatives Considered:** Unbounded introspection verbosity, unlogged autonomous mutation/announcement behavior.
- **Impacted Files/Modules:** D03 introspection contracts, D05 mutation governance, D08 acceptance checks.

## ADR-0009: OpenClaw Receives Read-Only Pet State Context
- **Date:** 2026-02-26
- **Decision:** Bridge-bound requests include `currentState` and optional bounded state context summary; OpenClaw may use this for responses but cannot set state authority.
- **Rationale:** Enables state-aware dialogue ("what are you reading/doing") while preserving local deterministic state control and offline operation.
- **Alternatives Considered:** No state context to OpenClaw, OpenClaw-driven state authority.
- **Impacted Files/Modules:** D02b extension framework contracts, D03 state/context contracts, D04 bridge payload policy, D07 state narration hooks, D08 validation.

## ADR-0010: Extension Framework Trust and Permission Model (v1)
- **Date:** 2026-02-26
- **Decision:** Use author-trusted local extension loading by default with one-time warning, explicit permission visibility, and per-extension enable/disable controls.
- **Rationale:** Matches v1 local-contributor workflow while preserving user awareness and fast rollback when extensions misbehave.
- **Alternatives Considered:** Strict sandbox-only trust model in v1, unrestricted no-warning trust model.
- **Impacted Files/Modules:** D02 capability ownership boundaries, D02b trust/permission contracts, D08 extension acceptance scenarios.

## ADR-0011: Prop World Uses Desktop-Anchored Multi-Window Model (Windows-First)
- **Date:** 2026-02-26
- **Decision:** Extension props use true desktop anchor coordinates with a multi-window world model, validated Windows-first in v1.
- **Rationale:** Required to support prop placement and interaction patterns (drop prop, pet navigates to prop, pool/food interactions) that are not realistic in pet-local-only space.
- **Alternatives Considered:** Pet-local prop rendering only, staged local-first then desktop-anchor later.
- **Impacted Files/Modules:** D02 capability boundaries (`propWorld`/arbitration), D02b prop world spec, D03 extension event contracts, D07 prop-to-state templates, D08 extension acceptance matrix.

## ADR-0012: Markdown-First Memory Artifact Policy
- **Date:** 2026-02-26
- **Decision:** Canonical user-facing memory artifacts should be Markdown-first. `.jsonl` files are allowed only as temporary implementation-slice outputs until Markdown parity is complete.
- **Rationale:** Improves inspectability/editability for operator workflows and aligns with OpenClaw/Obsidian document-centric memory strategy.
- **Alternatives Considered:** Keep JSONL as long-term canonical store, dual canonical stores (JSONL + Markdown).
- **Impacted Files/Modules:** D05 memory adapter outputs, mutation/promotion log formats, D08 acceptance checks.

## ADR-0013: Config-First External Path Resolution
- **Date:** 2026-02-26
- **Decision:** Add `config/settings.json` as durable settings baseline for external paths (`openClawWorkspaceRoot`, `obsidianVaultRoot`, local fallback roots) and memory adapter mode. Environment variables remain override layer.
- **Rationale:** Needed for real local integration (including WSL-hosted OpenClaw), predictable portability, and future GUI settings synchronization.
- **Alternatives Considered:** Environment-variables-only, hard-coded repo-relative paths.
- **Impacted Files/Modules:** D05 settings/path contracts, D07c settings UI groundwork, runtime bootstrap config loading, D08 path-resolution acceptance tests.

## ADR-0014: Insert D05a Connectivity/Bootstrap Gate Before D05 Closeout
- **Date:** 2026-02-26
- **Decision:** Add `05a-obsidian-workspace-bootstrap-and-connectivity` before D05 completion and require its implementation evidence before D05 gate closeout.
- **Rationale:** Path/config/transport uncertainties (OpenClaw in WSL, local Obsidian vault, optional remote endpoints) require a dedicated validation gate before memory deliverable finalization.
- **Alternatives Considered:** Keep path/connectivity work embedded in D05 only, defer connectivity verification to D08.
- **Impacted Files/Modules:** `00-master-roadmap.md`, `00-progress-tracker.md`, `AGENTS.md`, D05a deliverable file, D05 dependency chain.

## ADR-0015: OpenClaw Workspace Writes Are Non-Destructive by Default
- **Date:** 2026-02-26
- **Decision:** Normal runtime should never auto-create missing OpenClaw workspace files. Missing prerequisites are warning-only and resolved via explicit bootstrap command.
- **Rationale:** Prevents accidental mutation of external OpenClaw workspaces and keeps ownership boundaries explicit.
- **Alternatives Considered:** Always auto-create required OpenClaw workspace files during startup.
- **Impacted Files/Modules:** `memory-pipeline.js`, `scripts/check-workspace-connectivity.js`, D05a workspace governance, D05 closeout criteria.

## ADR-0016: v1 Offline Embodiment Baseline Is Minimal and Deterministic
- **Date:** `2026-03-02`
- **Decision:** v1 commits to a minimal offline embodiment loop only: deterministic local Q/A, visible state changes, prop interactions, proactive bounded announcements, and bubble/talk feedback. v1 does not commit to a full offline personality engine.
- **Rationale:** Preserves delight and resilience without introducing local-brain or personality complexity into the critical path.
- **Alternatives Considered:** Full rule-based offline personality in v1, local-model dependency in v1, no offline dialog surface beyond logs.
- **Impacted Files/Modules:** D07 state context fallback, D07b dialog surface and bubble/talk feedback, D07c shell affordances, D08 acceptance checks, `README.md`.

## ADR-0017: Split Phase 3 Scope Across D07, D07b, and D07c
- **Date:** `2026-03-02`
- **Decision:** Split the old Phase 3 monolith so D07 owns deterministic state runtime and state-pack mapping, D07b owns dialog surface and minimal offline loop, and D07c owns tray/settings/wardrobe surface.
- **Rationale:** Keeps each deliverable decision-complete, small enough to verify manually, and aligned with the "spec + implementation slice" workflow.
- **Alternatives Considered:** Keep all Phase 3 work in D07, split only dialog work, split only shell work.
- **Impacted Files/Modules:** `00-master-roadmap.md`, `00-progress-tracker.md`, `AGENTS.md`, D07, D07b, D07c, D08.

## ADR-0018: External OpenClaw Remains the Baseline; Local-Brain Work Stays Research-Only
- **Date:** `2026-03-02`
- **Decision:** Keep external OpenClaw as the product baseline through v1. Evaluate local providers, bundled OpenClaw, embedded model paths, and structured-trait canon only in the post-v1 D10 feasibility deliverable.
- **Rationale:** Preserves the current advisory-only architecture, avoids destabilizing near-term implementation, and defers high-risk platform/runtime questions until after v1 validation.
- **Alternatives Considered:** Commit to Ollama/local-model path now, bundle OpenClaw in the v1 roadmap, make structured traits canonical before feasibility work is complete.
- **Impacted Files/Modules:** `README.md`, `00-master-roadmap.md`, `00-progress-tracker.md`, `AGENTS.md`, D10.

## ADR-0019: Local Media Sensing Reacts First; Online Probes Enrich Later
- **Date:** `2026-03-02`
- **Decision:** Use Windows-local media sensing (`GSMTC` + default render endpoint) as the first real-time trigger for music-mode behavior. Keep Spotify/FreshRSS OpenClaw probes as slower enrichment/memory inputs, with interactive probes still available on demand.
- **Rationale:** Local OS signals are faster and better aligned with real desktop behavior changes, including non-Spotify playback. Online probes remain valuable for richer metadata and downstream memory analysis but are too slow and incomplete to be the only real-time sensor path.
- **Alternatives Considered:** Spotify-only real-time music sensing, OpenClaw-first media polling for all playback decisions, no local output-route awareness.
- **Impacted Files/Modules:** `windows-media-sensor.js`, `scripts/windows-media-probe.ps1`, `main.js`, `state-runtime.js`, D03 media-sensor expectations, D06 enrichment behavior, D07 visible state mapping, D08 media acceptance checks.

## ADR-0020: Any Future Local-Brain Track Must Stay Bridge-Compatible First
- **Date:** `2026-03-03`
- **Decision:** If post-v1 local-intelligence work is approved, the first implementation track should preserve the current app-to-OpenClaw contract and add support for OpenClaw-backed local model providers before considering bundled or embedded inference.
- **Rationale:** This keeps the current local-authority and advisory-AI boundary intact, reuses the degraded-mode behavior already shipped in D04-D08, and avoids prematurely taking on model packaging, GPU/runtime compatibility, and binary-size risk inside the app.
- **Alternatives Considered:** Bundle OpenClaw immediately, embed model runtime directly into the app, remain permanently remote-only, expand deterministic rules only with no model-provider path.
- **Impacted Files/Modules:** D10, future post-v1 roadmap branches, OpenClaw bridge/runtime configuration, future provider-health diagnostics.

## ADR-0021: Markdown Remains Canonical; Structured Traits Are Derived
- **Date:** `2026-03-03`
- **Decision:** Keep `SOUL.md`, `IDENTITY.md`, and approved Markdown memory artifacts as the canonical personality source. If future runtime work needs fast local reads, derive a read-only structured persona snapshot from those artifacts instead of making traits canonical.
- **Rationale:** This preserves auditability, operator editability, and the existing Markdown-first memory policy while still allowing deterministic local logic to consume concise trait fields. It also avoids split-brain sync between editable prose and editable structured records.
- **Alternatives Considered:** Make structured traits canonical now, keep dual canonical sources, avoid structured traits entirely even for runtime derivation.
- **Impacted Files/Modules:** D05 memory governance, D10 feasibility outcome, any future persona snapshot runtime, `SOUL.md`, `IDENTITY.md`, future memory-derived trait projections.

## ADR-0022: Post-v1 Deliverables Are Showcase-First and Operator-Accepted
- **Date:** `2026-03-03`
- **Decision:** All future post-v1 deliverables must be showcase-first, demo-contract-first, and operator-accepted. Future slices use `D11a`-style family-plus-slice naming, and `accepted` is the only terminal state for those deliverables.
- **Rationale:** The v1 workflow shipped real features, but it allowed too much first-pass ambiguity in user-visible experience. Smaller showcase slices with explicit demo and failure scripts reduce late-stage redesign and make operator feedback actionable earlier.
- **Alternatives Considered:** Keep the v1 `done`/`review` flow unchanged for post-v1 work, track future work as larger bundles, or keep process rules only in chat instead of documenting them.
- **Impacted Files/Modules:** `README.md`, `AGENTS.md`, `docs/plan/00-development-workflow.md`, `docs/plan/templates/deliverable-template.md`, `docs/plan/00-progress-tracker.md`, `docs/plan/00-master-roadmap.md`.

## ADR-0023: Five-Layer Product Vision and `One Day With Her` Replace Subsystem-Family Execution Order
- **Date:** `2026-08-25`
- **Decision:** The product is a five-layer living AI desktop companion: Mind, Body, Life, World, and Toybox. The first Steam-demo execution container is `One Day With Her`, following Milestones 0-7 in `00-steam-demo-roadmap.md`. The former families 11-15 order is retained as history/technical backlog and no longer determines what ships next.
- **Rationale:** The codebase has strong systems but the family sequence rewarded subsystem completion without proving one cohesive player experience. The approved roadmap represents the full ambition in miniature while keeping the first game shippable. It also freezes further dialogue-tree expansion until a measured local-brain spike and stops `14b` from consuming unbounded iteration.
- **Supersedes / Refines:** Supersedes the execution-order portion of ADR-0020 while preserving its bridge-compatible authority boundary; refines ADR-0007 for the Steam demo by requiring voiced/TTS output while keeping text input primary; preserves accepted historical deliverables.
- **Alternatives Considered:** Continue families 11-15 as execution order, lead with memory/relationship alone, lead with assistant integrations, build the public mod platform first, or narrow to a non-AI desktop mascot.
- **Impacted Files/Modules:** `STATUS.md`, `README.md`, `docs/plan/00-product-vision.md`, `docs/plan/00-steam-demo-roadmap.md`, `docs/plan/00-master-roadmap.md`, `docs/plan/00-progress-tracker.md`, `docs/plan/11-15-post-v1-roadmap-rough-in.md`, `docs/plan/14b-event-driven-watch-behavior.md`, and all future milestone deliverables.

## ADR-0024: Proportional Three-Gear Delivery And Owner-Visible Value Receipts
- **Date:** `2026-08-25`
- **Decision:** Virtual Pet uses Gear 1 Direct by default, Gear 2 Focused for one settled consequential boundary, and Gear 3 Full Architect/Builder/Critic only when catastrophic authority/architecture is new or unclear. Initial independent dispatch budgets are `0/1/3`. Every gear receives one bounded correction cycle for the same failed checkpoint/finding family, then stops for Mic. Every development run ends runnable with an Owner Value Contract, Value Receipt, exact Mic trial, spend/debt summary, and explicit `GO`/`NO-GO` recommendation.
- **Rationale:** Full role-loop ceremony consumed tokens and produced process artifacts without reliably improving player-visible value. The new policy reserves expensive independent reasoning for consequences that justify it while making owner-observable progress the default unit of delivery.
- **Project Override:** Loading the global `role-loop` skill does not select Gear 3 in this repository. Its role mechanics apply only after Gear 3 is admitted. Tier-C evidence drift cannot block product work unless it proves a named Tier-A product invariant wrong.
- **M0 Application:** M0A live-memory/test isolation is Gear 3; M0B `14b` close-or-park and M0C Offline Brain comparison are Gear 1.
- **Alternatives Considered:** Full Architect/Builder/Critic loop for every milestone, independent Critic after every run, direct work with no owner checkpoints, or tests/docs as sufficient proof without a playable trial.
- **Impacted Files/Modules:** `AGENTS.md`, `README.md`, `STATUS.md`, `docs/plan/00-development-workflow.md`, `docs/plan/templates/deliverable-template.md`, `docs/plan/00-master-roadmap.md`, `docs/plan/00-steam-demo-roadmap.md`, `docs/plan/00-progress-tracker.md`, `docs/plan/steam-demo-m0-truth-before-production.md`, and future deliverables.

## ADR-0025: Media Companionship Uses Routine / Activity / Phase / Behavior / Animation
- **Date:** `2026-08-27`
- **Decision:** Use `Routine -> Activity -> Phase -> Behavior -> Animation` as the canonical product hierarchy while keeping FSM State internal. Watching and Listening are Activities. Bored is a shared pressure-relief Phase with activity-specific Behavior catalogs. Weak media evidence remains `unknown` rather than defaulting to music/video. Watching starts with Notice/peer then favors long sitting/lying Behaviors; Listening persists with playback without app focus. Speaker-output Listening uses an existing boombox or auto-spawns a temporary one; headphone-output Listening temporarily equips headphones and restores the previous wearable state.
- **Rationale:** Separates scheduler intent, current player-meaningful action, lifecycle progression, authored behavior rules, and renderer assets without proliferating top-level states. It also gives spatial rules, boredom release, reversible equipment, and Status observability clear owners.
- **Implementation Rule:** Approval locks design direction only. Classification reliability, Activity runtime, Watching feel, Listening feel, and boombox/headphones each require separate Owner Value Contracts and Spec Gates.
- **Alternatives Considered:** Keep overloaded State/Mode/Behavior terminology; make Bored a standalone global state; default unknown media to music/video; keep floating speaker/headphone overlays; require media-app focus for Listening.
- **Impacted Files/Modules:** `docs/plan/00-media-companionship-design.md`, `docs/plan/00-steam-demo-roadmap.md`, future M1/M2/M6 deliverables, media observability, Activity policy, content packs, prop runtime, wardrobe/equipment, and state-runtime adapters.

## ADR-0026: Community Extensibility Uses Data Packs Plus Separately Permissioned Code Plugins
- **Date:** `2026-08-30`
- **Decision:** Use two distinct community extension lanes. Community Content/Prop Packs are validated data-only packages that may contribute props, assets, animation/audio, outfits, schedules, dialogue, and declarative `Routine -> Activity -> Phase -> Behavior -> Animation` recipes through bounded game primitives. Community Code Plugins are a separate advanced executable type controlled by a default-off master switch, individual publisher/permission consent, isolation, and Safe Mode. Community Content Packs use a separate opt-in control that defaults off until the player enables community content; first installation may prompt but never silently enable it.
- **Rationale:** The community needs broad creative leverage without making ordinary outfit/prop/activity downloads equivalent to arbitrary code execution. Separate controls keep safe content accessible, make executable risk legible, preserve recovery, and allow the primitive vocabulary to expand from proven community packs.
- **Pool Day Correction:** Current technical `poolRing` identity represents the Pool Day Kiddie Pool, not a flotation ring separate from another pool. Product-facing schema should migrate/alias it to `kiddie_pool` in a separately gated compatibility slice.
- **Implementation Rule:** This ADR locks product direction only. Public pack discovery, Workshop, pack-v2 compatibility, code-plugin execution, permissions, sandboxing, signatures, Safe Mode, and technical-ID migration each require separate Owner Value Contracts and proportional review.
- **Alternatives Considered:** One switch enabling both content and code; executable logic inside ordinary/signed Prop Packs; data-only community content with no code-plugin path; unrestricted local plugins.
- **Impacted Files/Modules:** `docs/plan/00-environmental-props-design.md`, `docs/plan/00-steam-demo-roadmap.md`, future Content Pack/Prop World/plugin deliverables, inventory/settings UX, compatibility validation, Activity registry, permission runtime, Safe Mode, and Pool Day pack identity.
