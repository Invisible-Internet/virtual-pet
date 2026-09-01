# Virtual Pet — “One Day With Her” Steam Demo Roadmap

> **Status:** APPROVED by Mic on 2026-08-25
>
> **Vision authority:** [`00-product-vision.md`](./00-product-vision.md)
>
> **Technical inventory:** [`archive/2026-08-25-steam-demo-product-inventory.md`](./archive/2026-08-25-steam-demo-product-inventory.md) — inventory findings remain useful; its narrow memory-first roadmap is superseded.
>
> **Source ledger:** [`artifacts/00-one-day-with-her-sources.json`](./artifacts/00-one-day-with-her-sources.json)
>
> **Approved media design:** [`00-media-companionship-design.md`](./00-media-companionship-design.md) — locked Routine/Activity/Phase/Behavior/Animation hierarchy and Watching/Listening/Bored/item contracts; each implementation slice remains separately gated.
>
> **Environmental props/community boundary:** [`00-environmental-props-design.md`](./00-environmental-props-design.md) — two-tier community model approved: data-only Content/Prop Packs plus separately switched, permissioned Code Plugins; current `poolRing` is the Pool Day Kiddie Pool. Remaining Prop World decisions and every implementation slice remain separately gated.
>
> **Execution:** Roadmap direction is authorized; production implementation is not. Each milestone still requires a passed Spec Gate and uses the proportional delivery gear selected by project authority. Status updates belong in repo-root `STATUS.md`, never `AGENTS.md`.

**Goal:** Produce a coherent, testable Steam demo of a living AI desktop companion: one authored heroine with an autonomous real-time daily life, expressive physical interaction, text and voice conversation, optional agent embodiment, and an internal content-pack system demonstrated by a Pool Day showcase.

**Product strategy:** Ship a small, complete game with platform-shaped seams. Represent the long-term Mind / Body / Life / World / Toybox vision in miniature without building a public mod platform, universal agent ecosystem, or full JARVIS assistant before the first release.

---

## 1. Locked Product Direction

### Product vision

> **A cozy AI companion who lives on your desktop, remembers the little things, and responds through expressive body language—quiet when you're busy, there when you reach for her.**

### Immediate demo promise

> **An expressive anime companion you can talk to, touch, and share your desktop with.**

### Demo container

# **One Day With Her**

The companion lives against the player's real local time. Across one repeating day she sleeps, wakes, gets ready, eats breakfast/lunch/dinner, spends time on hobbies or work, relaxes, responds to media and the player, winds down, and sleeps again.

Normal play follows real time. A deterministic accelerated preview/test mode can demonstrate a complete day without waiting 24 hours.

### Five product layers

1. **Mind** — authored local personality, optional local model, generic agent endpoint, Hermes/OpenClaw adapters.
2. **Body** — visible heroine, expressions, animation, gaze, outfits, text, voice, touch, pickup.
3. **Life** — real-time schedule, daily anchors, flexible routines, soft interruption priorities.
4. **World** — food, touch, props, activity scenes, media/music/context triggers.
5. **Toybox** — data-driven content packs that mature into DLC, community mods, then permissioned plugins.

### Four player modes

- **Watch her** — desktop-terrarium life.
- **Play with her** — touch, food, props, activities.
- **Talk and work with her** — conversation, voice, optional agent assistance.
- **Create for her** — first-party assets and routines now; DLC and community content later.

---

## 2. Locked Owner Decisions

| Decision | Locked direction |
| --- | --- |
| Audience | Cozy players plus anime/AI-companion fans |
| Character | One polished authored heroine for the initial product |
| Relationship tone | Warm companion by default; optional romantic/flirtatious setting |
| Care pressure | Self-sufficient; participation is optional and rewarding, never required for survival |
| Progression | No visible bond XP required; continuity appears through behavior, routines, preferences, and memory |
| Demo structure | “One Day With Her” daily-life loop |
| Time | Real-world schedule normally; deterministic accelerated preview/test mode |
| Daily anchors | Sleep/wake, breakfast/lunch/dinner, hobby/work, leisure, wind-down |
| Interruptions | Soft priorities: user/AI interaction pre-empts, then routine resumes, adapts, or skips |
| Connected Mind | Generic authenticated agent endpoint tested with Hermes; preserve OpenClaw as a second adapter |
| Offline core | Authored deterministic personality/routines always available |
| Local LLM | M0 verdict `PARTIAL`: authored offline core is universal; SmolLM3-3B Q4_K_M is a future optional 16 GiB+ brain pending representative-hardware QA; no 8 GiB default |
| Input/output | Text chat and voiced/TTS responses required; push-to-talk dictation is a stretch goal |
| Content packs | Data-driven assets and declarative routines first; permissioned code plugins later |
| Ecosystem order | Internal packs → prove second pack → first-party DLC → public data mods → permissioned code plugins |
| Demo packs | Core Day plus built-in Pool Day showcase |
| Business model | Premium complete base game; optional first-party outfit/activity DLC; community mods later |

