# Virtual Pet Steam Demo Product Reset Plan

> **Status:** ARCHIVED INVENTORY — technical and market findings retained; the narrow relationship-memory-first roadmap sections are superseded by [`../00-steam-demo-roadmap.md`](../00-steam-demo-roadmap.md).
>
> **For Hermes:** Treat this as evidence, not execution authority. Use the approved product vision and Steam-demo roadmap for current direction.

**Goal:** Turn the current technically capable desktop-pet prototype into a focused, testable Steam demo for one authored AI companion whose defining promise is: **she lives with you, remembers you, and responds like the same person over time.**

**Architecture:** Keep the existing Electron/window, movement, renderer, state, memory, and observability foundations. Stop expanding subsystem breadth. Add only thin, testable mechanics that prove relationship continuity, physical interaction, and meaningful prop use; place new policy in small modules rather than extending the `main.js` monolith.

**Tech Stack:** Electron/CommonJS/Canvas, deterministic Node check scripts, Markdown-first local memory, optional OpenClaw enrichment.

---

## 1. Executive Finding

The project is **not technically floundering**. It is **product-direction floundering**.

The codebase has strong deterministic infrastructure, extensive observability, and green checks. The roadmap, however, is organized around capability families and subsystem completion rather than the emotional promise a Steam player is buying. This lets a technically valid feature such as `14b` consume repeated implementation/field-test passes without answering the product-level question: **why will someone care about this companion tomorrow?**

### The reset in one sentence

Stop asking **“What subsystem comes after 14b?”** and start asking **“What is the smallest experience that makes a player feel seen, remembered, and fond of her?”**

---

## 2. Product Thesis Locked With Mic

### Steam-facing promise

> **A cozy AI companion who lives on your desktop, remembers the little things, and responds through expressive body language—quiet when you're busy, there when you reach for her.**

### Audience

- Primary: AI/virtual-companion fans who also like anime-style characters.
- Adjacent: cozy-game players seeking a low-pressure desktop companion.

### Character strategy

- One polished canonical heroine.
- Strong authored identity; do not lead with imports, model marketplaces, or many starter characters.
- Warm companion by default.
- Optional flirtatious/romantic tone in settings; not the forced default.

### Relationship model

- No visible bond XP or formal relationship level.
- No hunger/hygiene/death treadmill.
- The relationship itself is progression.
- First proof of deepening: she recalls a meaningful detail from an earlier conversation.
- Gentle moods/desires may create opportunities for interaction, but absence never punishes the player.

### Required demo verbs

1. **Talk / ask for help** — centered on remembering conversations, preferences, and commitments.
2. **Touch / pet / pick up** — distinct readable body-language reactions, not just dragging.
3. **Give / place props** — the heroine notices and meaningfully uses a small curated set.

### AI delivery model

- Rich authored local personality and local memory must work with no provider setup.
- Connected AI/OpenClaw may deepen conversation and utility.
- The normal demo path must not require the player to configure OpenClaw.
- Do not market deterministic local behavior as full generative AI; explain the connected enhancement honestly.

---

## 3. Current Inventory

### 3.1 Repository health

