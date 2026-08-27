# Steam Demo Development Workflow

Related:
- Product Vision: [`00-product-vision.md`](./00-product-vision.md)
- Steam Demo Roadmap: [`00-steam-demo-roadmap.md`](./00-steam-demo-roadmap.md)
- Tracker: [`00-progress-tracker.md`](./00-progress-tracker.md)
- Master Roadmap: [`00-master-roadmap.md`](./00-master-roadmap.md)
- Decisions: [`09-decisions-log.md`](./09-decisions-log.md)
- Template: [`templates/deliverable-template.md`](./templates/deliverable-template.md)

## Purpose And Authority

This document governs how Virtual Pet work moves from an admitted player outcome to an accepted runnable checkpoint. It is process authority, not product authority. It does not authorize implementation, external actions, spending, publication, or destructive work that the active deliverable does not already permit.

The core question is:

> **What did Mic's money buy in this development run?**

A good answer is a playable/visible capability, or a named risk retired by real evidence. Plans, dispatches, review counts, and green tests are supporting evidence; they are not the product outcome.

## Core Principles

1. **Player-value-first** - every run targets one visible capability or named risk.
2. **Runnable vertical slices** - the app remains runnable after every checkpoint.
3. **Proportional process** - risk and architectural uncertainty select the gear.
4. **Owner in the loop** - Mic tests player-facing checkpoints before the next slice.
5. **Automate catastrophic boundaries** - manual play does not replace secrets, destructive-data, external-action, or isolation tests.
6. **One correction, then stop** - no runaway rebar/review cycle.
7. **Status has one home** - current state lives in `STATUS.md`, never `AGENTS.md`.

## Three-Gear Delivery Selector

Select and record one gear before implementation.

### Admission Card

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

Primea inspects, builds, and runs targeted tests directly. Mic accepts at player-visible checkpoints. Initial independent dispatch budget: **0**.

Use for:

- game mechanics and behavior policy
- UI and interaction work
- animation/state/content wiring
- documentation and local tooling
- recoverable bugs
- isolated performance/quality spikes
- ordinary refactors with direct regression coverage

### Gear 2 - Focused independent review

Primea builds directly and freezes the exact affected source. One fresh independent specialist reviews only the named consequential boundary. Initial independent dispatch budget: **1**.

Use when architecture is settled but the change is consequential, such as:

- save migration or player-data lifecycle
- authenticated agent connector changes
- installer/update/uninstall behavior
- local model packaging/runtime integration
- settled memory-isolation enforcement
- content-pack compatibility/versioning
- a bounded security-sensitive seam

The reviewer does not reopen unrelated hardening or redesign the product. The focused verdict is `ACCEPT`, `CORRECT`, or `STOP FOR MIC` against the named boundary.

### Gear 3 - Full Architect / Builder / Critic

Use a full role loop only when architecture or authority is new or unclear for a catastrophic boundary:

- secrets/credential custody
- live agent tool/action authority
- destructive or irreversible save/memory changes
- fail-closed isolation where live personal data is at risk
- untrusted code-plugin sandboxing
- public Steam/payment/production release architecture
- destructive cleanup or irreversible external mutation

Initial independent dispatch budget: **3**. Primea normally serves as Architect in the current session without editing source; dispatch 1 is the fresh pre-build risk reviewer, dispatch 2 is the Builder, and dispatch 3 is the fresh final Critic. A separate independent Architect requires Mic's approval to exceed the budget.

Loading the global `role-loop` skill does not select Gear 3. `AGENTS.md` and this workflow override its broad trigger. Once Gear 3 is selected, use its file permissions and role separation, but this project's one-correction cap overrides automatic multi-round/rebar expansion.

### Consequence Classes

- **Tier A - catastrophic:** exact identities, fail-closed behavior, cleanup/absence proof, owner approval for external mutation, and independent review. Gear 2 is allowed when architecture is settled and the review seam is narrow; Gear 3 when authority is new or unclear.
- **Tier B - recoverable correctness:** smallest deterministic test proving the visible/product invariant. Gear 1 is normal.
- **Tier C - process bookkeeping:** briefs, loop state, verdict files, manifests, and cost logs. Non-blocking unless their drift proves a named Tier-A product invariant wrong.

Do not escalate merely because work is called a milestone, spans many files, uses an AI provider, or has many tests. Escalate for consequence plus uncertainty.

