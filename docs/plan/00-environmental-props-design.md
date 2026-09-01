# Environmental Props And Activity Spaces

> **Status:** TWO-TIER COMMUNITY MODEL APPROVED (`2026-08-30`); remaining Prop World decisions and every implementation slice stay separately gated
>
> **Product authority:** [`00-product-vision.md`](./00-product-vision.md)
>
> **Scope:** Canonical product/architecture direction for persistent placeable environmental props and the Activities they enable. This document does not admit implementation, asset production, schema migration, or public mod support.

## Product Promise

Environmental props turn the desktop from empty space into a remembered little world. The player and companion can set out furniture and activity spaces, arrange them, return them to inventory, and restore them later without losing the layout. A Prop Pack may introduce the Prop plus the animations and declarative Activity/Behavior recipes that belong to it. The Prop is therefore an Activity source, not merely a passive requirement checked by Activities authored elsewhere.

## Vocabulary

- **Prop Definition** - data-only identity, category, asset, dimensions, supported transforms, anchors, affordances, and compatibility.
- **Prop Instance** - one owned copy with stable instance ID and live/stowed lifecycle.
- **Environmental Prop** - a persistent placeable Activity-space object such as a bed, vanity, table, couch, TV, pool, desk, swing set, or merry-go-round.
- **Handheld/Consumable Prop** - a smaller item such as food, toothbrush, or toy. It may attach to a character socket or environmental anchor and follows a different interaction lifecycle.
- **Use Anchor** - a semantic point and facing on a Prop Instance where an Activity may occur.
- **Layout Group** - a named set of Prop Instances whose relative position, rotation, scale, and distance are preserved.
- **Activity Binding** - a data-only rule saying which prop/anchor capabilities make an Activity eligible and what happens when they are unavailable.
- **Activity Offer** - an Activity recipe owned and advertised by a Prop Definition; it becomes runnable through a compatible active instance/use anchor.
- **Prop Pack** - a purchasable/downloadable specialization of the future Content Pack boundary containing one or more Prop Definitions, assets, animation bindings, Activity Offers, Behavior graphs, dialogue/localization, and compatibility metadata.

The existing technical `poolRing` ID/visual is intended to represent a **Kiddie Pool**: a small portable backyard pool for children. It is the Pool used by Pool Day, not a separate flotation ring. The stale technical name is migration debt; this design uses `kiddie_pool` as the product identity without authorizing a source rename yet.

## Initial Inventory Categories

### Environmental

- **Bedroom:** bed, dresser, desk
- **Bathroom:** vanity/sink, toilet, shower/tub
- **Living / dining:** table, couch, TV
- **Leisure:** pool
- **Playground:** swing set, merry-go-round

### Handheld / activity items

- Toothbrush, toothpaste, food, drinks, books, toys, art tools, and similar items remain separate from Environmental Props even when they bind to one.

The inventory should expose Environmental Props as a distinct category rather than extending the single `quickProps` list indefinitely.

## Authority Model

| Concern | Owner |
|---|---|
| Prop definitions, anchors, Activity Offers, Behavior recipes, asset references | validated data-only Prop Pack/content catalog |
| Instance identity, stowed/active state, transform, group membership | Prop World runtime in the main process |
| Saved placement and layout groups | profile-contained player data |
| Window creation, bounds, rotation presentation, clamping, monitor recovery | main process |
| Player place/move/rotate/return commands | inventory/prop-window UI -> bounded IPC -> Prop World |
| Companion deploy/return requests | LifeScheduler/Activity runtime -> bounded Prop World intent |
| Prop-contributed Activity discovery | Prop Definition advertises Activity Offers; Activity registry indexes them by pack/prop identity |
| Runtime Activity eligibility and adapt/skip reason | Activity runtime resolves active compatible Prop Instances and use anchors |
| Frames, art layers, sockets, and final rendering | renderer/asset runtime |
| External Mind/agent | advisory intent only; never direct prop mutation |

Main remains the only movement/window authority. Prop windows do not take pet drag authority, and pet movement does not directly rewrite saved prop transforms.

## Prop Instance Lifecycle

```text
stowed
  -> placing
  -> active
  -> reserved_by_activity
  -> active
  -> returning
  -> stowed

Any invalid/off-screen transform -> recovered_active or stowed with visible reason
```

Rules:

- Placement and return are idempotent.
- Closing, quitting, failed loading, or a removed monitor cannot lose the last valid transform.
- `reserved_by_activity` prevents two Activities from silently occupying the same exclusive anchor.
- The player may move an unreserved prop at any time.
- Moving a reserved prop triggers the Activity's declared interruption policy: resume at the new anchor, adapt, or cleanly finish/skip.
- Schedule-driven deployment requires a player setting such as `Allow her to set out environmental props`; it is opt-in, bounded to owned allowlisted definitions, and reversible.

## Transform And Persistence Contract

Each active or last-known placement stores:

```json
{
  "instanceId": "vanity-main",
  "propId": "bathroom_vanity",
  "displayId": "stable-display-id",
  "x": 0,
  "y": 0,
  "rotationDeg": 0,
  "scale": 1,
  "groupId": "bathroom-layout",
  "groupLocal": {
    "x": 0,
    "y": 0,
    "rotationDeg": 0,
    "scale": 1
  },
  "lastValidAtMs": 0
}
```

- Runtime uses screen pixels for exact window placement and stores normalized work-area coordinates for monitor-size recovery.
- Rotation is persisted independently of position. A later implementation may begin with bounded 15-degree steps before continuous rotation.
- Returning a prop to inventory does not delete its transform or group relation.
- Re-deploying restores its last valid transform when the display still exists; otherwise it restores the group near a safe visible anchor and records the recovery reason.
- Stowing and restoring a Layout Group preserves member position, rotation, scale, and distance relative to the group root.
- Group edits are atomic: either every admitted transform validates and commits, or the previous layout remains unchanged.

## Placement And Rotation UX

- Inventory offers `Place`, `Return`, and `Restore layout` actions.
- Active props expose direct drag plus a clearly discoverable rotate handle/action.
- Rotation and drag snap only to declared increments/anchors; no hidden grid is required initially.
- Multi-select/group editing is deferred until single-prop persistence is proven. The first group flow may be `Save current arrangement as layout`.
- The pet may request deployment through the same Prop World command path; no special hidden placement mechanism.
- Player placement always wins over a schedule suggestion. The companion adapts rather than immediately moving a player-arranged prop back.

## Prop-Owned Activity Offers

Mic's corrected product model is the default:

```text
Prop Pack
  -> Prop Definition
      -> capabilities + use anchors
      -> Activity Offers
          -> Activity / Phase / Behavior graph
              -> animation bindings + prop/socket events
```

Installing/enabling a Prop Pack registers its Prop Definitions and Activity Offers. A compatible active Prop Instance makes those offers runnable. This supports a paid pack adding real play rather than shipping a decorative object whose Activities must already be hard-coded in the base game.

Example shape:

```yaml
prop: bathroom_vanity
capabilities: [hygiene, water_source]
anchors: [approach, use_sink, surface]
activityOffers:
  - brush_teeth
  - wash_face

activity: brush_teeth
phases: [preparing, engaged, finishing]
behaviors:
  - move_to_anchor
  - attach_handheld
  - play_loop_block
  - play_one_shot
  - wait_semantic_target
  - detach_handheld
  - release_anchor
```

The base runtime supplies a bounded vocabulary of declarative primitives such as moving to an anchor, reserving occupancy, playing ordered/looped animations, attaching or releasing a handheld prop, waiting for semantic time, emitting an effect/dialogue cue, and cleaning up. The Prop Pack composes those primitives; it does not receive direct Electron, filesystem, network, memory, or tool authority.

Activity discovery and eligibility remain separate:

1. Enabling a pack registers its Activity Offers in the catalog.
2. The scheduler considers an offer only when its pack/prop ownership and compatibility are valid.
3. An already active compatible instance and free use anchor make it immediately eligible.
4. If no instance is active and schedule deployment is allowed, the Activity may request deployment of its owning Prop or Layout Group.
5. If deployment is disallowed/impossible, that Prop-owned offer is unavailable; a base fallback may adapt/skip with a visible reason.
6. The scheduler never stalls waiting indefinitely for a prop.

Thus, a missing vanity does not mean an orphaned global `Brush Teeth At Vanity` Activity repeatedly fails. The vanity/Prop Pack contributes that Activity; without a usable vanity, the offer simply is not runnable. A separately authored universal fallback Activity may exist, but it is explicit and does not impersonate the pack content.

### Logic boundary and community extensibility