| Area | Observed state | Product meaning |
| --- | --- | --- |
| Git | `main` is ahead of `origin/main` by 5 commits; working tree clean at audit time | Work is coherent locally, but a backup/push decision remains owner-controlled |
| Core verification | `npm run check` passed | Syntax, 27 contract lanes, layout, and all 15 sprite states are green |
| Acceptance verification | `npm run check:acceptance` passed `29/29` | Strong deterministic regression baseline |
| Default verification gap | `npm run check` does **not** invoke `check:acceptance` | A green default check is not the complete project gate; the canonical release command must include acceptance without rewriting tracked evidence |
| Scale | 185 tracked files; 47,380 JS lines; 13,576 Markdown lines; 9,512 lines in check/acceptance harnesses | This is no longer a tiny prototype; product focus and change isolation now matter |
| Concentration | `main.js` = 11,952 lines; `renderer.js` = 3,997 lines | New mechanics must not keep accumulating directly in these files |
| Runtime | Live audit booted; renderer became healthy and pet roamed | App is runnable, not a paper architecture |
| Live cadence sample | 63 state activations in the last 400 seconds (39 Idle, 21 Roam, 3 WatchMode) | Policy is busy internally; visual calm must be judged with a soak test, not inferred from green contracts |
| Electron | Installed `electron@30.5.1` | Release foundation is stale |
| Dependency audit | `npm audit` reports 2 high-severity vulnerable packages; suggested fix is Electron 44, a major upgrade | Must be resolved before a public Steam build |
| Packaging | No `electron-builder`, Electron Forge, Steamworks, NSIS, or packaging script found | There is no verified distributable demo yet |
| Test-data isolation | The live smoke appended a suppressed `online_reflection_run` to `W:\AI\OpenClaw\Memory\Vault\01_Logs\2026-08-25.md` even with OpenClaw disabled | Development and acceptance runs are not safely isolated from the operator's live memory store |

### 3.2 Strong foundations to keep

- Transparent, frameless, always-on-top Electron pet window.
- Main-process authority for movement, drag, fling, clamping, and state arbitration.
- Canvas sprite renderer with gaze, blink, direction, overlays, and 15-state manifest validation.
- Deterministic state runtime and pure policy modules.
- Offline dialog path, optional OpenClaw path, bounded recent dialog context, persona export, and proactive suppression.
- Markdown-first memory pipeline, persona snapshot, recent observations, and provenance/status surfaces.
- Setup flow for companion/user identity and authored personality material.
- Multi-window prop foundation and pool-ring placement flow.
- Strong plain-Node regression checks and a repeatable acceptance matrix.
- Existing `14a`/`14ab`/`14b` ambient movement work as supporting behaviour—not as the product's headline.

### 3.3 Missing or too thin for the demo promise

#### A. Relationship memory is scaffolding, not yet the hero mechanic

Current local recall is bounded to:

- pet name
- nickname
- birthday
- up to three recent highlights from a small observation allowlist

There is no general first-class memory object for a player fact, preference, promise/commitment, or shared moment, and no reliable natural resurfacing policy. The system can prove that it stores logs; it does not yet prove **“she remembered me.”**

#### B. Touch interaction is absent

The pet renderer currently treats `pointerdown` as the beginning of drag. It does not distinguish:

- tap
- head pat/stroke
- hold/pick-up
- drag
- repeated touch or touch location

This means one of the three required demo verbs is missing, not merely unpolished.

#### C. Props are infrastructure-thin

- The built-in quick-prop surface contains one pool ring.
- The registry can emit a generic prop interaction intent.
- There is no small authored gift set, preference response, approach/use loop, or relationship-aware prop reaction.

#### D. One-character authorship is not yet the product authority

- Runtime default is a generic `girl` character id.
- Several current states use coloured placeholder sheets.
- Setup exposes multiple personality presets, while the product decision is now one authored heroine with optional tone adjustment.
- The character needs a coherent name, voice/tone bible, silhouette, expression language, and interaction vocabulary before adding more states.

#### E. Steam product foundation is missing

- No packaged Windows build.
- No clean-install/update/uninstall test.
- No first-run path for a normal Steam player.
- No Steam app/depot/cloud/achievement integration plan.
- No release privacy/on-device/connected-AI disclosure flow.
- Electron security upgrade unresolved.

#### F. Release and test hygiene has concrete defects