---

## Proportional Delivery And Owner Checkpoints

- Gear 1 Direct is the default for ordinary mechanics, UI, content, animation, and spikes.
- Gear 2 adds one focused independent review only for a settled consequential seam.
- Gear 3 uses Architect -> Builder -> Critic only when catastrophic authority/architecture is new or unclear.
- Every development run ends runnable and produces a Value Receipt answering what became playable or which named risk was retired.
- Mic receives an exact trial card and stops the sequence with `GO`, `CORRECT`, or `RE-SCOPE / STOP` before the next player-facing run.
- Any failed checkpoint/finding family receives one bounded correction cycle, then stops for Mic. No automatic rebar or renamed-prompt reset.
- Manual play proves experience; automated tests retain catastrophic and deterministic boundaries.

Milestone 0 uses mixed gears: M0A began in Gear 3 and was owner-re-scoped to Gear 2 after its design challenge/spike; M0B `14b` disposition and M0C Offline Brain comparison are Gear 1.

---

## 3. Product Loops in the Demo

### Passive loop — Watch her live

1. Scheduler selects the current planned routine.
2. The heroine moves, changes posture/outfit, uses available props, or rests.
3. Time, media, foreground context, mood, and previous activity alter the routine.
4. She remains unobtrusive while the player works.

### Physical loop — Join her world

1. Player touches, pats, pokes, picks up, or drags her.
2. Player holds, drops, or offers food/props.
3. She reads gesture, item, schedule, current activity, and preference context.
4. She accepts, declines, postpones, or reacts through body language, speech, and routine changes.

### Mind loop — Talk and work together

1. Player types a message; later, optionally dictates.
2. The Body immediately enters a thinking/listening response.
3. Local authored context or a connected Mind generates the reply.
4. Text streams into the bubble.
5. First complete sentence begins TTS while the remainder continues.
6. Validated emotion/intent suggestions inform body language; the game remains state authority.

### Creator loop — Add a content pack

1. A versioned pack declares assets and declarative routines.
2. Validator checks compatibility, required animation bindings, references, and permissions.
3. Runtime loads the pack without hard-coded feature wiring.
4. Disabling the pack returns cleanly to Core Day behavior.

---

## 4. Roadmap Overview

| Milestone | Outcome | Gate |
| --- | --- | --- |
| **0** | Truth before production: isolated tests, `14b` close/park, Offline Brain spike | Evidence-backed model and baseline decisions |
| **1** | Product kernel: simulation clock, Life scheduler, Mind connector, content-pack contract | Thin executable contracts, not framework sprawl |
| **2** | Core Day: one heroine visibly lives the full day | Accelerated day passes; real-time soak remains calm |
| **3** | Talk and voice: local conversation plus optional full Mind | Text streams, TTS speaks, Hermes endpoint works, offline remains coherent |
| **4** | Touch and food: physical interaction becomes meaningful | Pat/poke/pickup/drag and two foods are discoverable and stable |
| **5** | Pool Day pack: Toybox becomes visible | Pack enables/disables cleanly and adds a complete leisure routine |
| **6** | Integrated “One Day With Her” demo | All loops coexist under soft priorities without thrash |
| **7** | Steam demo hardening and candidate | Clean install, first run, performance, privacy, packaging, playtest pass |

---

# Milestone 0 — Truth Before Production

## Objective

Remove test contamination and answer the highest-risk premise—whether a small bundled local model can provide fast, characterful basic conversation—before expanding authored dialogue or production AI architecture.

## 0A. Isolate development and acceptance

- Add an explicit test/demo profile root for settings, memory, logs, artifacts, and model cache.
- Automated checks and Mechanic Lab runs must never touch Mic's live Obsidian/OpenClaw/Hermes memory.
- Make acceptance reports ephemeral or deterministic so verification leaves the tracked worktree clean.
- Move future packaged logs away from `__dirname`; normal always-on logs must rotate even when diagnostics are disabled.

## 0B. Close or park `14b`