The architectural question is not whether the community can extend the game. It is whether an ordinary downloadable **Pack** may execute arbitrary software, or whether executable extensions are a visibly separate **Code Plugin** type.

Recommended two-tier model:

#### Community Content / Prop Packs

- Data-only and validated, whether first-party, paid DLC, or community-authored.
- May add props, art, animation/audio, outfits, Activity Offers, declarative Phase/Behavior graphs, dialogue, localization, schedules, and compatibility metadata.
- Compose the game's bounded primitive vocabulary; they cannot call Electron, Node, filesystem, network, credentials, memory, or tools directly.
- Installation and enablement are explicit per pack. Invalid or incompatible packs fail closed without mutating player placement or schedule state.
- Suitable for a future Workshop/community-mod path because ordinary creative content does not become arbitrary code execution.

#### Community Code Plugins

- Separate package type for genuinely new mechanics or engine integrations that cannot be expressed through declarative primitives.
- Controlled by an advanced master switch such as `Enable Community Code Plugins`, default **off**.
- Enabling the master switch does not auto-run every plugin: each plugin remains individually disabled until the player reviews its publisher, compatibility, requested permissions, and risk warning.
- Runs behind a separately designed permission/sandbox boundary with no ambient filesystem, network, credential, memory, game-state, or tool authority.
- Supports Safe Mode/recovery launch with all code plugins disabled after a crash or incompatibility.
- First-party signature can establish publisher identity and update integrity, but does not erase permission declarations or compatibility checks.

Optional product controls:

1. `Enable Community Content Packs` - controls discovery/use of third-party data packs; individual pack enablement is still required.
2. `Enable Community Code Plugins (Advanced)` - separately unlocks executable plugins; default off, with per-plugin consent.

One combined switch would blur two very different risks. A community outfit/prop pack should not require the same warning as arbitrary executable code, and enabling harmless data mods should not silently authorize code plugins.

If an Activity needs a genuinely new engine primitive, the creator can initially request that primitive for a game update, or distribute a separately permissioned Code Plugin after that architecture exists. The primitive vocabulary should expand from proven packs, so most community creativity remains in the safer data-only lane.

#### Owner-locked ruling (`2026-08-30`)

Mic locked the two-tier community model:

- Community Content/Prop Packs are rich validated data-only extensions.
- Community Code Plugins are a separate advanced executable extension type.
- `Enable Community Content Packs` and `Enable Community Code Plugins (Advanced)` are separate controls.
- Community content defaults off until the player opts in; installing the first community pack may prompt for that opt-in but does not silently enable it.
- Code plugins default off, require the advanced master switch plus per-plugin publisher/permission consent, and need isolation and Safe Mode before public support.

This owner ruling locks product direction only. It does not admit a mod loader, Workshop integration, pack-v2 schema, code-plugin sandbox, permission system, or implementation source.

## Starter Prop Contracts

### Bed

- Enables Sleep, Lie Down, Wake Up, Quiet Rest, and Sit On Bed.
- Defines approach, lie-down, and sit-edge anchors plus supported facing.
- Sleep Block may request deployment only when schedule deployment is enabled.
- Moving/returning the occupied bed finishes the current safe loop, exits posture cleanly, and adapts Sleep rather than snapping to Idle.

### Vanity / Sink

- Enables Brushing Teeth, Wash Face, and later related hygiene Activities.
- Defines approach and use-sink anchors, standing facing, and surface/handheld attachment points.
- Toothbrush/toothpaste are handheld Activity props, not permanent parts of the vanity.
- The M2-R2 hygiene SVG remains a disposable overlay placeholder; it is not the Environmental Prop implementation.

### Table

- Enables meal preparation, eating, tabletop leisure, and optional work.
- Defines surface and seat/use anchors with occupancy.
- Meals adapt to a fallback presentation if no legal table anchor exists; hunger/care pressure never blocks the day.

### Kiddie Pool

- Product identity: small portable backyard Kiddie Pool, currently carried by the stale technical ID `poolRing`.
- It is the Pool Day pool and owns/contributes enter, swim/play, exit, splash, and poolside-rest Activity Offers.
- It may later bundle or relate to towels, a lawn chair, toys, and food, but no separate full-size Pool is required for Pool Day.
- Placement must provide a legal water/play area and keep pet/window bounds valid.
- A future flotation ring, if desired, is a separate handheld/leisure prop with a distinct ID; it is not what current `poolRing` means.

### Desk, couch, TV, and playground