- The documented `14b` stand chance says 12% → 50% over eight minutes, but `standChanceForAge()` currently interpolates from `0.12` to `WATCH_STAND_RAMP_WEIGHT = 0.38`; the deterministic test encodes 38% as the valid cap. This is a verified spec/code/test mismatch.
- The automated `D14b` acceptance description still names the retired `perch/patrol/run-bounce` lanes while executable policy uses the calm sit/stand/walk posture model.
- State/watch lines are written to `pet-debug.log` even when diagnostics are disabled, but `maybeRotateDiagnosticsLog()` immediately returns when diagnostics are disabled. In the normal always-on evidence path, the file can therefore grow without rotation.
- `pet-debug.log` resolves under `__dirname`, not a per-user writable log directory. That is unsuitable for a packaged/signed install.
- Running `check:acceptance` rewrites tracked timestamp/duration evidence files. Audit-only verification should not dirty the worktree.
- Quiet-hours policy is currently a stub (`isProactiveQuietHoursActive()` returns `false`), which conflicts with an hours-long, low-interruption companion goal.
- The configured Obsidian adapter records suppressed reflection runs even when OpenClaw is disabled. Test/demo profiles need explicit storage isolation and the product should avoid recording operational no-ops as relationship memory.

### 3.4 Documentation drift

`STATUS.md` is the most current operational summary. Several older authority-looking documents conflict with it:

- `README.md` still names `11a` as the active deliverable.
- `00-master-roadmap.md` says there is no active deliverable.
- `11-15-post-v1-roadmap-rough-in.md` describes `14b` as `specifying`.
- `00-progress-tracker.md` contains both stale gate text and later fifth-pass guidance.
- `AGENTS.md` still contains large historical status blocks even though Mic moved session status to `STATUS.md`.

This creates restart cost and encourages process work that does not improve the game.

---

## 4. Market Signal and Positioning

This is a real category, but the obvious lanes are already occupied:

- **VPet-Simulator** proves strong demand for expressive anime desktop pets, care interactions, mods, and Workshop content; its Steam page reports 95% positive English reviews across 3,676 reviews.[1]
- **Desktop Mate** focuses on polished character presence, window/mouse interaction, and licensed-character DLC; character-specific gestures, pat reactions, and voice are monetizable content.[2][3]
- **Weyrdlets** blends ambient desktop presence, feeding, items, decoration, minigames, and productivity tools.[4]
- **AI Desktop Pet** already competes on feature breadth: bundled local LLM, voice, screen vision, many model formats, persona cards, Workshop, and optional cloud accounts.[5]
- **AI Desk Pet** competes on broad assistant/agent utility: files, web, code execution, voice, long-term memory, vision, and Live2D customization.[6]
- **Spirit City** demonstrates the power of a coherent cozy aesthetic plus lightweight real-life utility and companion interaction.[7]
- **Desktop Friend** represents the care-and-consequences lane, including sickness/death—explicitly not our chosen direction.[8]

### Recommended whitespace

Do **not** try to out-feature AI agent tools or out-content Workshop ecosystems.

Own this narrower promise:

> **One memorable heroine whose physical reactions and conversational memory feel like one coherent personality. No chores. No setup project. No feature soup.**

If connected generation appears in the public build, Steam requires the product's use of generative AI to be described in its pre-release Content Survey; the build and store-page claims are reviewed against that disclosure.[9]

### Commercial hypothesis

- Demo: free, one canonical heroine, complete local relationship-memory slice, optional connected AI.
- Full game candidate: premium base product.
- Later expansion candidates: outfits, animation/reaction packs, voice packs, authored activity/prop packs, and optional connected-AI services.
- Do not decide pricing or recurring AI economics until the demo proves retention and affection.

---

## 5. Keep / Pause / Cut / Prototype

### Keep and strengthen

- Core desktop embodiment: roam, drag/fling, gaze, window awareness, calm watch behaviour.
- Dialog shell and bubble feedback.
- Local persona snapshot and optional OpenClaw bridge.
- Local memory persistence and observability.
- Prop-window foundation.
- Deterministic checks and operator test cards.

### Pause now

- `14c` in its current broad roadmap framing; reframe it as the product-critical **Reach Out** slice below.
- `14d-mouse-tag-game`.
- Family `15` extension showcase/authoring work.
- New integrations and broad assistant actions.
- More OpenClaw pairing/plugin polish for the normal demo path.
- 16-direction expansion.
- More behaviour states without final art and a product-level mechanic hypothesis.
- More personality presets or imported-character systems.

### Cut from the first demo