- Correct the verified documented 12%→50% stand-chance mismatch or align the accepted contract explicitly.
- Update the stale `D14b` acceptance description that still names retired lanes.
- Run one timeboxed operator acceptance attempt.
- Pass → close and freeze.
- Fail → record the exact player-visible defect and park unless it is a crash, destructive behavior, or major ambient obstruction.
- No broad fifth repair cycle.

## 0C. Offline Brain comparison spike

Throwaway spike only; no production integration.

### Candidates

- **Qwen3-1.7B** — official Q8 GGUF approximately 1.83 GB; 32K context; model card emphasizes multilingual dialogue, roleplay, instruction following, and agent capabilities.[2][3]
- **SmolLM3-3B** — Q4_K_M GGUF approximately 1.92 GB; Apache 2.0; instruction model with strong small-model instruction-following results and explicit limitations.[4][5]
- **Phi-4-mini-instruct** — 3.8B MIT alternative if the first two miss the quality bar; Microsoft notes its size limits factual knowledge and long-conversation consistency.[6]

### Spike questions

1. Cold load time and memory footprint.
2. Warm first-token latency and streaming tokens/second.
3. Perceived time to first visible text and first spoken sentence.
4. Persona consistency across ordinary prompts and ten-turn conversations.
5. Grounding in current state, schedule, outfit, props, and structured local facts.
6. Ability to return validated `{ speech, emotion, suggestedIntent }` output.
7. Repetition, drift, offensive output, and malformed-response behavior.
8. CPU/GPU contention while Electron animation remains smooth.

### Runtime experiment

Use a standalone MIT-licensed `llama.cpp` sidecar exposing a loopback OpenAI-compatible endpoint; do not embed Python/PyTorch in Electron.[7]

### Verdict

- **VALIDATED:** bundle by default or as an automatically offered local-brain component; authored core remains fallback.
- **PARTIAL:** support as optional advanced offline brain with clear hardware requirements.
- **INVALIDATED:** ship authored offline behavior plus external/local agent endpoints; keep the production connector seam and revisit later.

## Milestone 0 gate

- Clean baseline checks and isolated paths.
- `14b` closed or explicitly parked.
- Offline Brain spike has a written `VALIDATED`, `PARTIAL`, or `INVALIDATED` verdict with real measurements.
- No further offline dialogue-tree expansion before the verdict.

---

# Milestone 1 — Product Kernel

## Objective

Create only the small authority boundaries required by the product vision. Do not refactor the entire app and do not add a general-purpose game framework.

**Detailed contract:** [`steam-demo-m1-product-kernel.md`](./steam-demo-m1-product-kernel.md)

## Required contracts

### Simulation clock

- Real local wall clock in normal mode.
- Deterministic accelerated clock in preview/test mode.
- Pause/resume and explicit time source injection.
- No production behavior reads raw wall time behind the scheduler's back.

### Life scheduler

- Builds one daily agenda from fixed anchors and flexible routine pools.
- Routine states: `planned`, `active`, `interrupted`, `resumed`, `adapted`, `skipped`, `completed`.
- Soft priorities for user interaction, agent work, media context, and safety holds.
- One daily seed prevents constant random reselection.
- Companion remains self-sufficient.

### Mind connector

Internal capability contract, independent of provider:

- health/capabilities
- conversation send/stream/cancel
- stable conversation identity
- optional run progress
- optional approval requests
- optional model/provider metadata
- validated emotion/intent suggestions

Hermes currently exposes a bearer-authenticated OpenAI-compatible API with named conversations, persistent response chains, full tools, memory, runs, progress events, approvals, cancellation, and capability discovery, making it a realistic reference connector.[8]

### World interaction event

One normalized event vocabulary for:

- touch gesture
- pickup/drag/release
- item held/offered/dropped/picked-up/consumed
- activity prop available/entered/exited
- media/music/context signal
- routine interruption/resume

### Content Pack v1

Data-only and declarative:

- pack metadata/version/compatibility
- outfit definitions
- prop definitions and anchors
- animation/state bindings
- food/item definitions
- declarative routine templates
- dialogue/persona fragments
- voice/TTS metadata
- no arbitrary code

## Candidate module seams

Names are provisional, but new authority should live outside the existing monolith:

- `simulation-clock.js`
- `life-scheduler.js`
- `mind-connector.js`
- `world-interaction-policy.js`
- `content-pack-runtime.js`

## Milestone 1 gate

