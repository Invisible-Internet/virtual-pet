# AGENTS.md

This file contains static project instructions for AI agents working in `virtual-pet`. It must not contain current deliverable status, session history, or rolling implementation summaries.

## Authority And Startup

Read in this order:

1. `AGENTS.md` - stable project rules and invariants.
2. `STATUS.md` - current deliverable, authorization, next actions, and shipped outcome.
3. `docs/plan/00-product-vision.md` - long-term product identity.
4. `docs/plan/00-steam-demo-roadmap.md` - approved Steam-demo execution order.
5. `docs/plan/00-progress-tracker.md` - current gates and handoff history.
6. The active deliverable named by `STATUS.md`.
7. `docs/plan/00-development-workflow.md` when planning, implementing, reviewing, accepting, or handing off work.

Do not load the historical family rough-in unless the active work explicitly needs it. Do not write current status into this file; update `STATUS.md`.

## Product North Star

Virtual Pet is a five-layer living AI desktop companion:

- **Mind** - authored local personality, optional local brain, and agent connectors.
- **Body** - one authored heroine with animation, outfits, touch, text, and voice.
- **Life** - a self-sufficient real-time daily routine.
- **World** - touch, food, props, activities, and desktop/media context.
- **Toybox** - data-driven content packs that can mature into DLC and mods.

The first Steam-demo container is **One Day With Her**. Build a small complete game with platform-shaped seams, not a platform before a game.

## Runtime Map

- Runtime: Electron desktop app with a transparent frameless pet window.
- `main.js`: window lifecycle, movement authority, state arbitration, desktop context, and runtime orchestration.
- `preload.js`: minimal context-isolated IPC bridge.
- `renderer.js`: Canvas rendering, visible body language, and pointer forwarding.
- `index.html`: renderer host.
- `config/`: runtime settings, state catalog, persona profiles, and content metadata.
- `scripts/check-*.js`: deterministic contract checks.

Windows commands run through Git Bash/MSYS in Hermes. Use native `C:/...` paths for native Windows programs.

## Critical Invariants

Preserve these unless an approved deliverable explicitly changes them:

1. Main process owns drag deltas, movement, clamping, and legal state transitions.
2. Window content size remains fixed during drag.
3. Pet visual bounds and draw/clamp anchors remain synchronized across main and renderer authority.
4. `preload.js` remains minimal and secure:
   - `contextIsolation: true`
   - `nodeIntegration: false`
   - expose only required IPC APIs
5. AI/local models may suggest speech, emotion, or intents; they do not directly write body/world state, files, memory canon, or tools.
6. The companion remains usable without a connected agent.
7. Pointer capture stays on the Canvas element, never `window`.
8. Player data, live personal memory, credentials, and external agent state fail closed under test/development isolation.

## Three-Gear Delivery Selector

The Virtual Pet project uses proportional delivery. Select and record one gear before implementation. Loading the global `role-loop` skill does not select Gear 3.

The admission card is:

```text
Player-visible outcome or risk retired:
Where Mic will see/play/inspect it:
Consequence tier and named prohibited result:
Delivery gear:
Maximum independent agent dispatches:
Mic checkpoint:
Stop condition:
```

### Gear 1 - Direct (default)

Primea inspects, implements, and runs proportionate tests directly. Mic accepts player-visible checkpoints. Initial independent dispatch budget: **0**.

Use for ordinary game mechanics, UI, animation/state wiring, content packs, documentation, local experiments, recoverable defects, and isolated spikes whose outcome is directly testable.

### Gear 2 - Focused independent review

Primea builds directly. One fresh independent specialist reviews only the named consequential boundary at source freeze. Initial independent dispatch budget: **1**.

Use when architecture is settled but one seam deserves adversarial review: save migration, local-memory isolation after its authority is settled, authenticated agent connectors, installer/update behavior, player-data deletion, model packaging, or content-pack compatibility.

### Gear 3 - Full Architect / Builder / Critic loop

Use Architect -> risk review -> Builder -> fresh Critic only when authority or architecture is new or unclear for a catastrophic boundary. Initial independent dispatch budget: **3**.

Default Gear-3 topology keeps that budget honest: Primea serves as Architect in the current session without editing source; independent dispatch 1 is the pre-build risk reviewer, dispatch 2 is the Builder, and dispatch 3 is the fresh final Critic. A separate independent Architect requires Mic's approval to exceed the budget.

Examples:

- secrets or credential custody
- live agent tool/action authority
- destructive or irreversible save/memory migration
- fail-closed isolation where live personal data is at risk
- untrusted code-plugin sandboxing
- public Steam release/payment/production architecture
- destructive cleanup or irreversible external mutation