- Punitive care meters, sickness, death, and formal bond XP.
- Currency/economy/loot progression.
- Multiple playable characters.
- Workshop and user-imported character headline features.
- Broad file/web/code agent actions.
- Voice cloning and full speech stack.
- A required provider/API/OpenClaw onboarding flow.
- Exposing the developer Status/provenance surface as normal-player UX.

### Prototype next

1. **Remember Me** — one meaningful memory survives restart and resurfaces naturally.
2. **Reach Out** — tap, pat/stroke, hold/pick-up, and drag feel distinct.
3. **Give & React** — three curated props produce authored reactions and one remembered preference.

---

## 6. New Demo Roadmap

The old family roadmap becomes a **technical backlog**, not the product roadmap.

### Milestone 0 — Pivot Lock and Baseline

**Purpose:** Stop the wheel before building another slice.

**Actions:**

1. Timebox the `14b` fifth field test to one final acceptance attempt.
2. Before the pass, resolve the narrow 12%→50% spec/code/test mismatch and update the stale `D14b` acceptance description; do not broaden the slice.
3. If the calm-watch promise passes, close `14b` and freeze it.
4. If it fails, record the exact visible defect and park it unless the defect is a crash, destructive bug, or major ambient annoyance. Do not begin another repair cycle by reflex.
5. Preserve green baseline evidence:
   - `npm run check`
   - `npm run check:acceptance`
6. Declare the `11–15` family roadmap a technical backlog.
7. Create a short product brief and the demo roadmap from this approved plan.
8. Keep status updates in `STATUS.md`; reduce rather than expand tracker history.

**Gate:** No new implementation starts until Mic approves the product thesis, demo pillars, and cut list.

---

### Milestone 1 — Mechanic Lab

**Purpose:** Make mechanics cheap to test before spending art and integration effort.

**Scope:** Developer-only surface or command lane that can:

- reset/seed a local demo profile
- redirect all logs, memory, settings, and artifacts to an isolated temporary profile by default
- set the heroine's current mood/desire
- inject a candidate memory
- advance simulated time
- trigger a recall opportunity
- trigger touch gesture classifications
- spawn/remove each demo prop
- show the exact state/reason/memory/interaction trace
- export one compact test report

**Architecture:**

- New small module such as `mechanic-lab-runtime.js`.
- Reuse the existing Status shell internally, but do not turn it into player UI.
- All controls disabled in production builds.

**Gate:** Every demo mechanic can be put into its start state in under 30 seconds without editing files or waiting real-world hours.

The gate also requires zero writes to Mic's live Obsidian/OpenClaw memory paths during automated or mechanic-lab runs.

---

### Milestone 2 — Remember Me (Hero Vertical Slice)

**Player fantasy:** “She listened, kept it, and remembered later.”

**First memory types:**

- personal fact
- preference
- lightweight commitment/promise
- shared moment

**Smallest slice:**

1. Player tells her one meaningful detail using ordinary chat.
2. The system recognizes a bounded candidate.
3. She acknowledges it in-character.
4. Candidate persists locally with source, timestamp, confidence, and recall policy.
5. App closes and relaunches.
6. A later relevant conversation causes her to recall it naturally.
7. Her body language reinforces the moment with one authored animation/overlay beat.

**Important boundary:** Start with one safe memory schema and one recall policy. Do not build a general vector database, infinite memory browser, or autonomous identity rewrite.

**Suggested modules:**

- `relationship-memory.js` — schema, candidate normalization, persistence, retrieval.
- `relationship-recall-policy.js` — relevance, cooldown, anti-repeat, natural resurfacing.
- `scripts/check-relationship-memory.js` — deterministic capture/restart/recall checks.

**Automated gate:**

- capture → serialize → restart/rehydrate → retrieve is deterministic
- unrelated prompts do not leak the memory
- repeat recall is cooldown-bounded
- delete/reset removes the memory
- connected and disconnected modes use the same local memory authority

**Human gate:**

- Testers can answer “What did she remember?”
- The recall feels relevant rather than randomly injected.
- The moment feels like the same character, not a database readout.

---

### Milestone 3 — Reach Out

**Player fantasy:** “She can tell how I touched her.”

