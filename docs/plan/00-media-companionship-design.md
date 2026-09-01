# Media Companionship Design — Watching, Listening, and Boredom

> **Status:** APPROVED AND LOCKED by Mic on 2026-08-27
>
> **Product authority:** [`00-product-vision.md`](./00-product-vision.md)
>
> **Roadmap authority:** [`00-steam-demo-roadmap.md`](./00-steam-demo-roadmap.md)
>
> **Implementation authority:** This document is approved product/design authority. It does not authorize all proposed implementation slices at once; each slice still requires its own Owner Value Contract and passed Spec Gate.

## Purpose

Media awareness belongs to the World and Life layers. The companion should recognize when the player is watching video or listening to music, join through sustained body language, and recover naturally when playback stops or an activity becomes stale.

The current runtime proves local sensing and Watching, but historical terms such as state, mode, behavior, lane, clip, prop, and overlay carry overlapping meanings. Watching has a persistent session and internal behaviors; music still uses short one-shot FSM states. This document locks one product hierarchy and cohesive Watching, Listening, Bored, boombox, headphones, classification, and observability direction before more implementation or art is purchased.

## Evidence Behind the Design

M0B2 owner testing established:

- isolated YouTube playback can enter Watching;
- the original pause path remained visually anchored until focus loss;
- VLC did not expose a recognized playing session in the observed run;
- Plex movie playback classified as music and showed the speaker treatment;
- Spotify surfaced song/artist context and speaker output, but MusicDance lasted only a moment and Roam resumed;
- runtime evidence showed MusicDance expiring after 5200ms and MusicChill being ambient;
- M0B2 subsequently corrected stop/resume continuity and Mic accepted it;
- final M0B2 evidence recorded three watch-session starts, two stable-stop exits with `local_media_stopped`, matching Idle recovery, and fresh sessions after resume.

The remaining classification, Listening, Bored-pressure-relief, item, animation, and observability work is not part of accepted M0B2. It follows this approved design through separately gated slices.

## Locked Product Hierarchy

> **Routine -> Activity -> Phase -> Behavior -> Animation**

### Routine — why this is happening now

The Life scheduler owns Routines.

Examples:

- Breakfast
- Work Block
- Evening Leisure
- Wind Down
- Sleep Block
- Free Time

A Routine may sequence or choose several Activities. For Core Day, Morning Routine initially runs `Waking Up -> Brushing Teeth -> Getting Dressed`; Breakfast is a separate Routine containing `Prepare Breakfast -> Eat Breakfast -> Clean Up`, with optional Relaxing. Evening Leisure may choose Watching, Listening, Playing, or Relaxing.

### Activity — what she is doing now

Examples:

- Watching
- Listening
- Chatting
- Eating
- Sleeping
- Working
- Playing
- Relaxing
- Getting Ready

An Activity owns:

- entry trigger;
- target and spatial/placement rules;
- allowed Phases;
- allowed Behavior catalogs;
- interruption priority;
- exit and recovery;
- Routine resume, adaptation, or skip rules.

This is where Watching requires the bottom edge of a target window while Listening may position around a boombox.

### Phase — where she is inside the Activity

Examples:

- Notice
- Engaged
- Bored
- Recovering
- Cooldown

**Bored is a shared pressure-relief Phase, not the same kind of thing as Watching or Listening.** Watching and Listening each provide their own Bored Behavior catalog.

### Behavior — the current authored action

Examples:

- stand and peer;
- sit and watch;
- lie on stomach;
- dance;
- tap foot;
- pace while Bored;
- yawn while Bored.

A Behavior owns posture, bounded placement/motion, dwell/loop rules, transition requirements, and Animation binding.

### Animation — the concrete body asset

Examples:

- `Sit`
- `Stand`
- `GetUp`
- future `LieStomachWatch`
- future `HeadBob`

Animation is the renderer asset used to express a Behavior. It is not the Activity or Behavior itself.

### Internal supporting terms