## Strict Dispatch And Correction Budget

- Gear 1: zero initial independent dispatches.
- Gear 2: one initial focused-review dispatch.
- Gear 3: Primea Architect plus three independent dispatches - risk reviewer, Builder, fresh final Critic.
- Any gear receives at most one bounded correction cycle for the same failed checkpoint or finding family.
- Gear 2 may receive one focused re-review.
- Gear 3 may reuse only the role(s) needed to correct and re-judge the named finding.
- After the correction cycle, stop and return the exact unresolved result/invariant, spend, and options to Mic.
- Renamed prompts, resumed/fresh sessions, nested agents, new plan versions, or synthetic reproductions do not reset the counter.
- Exceeding the budget requires Mic's explicit approval.

## Development Run Contract

A **development run** is one coherent Gear-1/2 direct build or one Gear-3 Builder dispatch that leaves source runnable.

Before each run, record an **Owner Value Contract** in the active deliverable:

```text
Run ID:
Player capability or risk retired:
Exact launch path:
Exact player actions:
Expected visible result:
Automated non-human proof:
Allowed edit surface:
Selected gear and dispatch budget:
Stop condition:
```

Rules:

- Scope the run so Mic can test it without waiting for later invisible plumbing.
- If no player-visible result is possible, name the risk retired and produce an inspectable report, harness, benchmark, or recovery proof.
- If the run cannot end runnable, it is too broad or ordered incorrectly; split it before work.
- Do not land unreachable provisional code that depends on a future run.
- Primea prepares app state, isolated profile, fixtures, and exact trial steps. Mic does not decode architecture or logs to find the feature.

## Value Receipt And Mic Checkpoint

After every development run, stop before the next player-facing increment and record:

| Item | Required answer |
|---|---|
| Player capability now real | What a player can do now that was impossible before |
| Risk retired | Named premise/boundary proven, if this was prerequisite work |
| Working artifact | File/system and the real command/trial that exercised it |
| Exact Mic trial | Launch plus click/action path |
| Expected visible result | What Mic should see/hear/feel |
| Automated proof | Exact commands, exits, and meaningful counts/results |
| Mic observation | `pending`, `pass`, or exact mismatch |
| Spend | Independent dispatches, correction count, wall time/tokens when observable |
| Remaining gap | Next player-visible capability or unresolved risk |
| Cut/defer | Work intentionally not purchased now |
| Recommendation | Explicit `GO` or `NO-GO` |

Mic's normal checkpoint options are:

- **GO** - accept the run and admit the next planned checkpoint.
- **CORRECT** - use the one bounded correction cycle.
- **RE-SCOPE / STOP** - preserve the last runnable state and return to owner planning.

If Mic needs coaching to discover an ordinary interaction, record a usability defect. Do not steer around it and call the feature intuitive.

## Status Schema

- `queued` - admitted, not active
- `specifying` - value contract, gear, and demo are being locked
- `implementing` - Spec Gate passed; current run is building
- `iterating` - Mic or tests found a checkpoint mismatch; correction cycle active
- `blocked` - dependency or owner decision prevents progress
- `accepted` - Mic accepted the complete deliverable; terminal

Historical v1 records keep their historical wording.

## Gate Model

### Spec Gate

Pass only when:

- showcase promise is explicit
- Owner Value Contract for Run 1 is complete
- gear admission and dispatch budget are recorded
- exact launch/action/visible-result path is written
- failure/recovery path is written
- allowed edit surface and proportional tests are explicit
- acceptance bar and stop condition require no invention by Builder

### Build Gate

Pass only when:

- at least one runnable development run landed
- targeted checks are green
- the feature or risk-retirement artifact is actually inspectable
- Value Receipt is complete
- Mic's exact trial card exists
- source contains no unreachable/provisional dependency on a future run

Build Gate does not mean owner acceptance.

### Acceptance Gate

Pass only when:

- Mic ran each required checkpoint card
- promised visible behavior matched
- required failure/recovery behavior was exercised
- automated catastrophic-boundary checks passed
- correction notes are resolved or explicitly deferred
- Mic gave GO for deliverable closure

## Mandatory Deliverable Sections

Every new deliverable includes:

- Objective
- In Scope / Out of Scope
- Gear Admission
- Showcase Promise
- Owner Value Contract(s)
- Operator Demo Script
- Failure / Recovery Script
- Quick Operator Test Card
- Acceptance Evidence Checklist
- Development Run Log / Value Receipt(s)
- Public Interfaces / Touchpoints
- Acceptance Bar
- Implementation Slice
- Visible App Outcome
- Acceptance Notes
- Iteration Log
- Gate Status
- Change Log

## Operator Test Card

The card must be runnable by a tired human:

### Preflight - 2 minutes max

- exact command
- exact menu/tab/surface
- one known-good start signal

### Happy Path - 5 minutes max

- 3-7 exact actions
- visible signal after each action
- no internal-only vocabulary unless shown in the UI

### Failure And Recovery - 5 minutes max

- one explicit break action
- one visible degraded signal
- one recovery action
- one recovered signal

### Evidence

- screenshot or short screen recording when visual feel matters
- copied status text when state matters
- exact command output when humans cannot verify the invariant
- no raw secret, credential, or private memory content

## Testing Proportionality

During a run:

- run targeted tests for the changed surface
- run the smallest deterministic test proving the prohibited result cannot occur
- reserve full regression for milestone/source freeze and before owner acceptance
- do not rerun full suites after every tiny correction
- manual play proves player experience; automated tests retain catastrophic and deterministic boundaries
- use isolated storage for app/runtime checks; until M0A passes, do not touch live personal memory through development runs

Common lanes:

```bash
npm run check:syntax
npm run check:contracts
npm run check:layout
npm run check:assets
npm run check:acceptance
```

`npm run check` does not replace an explicitly required acceptance lane.

## Correction And Circuit Breaker

On the first failed checkpoint/finding family:

1. record the exact mismatch
2. diagnose root cause
3. perform one bounded correction
4. rerun targeted proof
5. return to Mic's trial or focused review

If the same checkpoint/finding family is still red:

1. stop all same-family work
2. preserve the last runnable state
3. remove unsupported provisional code
4. clean exact process/model/test residue
5. report attempted path, spend, unresolved result/invariant, and options
6. wait for Mic

A new defect in a genuinely different admitted checkpoint is not the same correction family. A renamed prompt is.

## Gear-3 Role Boundaries

Only after Gear 3 selection:

- Primea as Architect writes the executable plan and risk boundary; no source edits.
- Fresh risk reviewer challenges the plan before Builder begins.
- Builder implements the approved surface and writes real evidence; no self-acceptance.
- Fresh Critic reviews the fixed source/evidence target; no source edits.
- Conductor verifies dispatch provenance and disk landing only; it does not become a shadow Critic.
- Each role receives one complete brief and one terminal condition.
- Long sessions are replaced with a fresh verified handoff rather than repeatedly resumed.

## Starting A Deliverable

When no deliverable is active:

1. select the next admitted slice from `00-steam-demo-roadmap.md`
2. copy `templates/deliverable-template.md` to `docs/plan/<roadmap-id>.md`
3. set status to `specifying`
4. write Run 1's Owner Value Contract and Gear Admission
5. write demo, failure/recovery, test card, and evidence requirements
6. update tracker and `STATUS.md`
7. pass Spec Gate
8. begin implementation at the selected gear

## Closing And Handoff

Close only when:

1. Spec Gate, Build Gate, and Acceptance Gate passed
2. every required Mic checkpoint is `pass`
3. status is `accepted`
4. deliverable, tracker, and `STATUS.md` agree
5. final Value Receipt answers what the spend bought
6. no unapproved external action, commit, or push occurred

At each material session end:

- update the active deliverable
- update `00-progress-tracker.md`
- update repo-root `STATUS.md`
- update `README.md` only for project-level authority/onboarding change
- state `visible app/runtime change delivered` or `no visible app change` with reason
- preserve the latest Value Receipt or state why it is not yet due

Never put rolling status back into `AGENTS.md`.

## Example: Core Day Wake-Up Run

```text
Player-visible outcome: heroine transitions from sleep to wake/get-ready at a scheduled time.
Where Mic sees it: accelerated preview -> Wake block.
Tier/result: Tier B; must not deadlock or skip the next agenda item.
Gear: 1 Direct; zero independent dispatches.
Mic checkpoint: run preview, watch sleep -> wake -> day outfit, report feel/mismatch.
Stop: runnable transition plus targeted scheduler/state checks and Value Receipt.
```

The next run is not admitted until Mic gives GO or the one correction cycle resolves the checkpoint.