**Gesture vocabulary:**

- quick tap
- head pat/stroke
- hold/pick-up
- drag/reposition

**Smallest slice:**

1. Add hit zones to the current visible sprite bounds.
2. Classify gesture from location, distance, duration, and velocity.
3. Route the result through main-process authority.
4. Play one clear authored response per gesture.
5. Add a short repeat guard so rapid clicks do not cause animation chatter.
6. Preserve current drag/fling behaviour.

**Suggested modules:**

- `touch-interaction-policy.js`
- `scripts/check-touch-interaction-policy.js`

**Gate:** In a blind test, the player can discover pat and pick-up without opening documentation, and drag remains reliable.

---

### Milestone 4 — Give & React

**Player fantasy:** “She notices what I give her and has preferences.”

**First three props:** Pick a deliberately varied trio, for example:

- comforting item
- playful item
- interest/personality item

Do not add an economy. The point is reaction and characterization.

**Smallest slice:**

1. Player drags a prop from the simple inventory to the desktop.
2. Heroine notices it and approaches using existing movement authority.
3. She inspects/uses it with a clear reaction.
4. One prop reveals an authored preference.
5. That preference is eligible for later conversational recall.

**Suggested modules:**

- `prop-affinity-policy.js`
- `prop-interaction-runtime.js`
- deterministic check per prop lifecycle

**Gate:** Each prop produces a visibly different reaction, and at least one reaction links back into relationship memory.

---

### Milestone 5 — Ambient Bonding

**Player fantasy:** “She has a life without becoming a notification appliance.”

**Mood/desire vocabulary:** Keep it tiny:

- content
- curious
- sleepy
- wants company

No bars. No failure. No decay punishment.

**Scope:**

- Use deterministic events + time.
- Let mood change animation choice, touch response, prop interest, and conversational framing.
- Limit proactive bids for attention with strong cooldown/quiet-hour rules.
- Reuse accepted 14a/14ab/14b movement behaviour; do not expand it unless a playtest identifies a product-level problem.

**Gate:** A two-hour soak feels alive but unobtrusive. The player can ignore her without guilt, and engaging after a quiet period feels rewarding.

---

### Milestone 6 — Steam Demo Hardening

**Purpose:** Produce the actual sellable-demo artifact, not just a dev runtime.

**Actions:**

1. Spike and complete an Electron major upgrade that clears the audit.
2. Add a Windows packaging tool and reproducible build command.
3. Move runtime logs and writable local state to an explicit per-user data root; bound and rotate logs in the normal diagnostics-off path.
4. Produce a signed/versioned installable artifact plan.
5. Test clean install, first run, upgrade, uninstall, and leftover-data policy.
6. Create a normal-player onboarding flow:
   - meet/name the heroine
   - choose default vs optional romantic tone
   - explain local memory/privacy
   - optionally connect enhanced AI later
7. Separate local relationship memory from any cloud-bound context; provide clear inspect/delete/reset controls and truthful retention wording.
8. If connected generation is public, complete the Steam generative-AI disclosure and define player-facing content controls/reporting safeguards.
9. Set the content-rating boundary for optional romantic/flirtatious tone; do not let the default relationship setting create an accidental mature-content classification.
10. Hide developer diagnostics from the default experience.
11. Define target hardware and measure idle CPU, memory, GPU, and battery impact during a two-hour soak.
12. Add crash recovery and bounded log collection.
13. Add Steam demo configuration, save location, Cloud decision, and controller/keyboard/mouse disclosures as applicable.
14. Prepare the Steam store promise around the three proven verbs—not the entire architecture.

**Gate:** A fresh Windows user can install, meet her, talk, create a memory, relaunch, receive a recall, pat/pick her up, give a prop, and uninstall without developer assistance.

---

## 7. Mechanic Test Loop

Every mechanic must move through this loop:

1. **Hypothesis** — one sentence describing the intended player feeling.
2. **Cheap slice** — minimum implementation using placeholder art if necessary.
3. **Mechanic Lab test** — deterministic start state and trace.
4. **Five-minute operator card** — exact action, visible response, failure signal.
5. **Blind player test** — can someone discover and understand it without explanation?
6. **Decision** — `KEEP`, `TUNE`, or `CUT`.
7. **Iteration cap** — two same-family failed passes returns the mechanic to product/design review; no endless patch loop.

### Product-level test cards

#### Test A — First Contact

- Can a new player discover chat, touch, and prop placement?
- Does the heroine establish a distinct identity within ten minutes?

#### Test B — Return and Recall

- Tell her one meaningful detail.
- Close the app.
- Relaunch later.
- Trigger a relevant context.
- Confirm she recalls it naturally and accurately.

#### Test C — Quiet Co-presence

- Run for two hours while doing normal work.
- Record interruptions, repeated lines, focus steals, visual blocking, and resource use.
- Pass only if she feels present without becoming annoying.

#### Test D — Physical Readability

- Tap, pat, hold, and drag.
- Player should correctly describe the reaction differences without seeing debug labels.

#### Test E — Gift Meaning

- Offer three props.
- Player should be able to describe at least one apparent preference and one unique activity.

---

## 8. Architecture and Engineering Guardrails

- Do not rewrite the renderer or movement stack before the demo.
- Do not add a general ECS, behaviour-tree framework, or new plugin layer.
- New mechanic policy belongs in small pure modules with explicit inputs.
- `main.js` should orchestrate, not absorb the new policy implementation.
- Preserve main-process movement/clamp authority and minimal preload IPC.
- Final art is required before a mechanic can be called demo-ready, but placeholder art is allowed for the first `KEEP/TUNE/CUT` test.
- Package/security work is a release milestone, not optional polish.
- Automated and developer test lanes must use isolated storage and leave the tracked worktree clean.
- Normal-player UX must never require reading Status/provenance diagnostics.
- No new roadmap item is admitted unless it strengthens at least one of the three required demo verbs or removes a release blocker.

---

## 9. Definition of Demo Success

The demo succeeds when a fresh player can say all five of these honestly:

1. **“She feels like a specific person, not a skin over a chatbot.”**
2. **“She remembered something that mattered to me.”**
3. **“I can reach out and she responds differently depending on what I do.”**
4. **“She notices the things I give her.”**
5. **“I can leave her running without feeling nagged or obstructed.”**

Technical completion is necessary but insufficient. `29/29` green checks do not substitute for these statements.

---

## 10. Immediate Next Actions After Mic Approval

1. Run the one-timeboxed `14b` acceptance pass and freeze/park it.
2. Write the one-page product brief from Section 2.
3. Replace the active product roadmap with Milestones 0–6; retain old families as backlog/history.
4. Build the Mechanic Lab first.
5. Architect the **Remember Me** vertical slice before `14c`, `14d`, or family `15` work.
6. Do not begin touch or props until the recall slice can survive restart and pass its human test.

---

## 11. Open Decisions — Not Blockers Yet

These should be decided during character/product brief work, not before approving the pivot:

- heroine name and final visual identity
- exact optional-romance boundaries and content rating target
- first safe memory schema and deletion UX
- three demo props
- local authored voice treatment (text + SFX vs limited voice lines)
- whether the connected-AI path appears in the public demo or only in internal testing
- premium price hypothesis and post-demo monetization

## Sources

[1] https://store.steampowered.com/app/1920960/VPetSimulator
[2] https://store.steampowered.com/app/3301060/Desktop_Mate
[3] https://store.steampowered.com/app/4145000/Desktop_Mate_GUMI_DLC
[4] https://store.steampowered.com/app/2366060/Weyrdlets_20__Desktop_Pets
[5] https://store.steampowered.com/app/4227700/AI_Desktop_Pet
[6] https://store.steampowered.com/app/4417720/AI_Desk_Pet
[7] https://store.steampowered.com/app/2113850/Spirit_City_Lofi_Sessions
[8] https://store.steampowered.com/app/3964530/Desktop_Friend
[9] https://partner.steamgames.com/doc/gettingstarted/contentsurvey