- Each contract has a deterministic check.
- Accelerated clock can execute a one-minute synthetic agenda.
- Stub Mind can stream a response and intent suggestion.
- One minimal content pack loads and unloads.
- No player-facing polish required yet.

---

# Milestone 2 — Core Day

## Objective

Make one authored heroine visibly live a complete self-sufficient day before layering broad content or assistant features.

## Core Day content

- One canonical heroine.
- Day outfit and sleepwear.
- Full schedule anchors:
  - sleep
  - wake/get ready
  - breakfast
  - morning hobby/work
  - lunch
  - afternoon hobby/rest
  - dinner
  - evening leisure
  - wind-down
  - sleep
- Flexible activity pool may initially reuse reading, music, watching, sitting, pacing, and resting behavior.
- Watching and Listening follow the approved [`Media Companionship Design`](./00-media-companionship-design.md); exact asset lists, weights, timing, and implementation slices remain separately owner-gated.
- Meals may share one routine system with different time/context variants rather than three separate engines.

## Behavior rules

- She handles meals and sleep without the player.
- Player participation can enrich, interrupt, or replace a moment without creating punishment.
- Missed or blocked routine adapts/skips with a visible reason; it never stalls the day.
- Dialog open, drag, prop placement, and connected-agent work use soft priority holds.
- Existing roam/watch/window-awareness behavior becomes supporting context, not the schedule authority.

## Demo and testing

- Normal mode follows real time.
- Accelerated preview runs the entire day deterministically.
- Mechanic Lab can jump to any schedule anchor.
- Status exposes planned/current/next activity and interruption reason for developers only.

## Milestone 2 gate

- Full accelerated day completes without deadlock or state churn.
- Real-time two-hour soak remains unobtrusive.
- Player can leave the app alone; all anchors remain reachable.
- Day and sleep outfits switch through the content system.

---

# Milestone 3 — Talk and Voice

## Objective

Make the heroine a coherent conversational embodiment locally and a capable personal-agent body when connected.

## Required first-demo path

- Text input and visible streaming reply.
- Thinking/listening/speaking body-language states.
- Voiced/TTS response required.
- TTS starts from completed sentence chunks while later text continues.
- Push-to-talk dictation is a stretch goal, not a gate.

## Local mode

Always available:

- authored personality canon
- schedule/state-aware fallback replies
- structured local facts
- short emergency responses
- safe intent vocabulary

If Milestone 0 validates a small model:

- local model generates basic conversational text
- context assembler supplies bounded persona/state/schedule/prop/memory data
- output validator strips malformed or unauthorized intent suggestions
- local model cannot directly write game state, memory canon, files, or tools

## Connected mode

- Generic authenticated agent endpoint is the primary public connector.
- Validate against Hermes API first.
- Preserve OpenClaw as a second adapter behind the same interface.
- Normal Steam user can skip connection and still get a complete Core Day.
- Connected mode may provide live information and personal-assistant work.
- Initial showcase: one morning-brief request returned through the heroine's text, voice, and body language; no email/calendar provider integration is required inside the pet itself.

## Identity continuity

- Heroine identity/persona is app-owned and supplied to each Mind.
- Changing provider/model must not silently replace the character.
- Local relationship facts remain player-owned, inspectable, deletable, and separately governed from cloud-bound context.

## Milestone 3 gate

- Offline conversation works without provider setup.
- TTS produces the selected heroine voice consistently.
- Connected Hermes endpoint completes a named multi-turn conversation.
- Disconnect/reconnect returns to the same identity.
- Agent progress and approval waits never freeze the pet window.

---

# Milestone 4 — Touch and Food

## Objective

Turn pickup-only input and separate prop windows into meaningful shared physical interaction.

## Gesture vocabulary

- quick poke/tap
- head pat/stroke
- hold/pick-up
- drag/reposition

Classification uses hit region, duration, travel distance, and velocity. Repeat guards prevent animation chatter.

## Food vocabulary

First demo:

- cookie
- popsicle

Player can:

- take/hold item
- move it through desktop space
- offer it directly
- drop it

Companion can:

- notice it
- approach
- pick it up
- accept, postpone, or decline
- consume it
- react through animation, speech, and routine context

Food is enrichment, not required care. At meal time she still feeds herself if the player does nothing.

## Milestone 4 gate

- Blind player can discover poke, pat, pickup, and drag.
- Gesture classification preserves existing drag/fling invariants.
- Both foods complete hold → offer/drop → pickup → consume loops.
- Food interruption can resume/adapt the scheduled routine.
- No item/window residue after remove, cancel, or restart.

