# Master Roadmap

Related:
- Product Vision: [`00-product-vision.md`](./00-product-vision.md)
- Steam Demo Roadmap: [`00-steam-demo-roadmap.md`](./00-steam-demo-roadmap.md)
- Workflow: [`00-development-workflow.md`](./00-development-workflow.md)
- Progress Tracker: [`00-progress-tracker.md`](./00-progress-tracker.md)
- Decisions Log: [`09-decisions-log.md`](./09-decisions-log.md)
- Post-v1 Family Rough-In: [`11-15-post-v1-roadmap-rough-in.md`](./11-15-post-v1-roadmap-rough-in.md)

## Current State
- D01-D10 are complete historical v1 records.
- The v1 roadmap is closed.
- Accepted post-v1 work through `14ab` remains valid product foundation.
- `14b-event-driven-watch-behavior` is blocked for one bounded Milestone 0 close-or-park attempt.
- The active deliverable is [`steam-demo-m0-truth-before-production.md`](./steam-demo-m0-truth-before-production.md) in `specifying`.
- Mic approved the five-layer product vision and [`One Day With Her` Steam-demo roadmap](./00-steam-demo-roadmap.md) on `2026-08-25`.
- The old families 11-15 order is retained in [`11-15-post-v1-roadmap-rough-in.md`](./11-15-post-v1-roadmap-rough-in.md) as history/technical backlog, not current execution order.

## Post-v1 Delivery Model

### Core Rules
- Work is organized as showcase-first slices.
- The slice is owned by the surface that best demonstrates the feature.
- Demo contract comes before implementation.
- Failure and recovery behavior must be specified before implementation.
- Operator acceptance is required for closure.
- Gear 1 Direct is the default; process escalates only for consequence plus uncertainty.
- Every development run ends runnable with a Value Receipt and Mic checkpoint.
- One bounded correction cycle is allowed for the same failed checkpoint, then work stops for Mic.

### Naming
- Historical post-v1 work used family-plus-slice names such as `14b-event-driven-watch-behavior`.
- Steam-demo work uses milestone IDs such as `steam-demo-m0-truth-before-production`; Architect plans may decompose a milestone into bounded `M0A`/`M0B`/`M0C` work items.
- Names do not authorize implementation; each deliverable still requires a passed Spec Gate.

## Approved Steam Demo Milestones
1. M0 Truth Before Production
2. M1 Product Kernel
3. M2 Core Day
4. M3 Talk and Voice
5. M4 Touch and Food
6. M5 Pool Day Showcase Pack
7. M6 Integrated One Day With Her
8. M7 Steam Demo Hardening

Detailed outcomes, gates, deferrals, and stop rules live in [`00-steam-demo-roadmap.md`](./00-steam-demo-roadmap.md). The family 11-15 rough-in is preserved as historical design input only.

### Status Schema
- `queued`
- `specifying`
- `implementing`
- `iterating`
- `blocked`
- `accepted`

### Gate Model
- `Spec Gate`
  - showcase promise, Gear Admission, Owner Value Contract, demo/failure scripts, edit surface, and acceptance bar are ready
- `Build Gate`
  - one runnable increment exists, targeted checks are green, and Value Receipt + Mic trial card exist
- `Acceptance Gate`
  - Mic ran the required cards, visible/recovery behavior passed, and gave GO

### Start Rule
1. Select the next milestone or bounded sub-slice from the approved Steam-demo roadmap.
2. Create a deliverable file from the template and set status to `specifying`.
3. Record Gear Admission and Run 1 Owner Value Contract.
4. Use Gear 3 design challenge only when catastrophic authority/architecture is new or unclear; use Gear 2 for a settled narrow consequential seam.
5. Pass `Spec Gate`.
6. Only then begin implementation.

### Closeout Rule
1. `Spec Gate=passed`
2. `Build Gate=passed`
3. `Acceptance Gate=passed`
4. Deliverable status set to `accepted`
5. Deliverable file, tracker, and repo-root `STATUS.md` all synced