A settled bounded Tier-A operation may use Gear 2 plus normal immediate owner approval. Provider involvement alone does not force Gear 3.

The global `role-loop` skill's mechanics apply only after Gear 3 is selected. This project's one-correction cap overrides automatic multi-round/rebar expansion.

## Strict Dispatch And Correction Budget

- Gear 1: zero initial independent dispatches.
- Gear 2: one initial focused-review dispatch.
- Gear 3: Primea Architect plus three independent dispatches - risk reviewer, Builder, fresh final Critic.
- Any gear receives at most **one bounded correction cycle for the same failed checkpoint or finding family**.
- After that cycle, stop and return the exact unresolved outcome/invariant, spend, and options to Mic.
- No renamed prompt, resumed session, nested agent, new plan version, or synthetic reproduction resets the counter.
- Exceeding the selected budget requires Mic's explicit approval.
- Evidence-only drift in briefs, loop state, verdicts, manifests, or cost logs cannot escalate gear or block product work unless it proves a named catastrophic product invariant wrong.

## Owner-Visible Development Runs

A development run is one coherent Direct build or one Gear-3 Builder dispatch that leaves the project runnable.

Before a run, the active deliverable records an **Owner Value Contract**:

- what becomes playable, visible, or inspectable
- exact launch and interaction path
- expected visible signals
- automated proof reserved for non-human invariants
- selected gear and dispatch budget
- stop condition

After the run, stop before starting the next player-facing increment and record a **Value Receipt**:

| Item | Required answer |
|---|---|
| Player capability now real | What Mic/player can do that was impossible before |
| Exact trial | Command plus click/action path |
| Expected visible result | What should visibly happen |
| Automated proof | Exact commands and outcomes |
| Mic observation | `pending`, `pass`, or exact mismatch |
| Spend | Independent dispatches, correction count, wall time/tokens when observable |
| Remaining gap | Next player-visible capability or named risk |
| Cut/defer | Work intentionally not purchased now |
| Recommendation | Explicit `GO` or `NO-GO` |

If the run is a prerequisite or spike with no app-visible change, it must retire a named risk and produce an inspectable artifact or measured verdict. Plans, manifests, review counts, and green tests alone are not customer/player value.

If Mic needs coaching to discover an ordinary interaction, record a usability defect instead of steering around it. Primea prepares the app, profile, test data, and concise trial card; Mic should not need to decode logs or internal architecture.

## Gates

- **Spec Gate:** owner value contract, gear admission, demo path, failure/recovery path, allowed edit surface, tests, and acceptance bar are explicit.
- **Build Gate:** one runnable increment exists, targeted checks are green, and a Value Receipt plus Mic test card exists.
- **Acceptance Gate:** Mic runs the card, observes the promised result and recovery behavior, and gives GO. `accepted` is the only terminal deliverable state.

Failed owner feedback moves the deliverable to `iterating`. One bounded correction cycle is allowed for the same checkpoint; a second failure stops for Mic's decision.

## Engineering Rules

- Inspect definitions and usages before editing; do not invent APIs, files, dependencies, or imports.
- Prefer small pure policy modules and narrow wiring over extending `main.js` blindly.
- Preserve unrelated user changes; no drive-by refactors or formatting.
- Do not add dependencies without an approved need and impact statement.
- Keep code ASCII unless the file already requires otherwise.
- Do not commit, push, publish, spend money, message others, mutate providers, or perform destructive/external actions unless Mic explicitly asks.
- Never read, print, or commit secrets. Leave `.env` and credential stores alone unless explicitly requested.

## Verification

Use targeted checks during a run. Run the full regression once at milestone/source freeze rather than after every tiny correction.

Typical commands:

```bash
npm run check:syntax
npm run check:contracts
npm run check:layout
npm run check:assets
npm run check:acceptance
```

`npm run check` is useful but does not replace an explicitly required acceptance lane. Until M0 isolation is accepted, do not run app/test paths that can touch live personal memory without an approved isolated profile.

For movement/monitor work, also verify manually:

1. Slow drag across monitor seams in both directions is smooth.
2. Pet visual bounds stop at intended edges.
3. Taskbar behavior matches configuration.
4. Repeated grab/release does not drift or shrink drag range.
5. Window size does not grow during drag.

## Status And Session Handoff

At the end of a material session:

1. update the active deliverable
2. update `docs/plan/00-progress-tracker.md`
3. update repo-root `STATUS.md`
4. update `README.md` only if project-level authority or onboarding changed
5. record `visible app/runtime change delivered` or `no visible app change` with the reason
6. include the current Value Receipt or state why none is due

Never put rolling status or session history back into `AGENTS.md`.