---

# Milestone 5 — Pool Day Showcase Pack

## Objective

Prove that the Toybox can add a coherent themed activity without hard-coding a second game into `main.js`.

## Pack content

- swimsuit outfit
- popsicle integration or themed variant
- small pool activity prop
- beach towel or lawn chair prop
- swimming/enter/loop/exit/recovery animations
- relaxing/sunbathing animation set
- Pool Day leisure routine
- optional themed dialogue/persona fragments
- required asset/animation validation

## Pack lifecycle

- discovered from manifest
- enabled/disabled cleanly
- adds content to the schedule's flexible leisure pool
- disabling during an active routine exits safely to Core Day
- degraded/missing assets disable only the affected routine, not the app
- no arbitrary pack code

## Milestone 5 gate

- Pool Day visibly changes outfit, props, animation, and daily behavior.
- Entire routine is contributed through Content Pack v1.
- Pack disable restores Core Day without restart or residue.
- The pack is good enough to serve as the template for future Cozy Home and Assistant Workday packs.

---

# Milestone 6 — Integrated “One Day With Her” Demo

## Objective

Make all demo loops coexist as one experience rather than a menu of technical proofs.

## Required day moments

- wake/get ready and outfit transition
- breakfast/lunch/dinner anchors
- one hobby/work block
- one leisure block
- optional Pool Day selection
- text/voice conversation
- optional morning brief from connected Mind
- touch/pickup interaction
- food offer/drop interaction
- media/music-aware reaction
- the approved portion of the [`Media Companionship Design`](./00-media-companionship-design.md), including explicit activity exit/recovery
- wind-down and sleep

## Integration rules

- Scheduler owns planned activity.
- Game FSM owns legal state transitions.
- Routine logic owns in-activity sequencing.
- Mind may suggest intents; it never directly controls body/world authority.
- Player actions have immediate responsive priority.
- Proactive conversation respects quiet hours, cooldowns, focus, and recent engagement.
- Developer observability stays backstage.

## Milestone 6 gate

- Accelerated full day passes repeatedly from a clean profile.
- Two-hour real-time soak has no focus stealing, runaway logs, repeated chatter, or obstructive behavior.
- Agent disconnect, model failure, missing pack, removed prop, and interrupted routine all recover.
- A new player can explain what she did during the day and how they interacted with her.

---

# Milestone 7 — Steam Demo Hardening

## Objective

Produce a real distributable Steam demo, not a repo that runs on Mic's machine.

## Release engineering

- Upgrade Electron to a supported version and clear high-severity audit findings.
- Add reproducible Windows packaging.
- Use per-user writable settings, save, memory, model, and log roots.
- Clean install, first run, update, uninstall, and data-retention paths.
- Bounded crash recovery and log rotation.
- Target minimum/recommended hardware based on measured Electron, TTS, and local-model performance.

## First-run experience

- Meet the heroine and learn her name/identity.
- Explain that she follows real local time.
- Choose default warm tone; optional romance is an explicit setting.
- Demonstrate talk, touch, and one prop without opening developer UI.
- Explain local memory and deletion/reset controls.
- Offer optional agent connection after the companion is already alive.
- Detect local-brain compatibility if a bundled model is offered.

## Steam and AI disclosure

If generative AI appears in the public build, complete Steam's AI Content Survey accurately and align build, safeguards, and store claims.[1]

- Disclose local versus cloud generation.
- Explain what context leaves the machine.
- Provide content controls/reporting appropriate to live generation.
- Define rating boundaries for optional romantic content.
- No therapeutic or human-equivalence claims.

## Playtest gates

### First ten minutes

- Player discovers chat, touch, pickup, and one prop.
- Heroine's personality and autonomous activity are legible.

### Accelerated day

- Every anchor executes.
- At least one interrupt resumes/adapts correctly.
- Pool Day can become the leisure block.

### Offline

- Core Day, touch, food, TTS, and basic conversation work with no agent.

### Connected

- Hermes/generic agent adds useful capability without replacing identity.

### Release

- Fresh Windows install works without repo paths or developer assistance.
- Uninstall behavior and retained player data are explicit.
- Default verification includes acceptance and leaves the worktree/build inputs clean.

## Milestone 7 gate

A fresh player can install the demo, meet her, observe part of her day, talk and hear a reply, pet/pick her up, give food, preview Pool Day, optionally connect a Mind, close/relaunch, and continue without developer assistance.

---

## 5. Explicitly Deferred Until After the Demo