- Desk: work/create/read anchors.
- Couch + TV: paired Layout Group enables Watching with seating/facing constraints.
- Swing set and merry-go-round: playground capabilities with occupancy and motion anchors.
- These prove the same capability/anchor contract after bed, vanity, table, and pool; they do not justify a general physics engine.

## Layout Groups And Relationships

Layout Groups preserve arrangement without inventing room simulation:

- Bedroom group: bed + dresser + desk
- Bathroom group: vanity + toilet + shower/tub
- Living room group: couch + TV + table
- Pool Day group: Kiddie Pool + chair/towel + optional toys/food
- Playground group: swings + merry-go-round

A group stores local transforms relative to a root. Moving or rotating the group applies one validated transform to every member. Returning one member preserves its local transform; restoring it returns to the same relationship. Returning the whole group preserves the complete arrangement.

Cross-prop Activity rules may require relationships—for example, a couch facing a TV within a bounded distance—but relationship evaluation remains deterministic geometry over declared anchors, not emergent physics.

## Content And Safety Boundary

- Content/Prop Packs remain data-only and non-executable by the recommended default: props, transforms, anchors, Activity Offers, declarative Behavior graphs, animation/audio/art bindings, dialogue/localization, and compatibility metadata.
- A Prop Pack may add Activities without base-game feature wiring when those Activities use the validated primitive vocabulary.
- Genuinely new engine primitives arrive in an app update or separately permissioned Code Plugin; they are not smuggled into a normal purchased/downloaded/community Pack.
- Content Pack v1 is not silently expanded during M2. The production schema evolves only through a later compatibility-gated slice.
- Player placement/save data is not content-pack data and survives pack enable/disable only when its prop definitions remain available.
- Missing definitions fail closed to stowed/unavailable with visible reason; they never create invisible windows or orphan anchors.
- No external agent can place, rotate, return, delete, or group props without validated game intent and normal game authority.

## Recommended Delivery Sequence

1. **Prop World contract spike:** pure instance lifecycle, transforms, rotation, group-relative math, monitor recovery, and Activity capability facts.
2. **Generalize Kiddie Pool:** migrate/alias stale `poolRing` technical identity, then prove stable instance identity, position persistence, rotation, return/restore, and clean restart.
3. **Vanity / Sink vertical slice:** first Environmental inventory item; bind Brushing Teeth to a real use anchor and replace the M2-R2 overlay placeholder.
4. **Bed vertical slice:** bind Sleep/Wake to approach, lie-down, wake, and safe interruption.
5. **Table vertical slice:** bind a first meal and prove occupancy/fallback.
6. **Pool Day Prop Pack:** prove the Kiddie Pool contributes its swim/play Activity Offers and related content without a separate Pool object.
7. **Layout Groups:** save/restore bedroom, bathroom, living-room, and leisure arrangements once single-instance persistence is accepted.
8. **Desk / couch + TV / playground:** expand capability vocabulary without changing authority.

Each step receives its own Gear admission and owner card. Save migration, player-data deletion, and Content Pack compatibility may require Gear 2; ordinary visible prop mechanics remain Gear 1.

## Acceptance Principles

- A player can place, rotate, return, and restore a prop without losing its last valid arrangement.
- Relaunch restores active props and preserves stowed props' remembered placements.
- Group restore preserves relative position, rotation, scale, and distance.
- Companion deployment is optional, visible, reversible, and uses the same authority as player placement.
- Prop absence produces adapt/skip with a visible reason, never deadlock.
- Moving/returning an occupied prop exits or resumes the Activity safely.
- No invisible windows, stale anchors, duplicate instances, or orphan group members remain after failure, return, disable, or quit.
- Placement remains usable across monitor changes and scaling.
- The system supports a coherent bed, vanity, table, and pool before expanding to broad furniture breadth.
- Installing/enabling a Prop Pack registers its owned Activity Offers; disabling/uninstalling it removes them cleanly without orphan schedules, windows, saves, or anchors.

## Owner Decisions Still Needed Before Implementation

1. Should companion schedule-driven deployment default **off** (recommended) or on for first-party props?
2. Should initial rotation use 15-degree steps (recommended) or free rotation?
3. Should Layout Groups restore as a whole only on explicit player action (recommended), or may Activities request group deployment?
4. Which first real Environmental Prop follows the generalized Kiddie Pool: vanity/sink (recommended for current M2 continuity) or bed?