## Historical v1 Summary
This section records the closed v1 roadmap and remains the historical baseline for the current product.

- Keep Canvas runtime baseline.
- Keep local deterministic authority in control; OpenClaw remains advisory only.
- Build modular capability architecture with graceful fallbacks.
- Add extension framework contracts for offline-first props, state packs, and context with online OpenClaw enrichment.
- Deliver OpenClaw-first orchestration and immediate memory pipeline support.
- Use config-first settings and path management for external dependencies.
- Commit to a minimal offline embodiment loop for v1:
  - drag/fling and movement
  - visible state changes
  - prop interactions
  - local Q/A
  - proactive bounded announcements
  - bubble/talk feedback
- Keep deep offline personality and local-brain work out of the v1 critical path and move them into post-v1 feasibility research.
- Gate progression by both documentation and implementation verification before advancing to the next implementation deliverable.

## Historical v1 Execution Mode (Doc + Code)
For implementation deliverables (D02-D08, including D02b, D05a, D07b, and D07c), completion required dual gates:
1. `Doc Gate`: contract/spec sections are complete and internally consistent.
2. `Implementation Gate`: at least one concrete runtime slice is implemented with visible/manual verification steps and outcomes.

Definition of `done` for those historical v1 implementation deliverables:
- Deliverable file marked both gates passed.
- Tracker mirrored status and gate outcomes.
- User could run or observe at least one new visible app/runtime behavior tied to that deliverable.

Doc-only historical exceptions:
- D01 is a completed discovery/planning baseline and did not require retroactive runtime implementation.
- D10 is a post-v1 feasibility/research deliverable and remained doc-only.

## Historical Feature Targets (v1 Commitments)
1. Movement and Roaming
- Pet can roam desktop bounds (respecting configured clamp mode).
- Pet can optionally roam within a designated user region.
2. Renderer Scope
- Keep existing Canvas renderer/runtime as-is for this roadmap.
- Do not include DOM/CSS/Pixi renderer migration work in the historical v1 deliverables.
3. State System
- Baseline states are explicitly supported: `Idle`, `Roam`, `MusicChill`, `MusicDance`, `WatchMode`, `Sleep`.
- Default priority policy is documented and testable: `Sleep > WatchMode > MusicMode > Roam > Idle`.
- State extension model supports both:
  - Simple config states (single-loop or light variants).
  - Complex phase states (entry/loop/interaction/exit/recovery animation bundles).
- Behavior-state ownership remains in the main process and maps into renderer-visible clip/overlay/fx bindings.
4. Minimal Offline Embodiment
- Pet remains enjoyable when OpenClaw is offline, disabled, or unavailable.
- Local fallback dialogue is deterministic, bounded, and state-aware.
- Bubble/talk feedback is visible even when TTS is unavailable.
- v1 does not commit to a full offline personality engine.
5. Desktop Shell UX
- Tray/taskbar icon interactions are specified.
- Settings menu contracts are specified (including roam mode, diagnostics exposure, and accessory toggles).
- Wardrobe pipeline is specified for costume/accessory selection and fallback behavior.
6. Sensor and Integration Focus
- Media sensing contract includes Windows GSMTC source expectations for playback/title/artist metadata.
- Music mode trigger path is defined from sensor event to visible state transition.
7. Memory and Introspection
- Two-domain memory model is documented and testable (`core workspace` + optional `extended vault`).
- Introspection responses are documented as narrative/technical views without exposing raw reasoning.
8. Conversation and Speech UX
- User can ask pet questions/commands through chat UI regardless of OpenClaw availability.
- Pet can proactively tell the user things through bubble/chat outputs based on deterministic triggers.
- Voice path supports STT/TTS integration points where available.
- When TTS is unavailable, fallback talk behavior is defined (short canned SFX or equivalent talk pulse plus text bubble).
- OpenClaw request context includes current pet state and bounded state-context metadata when available.
9. Extension Framework
- Hybrid extension packs are supported (manifest-first, optional trusted hook module).
- Pack discovery is folder-based in v1 (`extensions/` in dev + app-data extension path in installed app).
- Prop world uses true desktop anchors (Windows-first) and supports menu spawn + drag/drop placement.
- Behavior arbitration remains core-authoritative for extension-origin actions.
- Extension context can enrich OpenClaw requests in online mode, with offline-safe local fallback behavior.
10. Settings and Path Management
- Runtime path dependencies are configurable via settings file.
- OpenClaw workspace path and Obsidian vault path support Windows-native and WSL UNC-style locations.
- Environment variables remain override layer, but settings file is the durable user-editable baseline before GUI exists.
11. Post-v1 Feasibility Research
- Evaluate whether future local intelligence should remain external OpenClaw, use a local model provider, bundle OpenClaw, embed a local model path, or stay rules/traits-only.
- Evaluate whether structured traits should become canonical and how they would sync with `SOUL.md` and `IDENTITY.md`.