- **FSM State** remains internal main-process transition and priority authority. Current IDs such as `WatchMode`, `Bored`, `MusicChill`, and `MusicDance` remain legacy implementation identifiers until a separately gated migration.
- **Session** records the lifetime of one Activity instance from entry through exit/cooldown.
- **Lane** is a legacy/private implementation identifier for a Behavior selector. It is not preferred player-facing language.
- **Target, context, prop, wearable, output route, and exit reason** support the hierarchy without becoming extra hierarchy levels.
- Reserve **Conversation Listening** for microphone/dictation. Use **Media Activity: Listening** for music.

## Canonical Vocabulary and Status Labels

| Term | Meaning | Recommended Status label |
|---|---|---|
| Media signal | Raw GSMTC/future-sensor observation | `Media Signal` |
| Classification | Deterministic `video`, `music`, or `unknown` ruling with reason/confidence | `Media Classification` |
| Routine | Scheduler-owned plan context | `Current Routine` |
| Activity | Current player-meaningful action | `Current Activity` |
| Session | Lifetime/age/target of one Activity instance | `Activity Session` |
| FSM State | Internal legal-transition authority | `Current State` |
| Phase | Notice, Engaged, Bored, Recovering, or Cooldown | `Activity Phase` |
| Behavior | Current bounded authored action | `Current Behavior` |
| Lane | Private/legacy Behavior selector ID | developer detail only |
| Posture | Sustained body configuration | `Posture` |
| Animation | Concrete renderer clip | `Animation` |
| Target | Window, prop, or spatial anchor | `Activity Target` |
| Prop | Persistent or temporary world object | `Active Prop` |
| Wearable | Body-attached equipment/clothing | `Wearable` |
| Exit reason | Authority that ended/interrupted the session | `Activity Exit` |

## Current Runtime Shape

### What already works

- Windows GSMTC provides local playback and output-route context.
- Foreground-window telemetry anchors video Watching near the target window.
- Watching has a persistent session, boredom timer, deterministic Behaviors, loop-aligned dwell, and log/Status visibility.
- Stable stop/resume continuity is accepted: playback stop outranks focus and lost transient Playing-edge evidence.
- The game remains state and movement authority; providers are advisory or disabled.

### Structural gaps

- Unknown non-browser media currently defaults to music, creating Plex-like false Listening behavior.
- GSMTC does not guarantee that every VLC/Plex configuration exposes a usable session. Detection capability and classification correctness are separate problems.
- Music is one-shot rather than a persistent Listening Activity:
  - MusicDance is hard-capped to 5200ms and falls to Idle;
  - MusicChill is ambient and Roam can replace it almost immediately.
- `speaker` and `headphones` are renderer overlays, not the approved prop/wearable lifecycle.
- Status does not yet expose the complete signal -> classification -> Routine -> Activity -> Phase -> Behavior -> Animation chain.

## Watching Activity Contract

### Entry / Notice Phase

1. Media signal is healthy and playing.
2. Classification is `video` with explicit reason/confidence.
3. A usable foreground target exists.
4. Existing movement/clamp authority moves the companion to a bottom-edge target.
5. Watching starts with a short standing/peering Notice Behavior so interest is legible before settling.

### Engaged Phase

Approved Behavior pool direction:

- sitting and watching — dominant, long dwell;
- lying on back and watching — dominant, long dwell;
- lying on stomach and watching — dominant, long dwell;
- standing and peering — entry and occasional curiosity Behavior;
- standing idle — occasional transition/rest Behavior;
- short reposition/walk — rare garnish only.

Rules:

- Sitting and lying Behaviors carry most elapsed session time, not merely most selector outcomes.
- Resting Animations repeat for long, loop-aligned dwell before a Behavior change.
- Posture transitions use explicit bridge Animations where needed; no snapping.
- Playback continuation, not repeated announcements, owns session persistence.

### Bored Phase / Pressure Relief

Watching-specific Bored Behaviors may include:

- pacing;
- shifting weight;
- yawning;
- distracted glance;
- brief rewatch;
- doze/rest where appropriate.

Pressure-relief rules:

- Bored prevents Watching from owning the companion forever.
- After a bounded Bored period, the companion may exit to Roam/rest even if playback continues.
- A cooldown prevents immediate re-entry on unchanged playback.
- Material playback change, user interaction, or cooldown expiry may make Watching eligible again.

### Exit and Recovery

- Stable playback stop/pause ends Watching regardless of continued focus.
- Short sensor jitter remains debounced.
- Focus loss ends window-anchored Watching after a short grace while playback continues.
- Resuming the same media may create a fresh session after stop cleanup.
- Exit clears target, Phase, Behavior, posture-transition memory, and continuity signature with an explicit reason.

## Listening Activity Contract

Listening is a persistent Activity parallel to Watching, not a five-second state burst.

### Entry

1. Media signal is healthy and playing.
2. Classification is `music` with explicit reason/confidence.
3. Listening does not require the music application to stay focused.
4. Optional entry dialogue may name track/artist once; unchanged playback must not chatter repeatedly.
5. Output route selects the approved temporary equipment path.

### Engaged Phase

Approved Behavior pool direction:

- dancing — energetic accent, not the entire Activity;
- foot tapping;
- head bobbing;
- swaying;
- relaxed seated listening;
- standing idle/listening;
- optional bounded reposition around the boombox.

Rules:

- Listening persists while music plays, independent of a single FSM-state duration.
- Behavior dwell is loop-aligned and weighted by energy/posture; calm Behaviors carry substantial time.
- Roam does not silently replace Listening. Desired movement is an explicit Listening Behavior.
- Track changes may trigger one fresh Notice reaction without unnecessary session teardown.
- Pause/stop exits after stable-stop debounce; resume predictably creates/restarts Listening.

### Bored Phase

Listening shares the Bored pressure-relief lifecycle but uses a Listening-specific Bored Behavior catalog rather than inheriting video-specific Behaviors.

## Detection and Classification Matrix

| Source | Expected classification/Activity | Current result | Required future proof |
|---|---|---|---|
| YouTube video in recognized browser | video -> Watching | works | preserve entry/pause/resume/focus-loss |
| YouTube Music/music site | music -> Listening | heuristic exists | persistent Listening; no video false positive |
| Spotify | music -> Listening | brief MusicDance/MusicChill | persistent session + Behavior trail |
| Plex movie | video -> Watching | classified music in owner test | source/app/site hint + deterministic fixture |
| VLC video | video -> Watching | not detected in owner test | first prove GSMTC session, then classify |
| VLC audio | music -> Listening | unproven | GSMTC capability + metadata fixture |
| Unknown browser media | video/music/unknown by evidence | browser currently defaults video | explicit reason/confidence |
| Unknown non-browser media | unknown unless strong evidence | currently defaults music | explicit suppression rather than false music |

Locked principles:

- **Detection** asks whether the OS exposed a playing session.
- **Classification** asks whether the signal is video, music, or unknown.
- Failure of one cannot masquerade as failure of the other.
- Every classification emits reason/confidence visible in Status.
- Weak evidence remains `unknown` and suppresses the media Activity rather than silently guessing music or video.

## Speaker, Boombox, and Headphones

### Output route drives reversible Activity equipment

Windows `speaker` or `headphones` output is context that selects one explicit Listening equipment lifecycle. Output route is not itself a prop or wearable.

### Boombox — locked lifecycle

- Replace the floating speaker icon with a real boombox Activity prop.
- If the player already placed a boombox, Listening uses that existing prop.
- Otherwise speaker-output Listening auto-spawns a temporary Activity boombox.
- The temporary boombox is removed when Listening ends.
- The boombox has a bounded influence area used by Listening positioning and Behavior selection.
- The companion may approach, sit near, dance near, or reposition around it.
- Placement, collision, persistence, inventory, and content-pack ownership require a separately gated World/Toybox slice.

### Headphones — locked lifecycle

- Headphones are a wardrobe wearable/accessory, not a floating overlay.
- Headphone-output Listening temporarily equips the companion's headphones through wardrobe/equipment authority.
- When Listening ends, the previous wearable state is restored exactly.
- If headphones were already equipped, Listening preserves them without a duplicate transition.
- Equipping uses a body-compatible attachment.