- Public Steam Workshop/mod UI.
- Arbitrary code plugins.
- Multiple playable companions.
- Character import as a headline feature.
- Full speech-to-text/dictation if the stretch goal misses.
- Email/calendar/account integrations inside the pet.
- Broad autonomous file/web/computer control from the local model.
- Hosted-AI subscription or compute billing.
- Full relationship simulation, romance progression system, or visible bond XP.
- Punitive hunger, sickness, death, or neglect mechanics.
- Currency/economy/loot progression.
- 16-direction expansion unless required by final 3D export pipeline.
- More behaviour states that do not support Core Day or Pool Day.
- Family 15 extension-authoring work in its previous form.
- Mouse tag game.
- Cozy Home and Assistant Workday packs—the ambition is preserved, but they follow the demo and validate the next pack generation.

---

## 6. Post-Demo Expansion Sequence

1. Use playtest and Steam-demo feedback to rebar weak core loops.
2. Produce a second post-demo first-party pack:
   - **Cozy Home** candidate: bed/bedroom, meals, reading, indoor leisure, pajamas.
   - **Assistant Workday** candidate: desk, coffee, briefs, reminders, focus routines.
3. Stabilize Content Pack v1 against both packs.
4. Package first-party activity/outfit DLC.
5. Publish data-only community authoring documentation and validators.
6. Add Steam Workshop discovery/installation when schema compatibility is mature.
7. Add permissioned code plugins with trust, failure isolation, and version contracts.
8. Expand agent connectors, voice choices, local models, routines, environments, outfits, and props.

---

## 7. Stop Rules Against Wheel-Spinning

- A subsystem is not admitted unless it improves One Day With Her, removes a release blocker, or proves the Toybox seam.
- One failed checkpoint/finding family receives one bounded correction cycle; a second failure stops for Mic's decision.
- `14b` cannot continue blocking touch, food, Life, or Mind work after Milestone 0.
- No more offline dialogue-tree expansion before the local-brain verdict.
- No public mod SDK before two internal packs validate the schema.
- No code plugins before data-only content is stable.
- No new art family before its player-visible routine is specified and testable in accelerated time.
- Deterministic green checks are necessary; operator/player experience decides acceptance.
- Test runs must use isolated storage and leave live personal memory untouched.
- Full role-loop/conductor mechanics apply only to Gear 3. Gear 1 is direct; Gear 2 has one focused reviewer.
- Every development run stops with a Value Receipt and exact Mic test card before the next player-facing increment.

---

## 8. Remaining Owner Decisions — Not Roadmap Blockers

These can be resolved inside the relevant milestone:

- heroine name and final visual identity
- final voice/TTS engine and voice actor/model strategy
- target minimum/recommended PC hardware
- exact local-brain latency and quality thresholds
- precise Core Day animation list
- final pool/towel/lawn-chair asset scope
- which first post-demo pack ships first: Cozy Home or Assistant Workday
- premium base-game price and DLC price bands
- whether romance settings ship in the demo or full game only

---

## 9. Approval Record

Mic approved this roadmap on `2026-08-25`. Approval enacts the following authority:

1. This document is the product roadmap authority for the Steam demo.
2. The old 11–15 family roadmap is a technical/history backlog, not execution order.
3. `STATUS.md` and the progress tracker point to Milestone 0 as the next work.
4. Stale current-state claims in the prior family roadmap are explicitly demoted rather than silently treated as current.
5. M0A receives a fresh Architect plan and risk review; M0B/M0C remain Gear-1 direct work after Spec Gate.

## Sources

[1] https://partner.steamgames.com/doc/gettingstarted/contentsurvey — Steamworks Content Survey
[2] https://huggingface.co/Qwen/Qwen3-1.7B — Qwen3-1.7B model card
[3] https://huggingface.co/api/models/Qwen/Qwen3-1.7B-GGUF/tree/main?recursive=true — Qwen3-1.7B GGUF files
[4] https://huggingface.co/ggml-org/SmolLM3-3B-GGUF — SmolLM3-3B GGUF model card
[5] https://huggingface.co/api/models/ggml-org/SmolLM3-3B-GGUF/tree/main?recursive=true — SmolLM3-3B GGUF files
[6] https://huggingface.co/microsoft/Phi-4-mini-instruct — Phi-4-mini-instruct model card
[7] https://github.com/ggml-org/llama.cpp — llama.cpp
[8] https://hermes-agent.nousresearch.com/docs/user-guide/features/api-server — Hermes Agent API Server