## Historical Feature-to-Deliverable Ownership
| Feature Theme | Primary Deliverable | Validation Deliverable |
| --- | --- | --- |
| Extension framework contracts (pack model, trust, permissions, compatibility) | D02b | D08 |
| Extension runtime services (`extensionRegistry`, `propWorld`, `extensionHookHost`, `permissionManager`, `behaviorArbitrator`, `extensionStore`) | D02, D02b | D08 |
| Desktop-anchored props and interaction model | D02b, D03, D07 | D08 |
| Roam modes (desktop + user zone) | D03, D07, D07c | D08 |
| Baseline states + priorities | D03, D07 | D08 |
| Add-on state packs (simple + complex animation bundles) | D07 | D08 |
| State-to-visual mapping and deterministic fallback | D07 | D08 |
| Tray/settings/wardrobe GUI contracts | D02, D07c | D08 |
| Sensor normalization (`USER_COMMAND`, `USER_MESSAGE`, `MEDIA`, `IDLE`, `TIME`) | D03, D07b | D08 |
| GSMTC media source expectations | D03, D06 | D08 |
| Conversation (chat/voice) + offline fallback | D03, D04, D07b | D08 |
| OpenClaw read-only state awareness (`currentState` + context) | D03, D04, D07 | D08 |
| Bubble/thought balloon + talk feedback | D07b | D08 |
| OpenClaw non-authority + fallback policy | D04 | D08 |
| Memory domains/tiers/identity mutation guardrails | D05 | D08 |
| Config/settings path model (OpenClaw + Obsidian + adapter) | D05a, D05, D07c | D08 |
| Hobby stream scoring + daily top picks | D06, D05 | D08 |
| Introspection default/technical mode outputs | D03, D04, D07b | D08 |
| MusicMode initial behavior set | D06, D07 | D08 |
| Minimal offline embodiment loop | D07, D07b, D07c | D08 |
| Local brain / personality feasibility | D10 | Post-v1 ADR follow-up |

## Historical Phases And Ordering
### Phase 0 - Bootstrap and Alignment
- `00-progress-tracker`
- `00-master-roadmap`
- `09-decisions-log`
- `01-gap-analysis-expansion-vs-current`

### Phase 1 - Core Architecture Contracts
- `02-architecture-capability-registry`
- `02b-extension-framework-and-pack-sdk`
- `03-pet-core-events-intents-suggestions`
- `04-openclaw-bridge-spec`

### Phase 2 - Memory and Integrations
- `05a-obsidian-workspace-bootstrap-and-connectivity`
- `05-memory-pipeline-and-obsidian-adapter`
- `06-integrations-freshrss-spotify`

### Phase 3 - Embodiment and Validation
- `07-state-system-extension-guide`
- `07b-dialog-surface-and-minimal-offline-loop`
- `07c-shell-settings-and-wardrobe-surface`
- `08-test-and-acceptance-matrix`