## Observability Contract

Developer Status should expose:

1. `Media Signal`: healthy/degraded + playing/paused/idle.
2. `Media Source`: app/provider + bounded title metadata.
3. `Media Classification`: video/music/unknown + reason/confidence.
4. `Current Routine`.
5. `Current Activity`: Watching/Listening/etc.
6. `Activity Session`: age + target.
7. `Activity Phase`: Notice/Engaged/Bored/Recovering/Cooldown.
8. `Current Behavior`.
9. `Posture` and `Animation`.
10. `Activity Exit`.
11. `Output Route`, `Active Prop`, and `Wearable` as separate rows.

Status must not report an inactive Behavior while an Activity session/anchor remains active without explaining the transition. Session and Behavior visibility are separate.

## Roadmap Placement

### M0B2 — accepted

- Isolated local sensing restored.
- Watching stable stop/resume accepted.
- Persistent Listening, classification breadth, new art, and prop/wearable implementation remain outside M0B2.

### Milestone 1 — Product Kernel

- Normalize media World events with signal, classification, reason/confidence, Activity intent, and lifecycle fields.
- Define the small Activity policy seam; do not build a general behavior framework.
- Preserve scheduler Routine authority and FSM State authority separately.

### Milestone 2 — Core Day

- Implement persistent Watching and Listening as supporting Life Activities.
- Add Routine/Activity/Phase/Behavior/Animation Status visibility.
- Use placeholder Animations only where they honestly prove cadence; bespoke art receives a separate asset receipt.

### Later World / Body / Toybox slices

- Add real Watching/Listening Behavior animation packs.
- Add boombox as existing-or-temporary Activity prop with bounded influence.
- Add temporary headphones equipment with exact wearable restoration.
- Keep content data-shaped so later packs may contribute Behaviors and items.

### Milestone 6 — Integrated demo

- Prove media Activities coexist with scheduler, touch, props, conversation, and recovery without thrash or indefinite capture.

## Proposed Delivery Slices

1. **M0B2 — accepted:** isolated signal + Watching stop/resume.
2. **Classification reliability:** Plex fixtures, VLC capability probe, and unknown suppression.
3. **Activity contract:** persistent Watching/Listening sessions and hierarchy adapters.
4. **Watching feel:** Notice -> long resting Behaviors -> Bored pressure relief -> cooldown.
5. **Listening feel:** persistent calm/energetic Behavior mix; no one-shot collapse.
6. **World/Body items:** boombox prop and headphones wearable lifecycles.

Each slice requires a separate Owner Value Contract. This approved design is not authorization to execute all six at once.

## Locked Owner Decisions

| Decision | Locked direction |
|---|---|
| Canonical hierarchy | Routine -> Activity -> Phase -> Behavior -> Animation; FSM State stays internal |
| Media Activity labels | Watching and Listening |
| Micro-action term | Behavior; lane remains private/legacy implementation vocabulary |
| Bored architecture | Shared pressure-relief Phase with activity-specific Behavior catalogs |
| Unknown classification | Remain unknown and suppress Activity rather than defaulting to music/video |
| Watching entry | Short standing/peering Notice Phase before settling |
| Watching dwell | Sitting/lying carry most elapsed time |
| Listening focus | Playback persists Activity; application focus not required |
| Stable stop/resume | Stable stop owns exit; same media may create a fresh/recovered session |
| Speaker-output equipment | Use an existing placed boombox; otherwise auto-spawn a temporary one and remove it after Listening |
| Headphone-output equipment | Temporarily auto-equip headphones and restore the previous wearable state after Listening |

## Deferred Tuning

Exact weights, dwell seconds, boredom duration, cooldown, influence radius, and asset lists remain milestone-local decisions. Lock them only after:

- required bespoke Animations are inventoried;
- the active slice has an exact visual test card;
- placeholder behavior is compared against intended authored art;
- the corresponding Owner Value Contract is approved.

The current five-minute Watching boredom setting remains implementation history, not final product-feel authority.
