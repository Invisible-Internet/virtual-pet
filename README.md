# Virtual Pet

`virtual-pet` is a Windows-first living AI desktop companion: one authored heroine with an autonomous cozy daily life, expressive physical interaction, text and voice conversation, optional agent embodiment, and data-driven content packs.

The product is organized as five reinforcing layers: **Mind**, **Body**, **Life**, **World**, and **Toybox**. The first Steam-demo container is **One Day With Her**.

## Current Project State
- The v1 roadmap is complete through D10.
- Mic approved the product vision and Steam-demo roadmap on `2026-08-25`.
- Current work is Steam Demo Milestone 0: `steam-demo-m0-truth-before-production` (`specifying`; no implementation authorized before Spec Gate and risk review).
- The shipped app already includes:
  - fixed-size drag/fling desktop movement
  - roaming and user-defined roam zones
  - visible state runtime
  - dialog surface with offline fallback replies and bubble output
  - tray/inventory shell surface
  - extension discovery and prop interaction routing
  - OpenClaw bridge with online, timeout, and offline behavior
  - memory pipeline with local and Obsidian-backed modes
  - Spotify, FreshRSS, and local media sensing slices
  - acceptance coverage with automated smoke checks plus operator-visible evidence
- Future work follows the approved `docs/plan/00-steam-demo-roadmap.md` and the post-v1 gate workflow.
- The former families `11`-`15` order remains historical/technical backlog only.

## Architecture Principles
- Local deterministic authority stays in control.
- Agent Minds are advisory only; the game owns body/world state.
- Generic authenticated agent endpoints are primary; Hermes is the reference connector and OpenClaw remains a supported second adapter.
- Graceful degradation is required.
- Settings and external paths are config-first.
- Future work should land as showcase-first, operator-verifiable slices.
- Build a small complete game with platform-shaped seams, not a platform before a game.

## How We Develop New Deliverables
1. Start with [`docs/plan/00-progress-tracker.md`](./docs/plan/00-progress-tracker.md).
2. If no deliverable is active, read [`docs/plan/00-development-workflow.md`](./docs/plan/00-development-workflow.md) and copy the template from [`docs/plan/templates/deliverable-template.md`](./docs/plan/templates/deliverable-template.md).
3. Record the player outcome, consequence tier, delivery gear, dispatch budget, Mic checkpoint, and stop condition.
4. Gear 1 Direct is default; Gear 2 adds one focused review; Gear 3 uses the full role loop only for new/unclear catastrophic authority.
5. Define the Owner Value Contract, showcase promise, operator demo, and failure/recovery path before implementation.
6. Pass `Spec Gate`, build one runnable increment, then stop with a Value Receipt and exact Mic trial.
7. The same failed checkpoint gets one bounded correction cycle, then stops for Mic's decision.
8. Close only when `Acceptance Gate` passes and the deliverable, tracker, and repo-root `STATUS.md` agree.

## Docs Map
- Product vision: [`docs/plan/00-product-vision.md`](./docs/plan/00-product-vision.md)
- Steam-demo roadmap: [`docs/plan/00-steam-demo-roadmap.md`](./docs/plan/00-steam-demo-roadmap.md)
- Current M0 deliverable: [`docs/plan/steam-demo-m0-truth-before-production.md`](./docs/plan/steam-demo-m0-truth-before-production.md)
- Workflow: [`docs/plan/00-development-workflow.md`](./docs/plan/00-development-workflow.md)
- Deliverable template: [`docs/plan/templates/deliverable-template.md`](./docs/plan/templates/deliverable-template.md)
- Tracker: [`docs/plan/00-progress-tracker.md`](./docs/plan/00-progress-tracker.md)
- Historical master roadmap: [`docs/plan/00-master-roadmap.md`](./docs/plan/00-master-roadmap.md)
- Historical family rough-in: [`docs/plan/11-15-post-v1-roadmap-rough-in.md`](./docs/plan/11-15-post-v1-roadmap-rough-in.md)
- Decisions log: [`docs/plan/09-decisions-log.md`](./docs/plan/09-decisions-log.md)
- v1 tracker archive: [`docs/plan/archive/00-progress-tracker-v1-history.md`](./docs/plan/archive/00-progress-tracker-v1-history.md)

## Getting Started
Install dependencies:

```bash
npm install
```

Run the app in the default isolated development profile:

```bash
npm start
```

Each isolated launch creates and preserves one unique root under the OS temp directory. The child does not inherit provider credentials, and Status -> Paths / Sources shows the active profile and mutable paths.

Use the normal user profile only as an explicit owner-gated action:

```bash
npm run start:normal
```

Normal mode may load ignored local settings and connected personal services. Automated checks never use it.

Run checks:

```bash
npm run check
```

Useful targeted checks:

```bash
npm run check:isolation
npm run check:acceptance
npm run check:workspace
npm run bootstrap:obsidian-vault
```

`check:acceptance` writes run evidence to a temporary directory by default. Updating tracked canonical acceptance reports requires the deliberate `npm run check:acceptance:canonical` command.

## Contribution Notes
Contributions should preserve the current architecture constraints:
- main process remains authoritative for movement and state arbitration
- renderer remains Canvas-based for this product line
- connected/local AI remains advisory only; game authority owns legal state transitions
- future work should follow the post-v1 workflow and ship with explicit visible/manual proof
- every development run must answer what became playable or which named risk was retired

## License
MIT