### Phase 4 - Post-v1 Feasibility Research
- `10-local-brain-and-personality-feasibility`

## Historical Deliverable Sequencing
1. `01-gap-analysis-expansion-vs-current`
2. `02-architecture-capability-registry`
3. `02b-extension-framework-and-pack-sdk`
4. `03-pet-core-events-intents-suggestions`
5. `04-openclaw-bridge-spec`
6. `05a-obsidian-workspace-bootstrap-and-connectivity`
7. `05-memory-pipeline-and-obsidian-adapter`
8. `06-integrations-freshrss-spotify`
9. `07-state-system-extension-guide`
10. `07b-dialog-surface-and-minimal-offline-loop`
11. `07c-shell-settings-and-wardrobe-surface`
12. `08-test-and-acceptance-matrix`
13. `10-local-brain-and-personality-feasibility`

## Historical Exit Criteria Per Phase
### Phase 0 Exit
- D01 is `done` and gaps are mapped to concrete implementation priorities.
- Decisions log contains baseline architecture decisions with rationale.

### Phase 1 Exit
- Capability interfaces are frozen for v1.
- Extension framework contracts are frozen for v1 (pack schema, trust/permission model, prop world model, arbitration model, hook boundaries).
- Event/Intent/Suggestion contracts are frozen.
- OpenClaw bridge behavior and fallback semantics are frozen.
- Conversation I/O contracts and non-authority constraints are frozen.
- At least one visible runtime increment is shipped from each Phase 1 deliverable.

### Phase 2 Exit
- Settings-driven external path resolution is implemented and validated (`config/settings.json`, local overrides, env overrides).
- OpenClaw transport selection (`stub`/`http`) and non-loopback auth policy are implemented with deterministic fallback behavior.
- OpenClaw workspace bootstrap and Obsidian vault prerequisite checks are available via explicit operator commands.
- Memory adapter model (`local` and `obsidian`) is specified and testable.
- FreshRSS/Spotify intent routing and missing-skill fallback behaviors are specified.
- Hobby stream scoring and daily summary behavior are specified with deterministic logging reasons.
- At least one visible runtime increment is shipped from each Phase 2 deliverable.

### Phase 3 Exit
- State extension workflow is documented and validated.
- Offline dialogue fallback and bubble/talk feedback are visible and operator-checkable.
- Desktop shell UX (tray/settings/wardrobe) has explicit acceptance scenarios.
- Roam/state/introspection scenarios have visible, operator-checkable outcomes.
- End-to-end acceptance matrix is complete with pass/fail criteria and executed proof rows.
- At least one visible runtime increment is shipped from each Phase 3 deliverable.

### Phase 4 Exit
- Local-brain/personality feasibility options are documented with a decision matrix.
- ADR recommendation is recorded for or against a future local-brain implementation track.
- No v1 runtime behavior is retroactively expanded without a separate approved deliverable.

## Historical Risk Register Summary
| Risk | Impact | Mitigation |
| --- | --- | --- |
| Integration coupling to OpenClaw availability | High | Capability registry + degraded mode fallbacks |
| Memory pipeline writes causing drift/corruption | High | Guarded write targets + promotion thresholds + mutation log |
| Scope creep from plugin/state flexibility | Medium | Config-first with optional hooks, strict verification gates |
| Scope creep from offline personality ambitions | High | Commit only to minimal offline embodiment in v1; defer deeper personality/local-model work to D10 |
| Third-party extension trust and compatibility drift | High | Author-trusted default warning + explicit permission visibility + enable/disable controls + best-effort compatibility warnings |
| Documentation drift across sessions | Medium | Mandatory tracker + AGENTS snapshot sync at session end |
| Renderer rewrite risk | High | Keep Canvas baseline for current roadmap |
| Voice stack/service instability | Medium | Text-first fallback chat + deterministic talk feedback + degraded mode contracts |
| Multi-window prop world complexity | High | Windows-first scope + explicit extension acceptance scenarios + deterministic fallback rules |
