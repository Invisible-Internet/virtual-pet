# Companion Journal — graphic almanac & physical tab navigation

**Official UI direction approved by Mic on 2026-12-29.** The matte bound endpoint spreads below are the visual authority. Desktop implementation active in source on main. Mic accepted the desktop UI and authorized commit and push. This UI run does not activate M2-R5, a release, a personal profile or a device.

## Owner value contract and admission

- Outcome and trial. Open Virtual Pet from the isolated launcher, choose Companion Journal from the tray, open the book, turn to Play, Companion and Journal, then return via a tassel. The same spread returns after closing the window. Settings returns without moving the bookmark.
- Boundary. Direct UI work plus Gear 2 focused review of the existing desktop journal service controls, one independent dispatch. Keep protected history in its desktop host. No grant changes, live data, device writes, migrations, second store, unconfirmed removal or transfer into the game. Only presentation, bounded routes, tests and owning records change.
- Acceptance. Exercise startup, all slots, focus, keyboard, scrolling, resize, props, accessories, profile, settings and chat offline. Capture endpoint and middle spreads. Use disposable journal entries for source, note, correction, stale refusal and individual forget. Escape cancels or returns, failed private checks close the view. Stop at evidence and owner visual checkpoint or one unresolved correction. Mic decides visual GO.

## Intent

A cozy, all-ages, gender-inclusive desktop companion. Make the journal feel like an actual book that can be turned to any section, with the approachable graphic language of Pocket Almanac: bold legible rounded sans, warm cel illustrations, primarily matte, flat cel fills with crisp selective 2-tone shading, tactile paper edges, subtle paper texture, and clear layered contact shadows. Avoid rounded bubbly 3D, plastic gloss, bevels, swollen controls, and shiny gradients; reserve physical depth for the hardback, paper stack, crease, and tab overlap. Preserve the richness and depth of the first illustrated graphic-style inspiration; the previous flat exact navigation mockups were geometry studies only, not the visual target. No handwriting, faux snapshots, tape, scrapbook treatment, or nested dashboard cards. Prim's life remains the focus: observe, play, talk and create; offline base game works independently of optional AI/embodiment plugins. No survival meters, guilt, forced chores or mandatory progression.

## Canonical contents and physical order

Four ordered chapters, each with a unique color and three initial pages. Settings stays a utility gear, not a fifth chapter or duplicate navigation system.

| Chapter (order) | Color family | Pages (global vertical slots) | Purpose |
| --- | --- | --- | --- |
| 1 Today | Coral | 1 Overview; 2 Routine; 3 Together | Present activity, day schedule, talk/watch/listen together |
| 2 Play | Amber | 4 Toybox; 5 Activities; 6 World | Props, shared activities, desktop placement |
| 3 Companion | Leaf green | 7 Profile; 8 Personality; 9 Wardrobe | Identity, editable presets, paper-doll outfits/accessories |
| 4 Journal | Sky blue | 10 Timeline; 11 Keepsakes; 12 Search | Browse, keep, correct and search memories |
| Settings (gear on cover) | Neutral teal | General / Connections / Data within separate endpaper utility view | Roam zone, sound, optional AI and device plugins, memory/export |

### Chapter tabs: physical book logic

- Upper edge tabs fit within the width of ONE leaf: from spine outward on the right, chapter 4, 3, 2, 1 (first chapter furthest right). Initial closed/unturned state: all tabs on right. In open state the current chapter and all earlier chapters have been turned to the left. Later chapters remain on right.
- Tab positions mirror about the spine. The first chapter is always the farthest from the spine on either side, the last is nearest. Maintain each chapter's ordered slot and readable label when it flips. Do not duplicate tabs or reorder tabs based on usage. Overlap adjacent tab backing shapes visibly (target 15-25% of tab width). Each exposed edge casts a small directional contact shadow onto the tab underneath; leave text/icon and click target readable. The ordering of stacked physical leaves reverses exactly when tabs move to the other side. On the LEFT, later chapters sit above earlier chapters; on the RIGHT, earlier chapters sit above later chapters. Reverse stacking and shadow orientation when flipped; no duplicate tabs. Width/spacing can adapt to the width of a leaf.
- Examples, read left-to-right with | representing the spine: before opening, | Journal Companion Play Today; Today open, Today | Journal Companion Play; Play open, Today Play | Journal Companion; Companion open, Today Play Companion | Journal; Journal open, Today Play Companion Journal |. Blank slots preserve the ordered physical positions.
- Clicking any tab jumps straight to its remembered page or its first page if never visited. Earlier chapters also remain clickable on the left. No page-turn animation required. Reversing direction moves the correct tabs back to the right.
- A chapter keeps its own base hue on both sides. Turned chapters are clearer/saturated; current chapter has the strongest contrast, raised outline and active indicator. Inactive future chapters have recognizable but softer color. All INACTIVE labels and icons share one deep plum ink (#332034), regardless of chapter hue or which leaf they occupy. Only ACTIVE chapter and page tabs use bright warm-white labels/icons (#FFF9ED) against a sufficiently dark saturated hue; adjust active surface luminance for readable contrast, not the common inactive ink. No duplicate active states. Never make every active chapter teal or use a shared color to obscure its identity.

### Page tabs: the entire book's page index

- All 12 page tabs always visible. One global vertical index, top to bottom; first page highest, final page lowest. Each chapter occupies a contiguous color group. The order remains consistent on BOTH edges. Preserve vertical slot positions when pages flip; non-current chapter groups have no visible text but retain accessible names and tooltips.
- Current page plus every prior page (across ALL chapters) is on the outer LEFT edge. All pages after current page stay on the outer RIGHT edge, subdued. Clicking a page jumps to its chapter and page; earlier tabs also work. For Play > Toybox, slots 1–4 on left, 5–12 on right. For Companion > Personality, slots 1–8 left, 9–12 right. For final Journal > Search, all 12 left. No duplicates or arbitrary independent page groups.
- Exactly the three pages in the current chapter have readable visible labels, wherever their physical slots sit: e.g. Toybox left, Activities and World right. Other chapter tabs are deliberately compact, unlabeled, recognizable by hue and physical grouping. Label tabs extend outward, never intrude on page content. Use hover/focus tooltips for unlabelled tabs and accessible button labels such as "Today — Routine".
- Future tabs use light/desaturated variants of their chapter hue. Turned tabs are stronger and more vivid. Selected page is strongest: darker saturated backing, bright warm-white text/icon, outline and check/notch or other persistent non-color marker. All inactive labeled page tabs use the same deep plum ink as inactive chapter tabs. Previous left-side tabs must not all look selected. Adjacent vertical tabs visibly overlap 20-25% of their height (including backing, never covering labels) and cast a narrow contact shadow; earlier pages stack over later pages on the right, later pages over earlier on the left. Preserve all global slots and accessible hit regions when the stacking reverses. Keep selection independent of hover/focus. Test even with color vision differences.
- Fit all slots down a leaf using shared adaptive row height/spacing and chapter-group gaps. Allow compact unlabelled stubs, but preserve usable 28–32 logical px hit zones minimum on desktop, and keyboard/focus access. Before a new page is added, verify all tabs can remain visible at minimum supported size. Grow book or simplify page grouping rather than overflow, hide, or add a redundant menu.

### Color-coordinated bookmark tassels

Each chapter has a unique chapter-color ribbon bookmark, ending in a tassel. Model it as a single continuous physical object. The ACTIVE ribbon is fully visible: it is directly attached to the inner bottom corner of the selected chapter tab itself, follows one continuous exposed path along the top paper edge, then bends into the center gutter, runs unbroken down the entire spine, and extends out below the lower cover where its matching tassel hangs. Keep the upper connection compact and logical: seat the tab into its leaf, route the exposed ribbon along the top binding toward the spine without crossing a page's reading area. The spine remains a natural curved paper crease, never rings or visible horizontal bindings across the ribbon. The active ribbon never forks, splits, blends into the binding, or changes color; it remains a single visibly separate ribbon with a matching tassel. No other ribbon traverses the open spread. The three INACTIVE chapter bookmarks show only their short colored tassel tips protruding below the bottom edge. Four tips stay near the spine in fixed chapter order, with active tip longer and fully connected; no tangled cords, excess ornament, or floating disconnected ribbon. When chapters switch, the previous ribbon disappears into the stack except its tip, and the new ribbon becomes visible top-to-bottom. No required animation.

Remember last visited page per chapter using stable chapter/page IDs; returning via a chapter tab or its tassel resumes that exact page. First visit defaults to first page. If page is retired, resolve to closest valid/default page. Tassels may be shortcuts with tooltip and accessible name, not a second menu. Persist last section, last page per chapter, and optional per-page scroll position locally. Closing/reopening retains navigation. Settings utility does not change bookmark position; closing it returns to the same spread.

### Layout and scrolling

- Dimensional teal hardback cover with clean curved corners, softly painted highlights and visibly layered paper edges; warm ivory leaves gracefully curve inward toward a traditional sewn/glued binding. Render the center as a quiet recessed natural paper gutter with NO binder rings, loops, metal, exposed cross-spine stitches, or horizontal bands. Use restrained linework, warm material shading and local shadows to produce depth without a scrapbook look. Use an outward tab gutter to reserve all label width both sides. No overlaps with main content. Top tabs physically move, but content/paper geometry does not shift. Page-turn animation optional, short and reduced-motion-friendly.
- On long internal pages, independently scroll the appropriate leaf, not the whole book shell. Tab and tassel positions, chapter titles and primary bottom action stay stable. Scrollbar placed inside the page's outer margin, never on the tabs or spine. Consistent track in muted sand, thumb in chapter hue, strong visible focus, rounded ends; use mouse wheel, dragging, keyboard, touchpad. Avoid nested scroll regions unless content genuinely needs them. No horizontal scroll.
- Desktop baseline 1584x992 concept; verify 1280x800, 1920x1080, and Windows 125/150% scaling. Scale spacing/tab heights, not label legibility. At very narrow size, use a compact book spread or accessible compact navigation alternative without altering the saved physical order. Reserve space for long names and labels.

## Design tokens

| Token | Value |
| --- | --- |
| Canvas | #272F3A |
| Cover | #287D79 |
| Cover shade | #1E605F |
| Paper | #FFF4DF |
| Paper depth | #E9D7B9 |
| Ink | #332D42 |
| Secondary ink | #6C626D |
| Divider/field border | #DCC9B0 |
| Today | #CC685B |
| Play | #E0A53F |
| Companion | #54855E |
| Journal | #467FA7 |
| Focus universal | #177F89 |
| Selection ink | #332D42 |
| Inactive tab label/icon | #332034 |
| Active tab label/icon | #FFF9ED |
| Error | #B94749 |
| Success | #3E815A |

Use subdued versions blended toward paper for future page stubs; deepen active hues (especially amber and green) to achieve contrast with warm-white text. Test contrast before shipping, including inactive dark ink on all four tab backgrounds. Keep active warm-white and inactive deep-plum as consistent roles. Chapter hue is contextual identity; generic focus, success and error remain semantically consistent everywhere.

## Common graphic control language

- One rounded humanist sans family (e.g. Trebuchet MS / system fallback), headings heavy 28–34 logical px, secondary headings 22–24, body 16, labels 14–16. Icons are clean vector silhouettes in a consistent stroke/weight; approved Prim and props keep their bright cel art. No serif/handwriting. Distinct chapter colors should not make all content rainbow.
- 8px spacing increments; restrained soft rounded corners, border widths consistently 2px, clear line hierarchy. Cream paper neutral background; minimal panels. Primary action uses strong chapter-colored fill with readable contrast and same shape/height everywhere; secondary outline or plain icon+label. No gratuitous stacked shadows inside the informational content. Physical book cover, page edges and overlapping tabs deliberately have stronger local occlusion shadows and dimensional highlights.
- **Input:** neutral warm border/background; hover slightly darker edge; keyboard or text focus universal teal ring outside the border plus a visible caret. Text selection tint teal with dark ink. Disabled subdued with explicit disabled semantics. Error red border + icon/help line, not just red color.
- **Selection:** items, tiles and presets use the same chapter-color wash, solid outline and small check indicator; inactive items remain outlined neutral. Persistent selection different from transient hover and keyboard focus. Radio/checkbox controls use the same dark-ink check and chapter hue for checked state. Keep/mark/bookmark uses filled chapter-color star plus explicit text; unmarked outline. No reliance on color alone.
- **Scrollbar:** same rounded sand track and chapter-color thumb in all pages; standard visible keyboard controls. When content fits, hide visual track without shifting layout.
- **Interaction:** meaningful labels plus icons; Tab, Enter, Space and arrow navigation where conventional; focus follows destination heading, Esc returns/closes. Drag-and-drop props supported with equivalent Place button. Any destructive forget/reset has explicit confirmation. Show plain-language status near action.

## Spread patterns and existing feature integration

- Today > Overview: friendly Prim graphic with present activity; Talk, Watch together, Listen to music and next routine note. Routine/Together are pages, not global tabs.
- Play > Toybox: graphic item grid and selected-item illustration/details; place/stow independent props. Activities and World manage shared activities and desktop layout. Keep existing movement and prop behavior; don't create parallel inventory storage.
- Companion > Personality: four existing starter profiles (Gentle Companion, Bookish Helper, Bright Sidekick, Playful Friend), editable preset defaults and custom values on the facing page. Explicit save/reset, preserve existing edits; never silently replace pet identity or owner's information. Profile manages identity/favorites; Wardrobe paper-doll layout, not Ooblets-style category grid.
- Journal > Timeline: clean graphical rows/date indicators and selected source-backed memory on facing page; no scrapbook styling. Keep, correct, forget individually, retain provenance, distinguish actual memory from manual note. Search and Keepsakes use same controls.
- Settings: separate neutral endpaper view for runtime configuration; existing local/offline behavior and optional plugins remain available. No duplicated configuration or identity stores.

## Implementation and acceptance gates

- Validate tab geometry with first, middle and final spread snapshots; verify every tab remains visible and exactly one active chapter/page. Test round trip Today > Play > Companion > Journal > Today, direct tab jumps as well as return via tassels, restoration of remembered distinct page for each chapter after reopening/restart, plus keyboard focus/selection states.
- Check labels only for current chapter, chapter hue unchanged across sides, global vertical slots preserved, visible overlapping tab backing shapes with reversed stacking and shadows on flipped tabs, no occlusion of labels or content, shared dark inactive ink and bright active ink, only active ribbon fully exposed from top to spine to tassel, all inactive tassel tips visible, no rings/bands, page scroll remains inside leaf with navigation fixed. Verify input focus, selection, error, marking and contrast uniformly.
- Reuse existing game routes and canonical profile/memory; offline base game and optional plugin absence work. Validate actual prop drag/stow, profile presets and custom, wardrobe, memory and shared dialogue separately; visual concept is not proof of working game integration.

## Visual references

The two matte endpoints below are the art target. The rich illustrated inspiration establishes the cel style. The flat exact navigation mockups are retained solely for physical slot logic; their ring binding and short-only tassels are superseded. Previous scrapbook-derived mockups are historical, superseded for styling and navigation. New concepts should demonstrate the exact physical ordering for early, middle and final chapter positions; generated visual imagery is guidance, while these tab ordering rules are authoritative.


### Revised graphic concept and exact ordered-navigation studies

The style concept is a mood reference only; it contains duplicate internal page navigation and imperfect vertical order. These are deliberately corrected in the precise rendered navigation studies. The study uses original code-native shapes and sample game artwork, including standalone graphic Prim vignettes; it is not connected to actual game state.

- [Graphic art direction](artifacts/companion-journal-physical-tabs-2026-12-29/graphic-style-inspiration.png)
- [Today / Overview: 1 of 12 pages turned](artifacts/companion-journal-physical-tabs-2026-12-29/exact-today.png)
- [Play / Toybox: 4 of 12 pages turned](artifacts/companion-journal-physical-tabs-2026-12-29/exact-play.png)
- [Companion / Personality: 8 of 12 pages turned; focus and independent scrollbar](artifacts/companion-journal-physical-tabs-2026-12-29/exact-companion.png)
- [Journal / Search: 12 of 12 pages turned; marking and final position](artifacts/companion-journal-physical-tabs-2026-12-29/exact-journal.png)
- [Local clickable navigation concept](artifacts/companion-journal-physical-tabs-2026-12-29/journal-navigation-concept.html)
- [Prototype navigation test output](artifacts/companion-journal-physical-tabs-2026-12-29/navigation-test-output.txt): PASS 14 checks (all 12 chapter/page positions and two remembered-page return checks). The verify script is scoped to this concept. Sample page contents and game action buttons are illustrative, not gameplay implementation.

The geometry studies and previous paintovers are local design archive links. The three approved reference images and game captures are part of the desktop change.

## Bound Pocket Almanac art refinement (03:05 feedback)

- Preserve the first reference's rounded bold typography, warm textured cream paper, deep teal cover, polished cel illustrations, generous icon weight, dimension and localized edge shadows. Do not revert to a flat dashboard proof or use ring-bound pages.
- [Play / Toybox bound concept](artifacts/companion-journal-bound-almanac-2026-12-29/bound-play-refined.png)
- [Companion / Personality bound concept](artifacts/companion-journal-bound-almanac-2026-12-29/bound-companion.png)

These are deliberately illustrative paintovers, not pixel-perfect physical navigation tests. The refined Play artwork shows the desired continuous ribbon and clean bound gutter. The Companion artwork contains an extra gold page stub; the authoritative count remains 12 exact slots, 3 per chapter. Apply the explicit order, overlapping backing shapes and reversed stacking rules above. Use the original exact navigation study for state logic only, not final art. These historical studies did not activate the UI.

## Matte graphic refinement and endpoint spreads (03:38 feedback)

These two endpoints supersede previous visual studies for material styling, tab stacking, and ribbon design:
- [Unturned front title spread](artifacts/companion-journal-bound-almanac-2026-12-29/bound-start-refined.png): all 4 chapters and all 12 page tabs on the right, chapter order outward from spine Journal, Companion, Play, Today. Vertical tabs ordered coral, amber, leaf, blue (three each), physically overlap with earlier tabs above later tabs. No chapter selected on the front title spread; show four short inactive tassels only. Front cover lies open; this is the unturned navigation state (not a literal closed book cover). The optional title-spread Open journal action opens remembered page or Today/Overview on first use; do not require this extra step on every reopen.
- [Fully turned Journal/Search spread](artifacts/companion-journal-bound-almanac-2026-12-29/bound-end-refined.png): all 4 chapter tabs and all 12 page tabs on the left, order preserved, later tabs overlap earlier tabs. Blue ribbon is attached directly to Journal tab at top, runs continuously down gutter, and ends in a blue tassel. Coral, amber, green inactive ends peek out. Only Search and Journal use bright white text; other visible labels use shared dark plum. No tabs on right.

The graphic appearance should remain between the original rich cel illustration and the precise flat navigation proof: matte paper, strong outlined graphic illustration, subtle two-tone shading, legible rounded typography, restrained layering. No plastic bevel or puffy buttons. Tab overlap has visible localized contact shadows from actual z-order, not generic drop shadows applied uniformly to all tabs. The end states illustrate navigation and art only; the earlier prototype state tests do not verify these new visuals or the title spread yet. See the implementation receipt for runtime evidence.
## Desktop build and owner trial

Visible app/runtime change delivered on 2026-12-29. The official design applies to the game and its desktop companion. The existing Steam milestone remains M2, with no R5 activation. Production packaging and hardware were outside this run.

**Mic's trial**

1. In the isolated game (`npm start`), open Companion Journal from the tray. Open the book, choose Play and drag the pool ring onto the desktop. Return it from the prop window.
2. Open Companion → Personality, scroll the right leaf and switch to Journal → Search. The blue ribbon should run from Journal down the spine. The green bookmark should bring Personality back.
3. Open the gear and use Escape. Close and reopen the book. Expect the same page and no extra title step. A fresh isolated launcher session deliberately starts a new profile.

**Real Electron captures** — [Title](artifacts/companion-journal-game-2026-12-29/title.png) · [Personality](artifacts/companion-journal-game-2026-12-29/Personality.png) · [Search](artifacts/companion-journal-game-2026-12-29/results.png). The reading illustration uses only the art region of the approved front image. Pages, navigation, lettering, bookmark, forms and feedback are rendered live. Nunito and the OFL are bundled locally. The minimum window uses text-only chapter tabs.

### Surface inventory

Local captures under `out/almanac/{before,after}` stay outside Git. Before means source inspection unless a baseline capture is named. The staged desktop export was also run without any spike files.

| Entry and owning source | Previous presentation → current presentation | Visual and functional evidence |
| --- | --- | --- |
| Startup, desktop and native tray · main.js, index.html, renderer.js | Small dark shell → Prim icon and Companion Journal. Existing transparent sprite, animation, native menu, file and confirmation dialogs retained. No app splash existed. | Actual tray callback and renderer captured. Native OS popup and file picker clicks unverified. |
| Inventory · inventory.html, inventory-shell-renderer.js, almanac/book.js, pages.js | Inventory capture → bound title and 12 slots | All pages, hit regions, keyboard, independent scrolling, tassel, four bookmarks, reopen and resize checked. Repeat across full process restart with persistent player data unverified. |
| Today / Play · inventory-preload.js, main.js, prop-window.html | Old cards → current activity, schedule, shared activity choices, Toybox and World | Captures, Reading handoff, ring placement, captured drag, return and stow passed. Watch and music use existing states and leave media playback to the player. External media playback untested. |
| Companion · inventory.html and existing Setup handlers | Setup capture → identity, favorites, editable starters and accessory preview | Four starters, custom edits, stale refusal, offline replies and cold profile restart passed. Headphones equipped and stowed. Only the existing ring and headphones are stocked. |
| Journal · pages.js, review-host.cjs, review-preload.cjs and review.js | Session history and separate recap panel → searchable session and protected reader | Session search passed. Linked review is hosted separately. Synthetic private notes, source retention, corrections, export preview, cancel, forget and pause passed. No new store or file export. |
| Settings · shell settings and observability handlers | Status/settings captures → General, Connections and Data | Screens, disabled bridge, plugin controls, setting save and reopen passed. Live service enablement and provider actions untested. |
| Chat, state, errors and zone · index.html, renderer.js, zone-selector.html, overlays.css | Dark chat capture and HUD → paper bubbles, readable warning, teal badges and zone controls | Offline chat, fallback and zone cancellation observed. Native dialogs retain system appearance. |
| Optional local Prim host · spikes/physical-voice window, view, preload, USB tray, diagnostics, comparison, embodiment and rig | Dark windows → shared paper and teal controls, original character intact | Talk test and mirror rehearsal passed. Captured diagnostics, comparison, voice, mirror and rig with no live microphone or USB. Private review opens from Talk → Memory or linked Journal. Real pairing and desktop lock untested. |
| Hermes Desktop · desktop-plugins/primea/plugin.js | Purple panel → scoped paper, teal and plum styles | Source only. No installation, activation or live account test. Developer image sheets, firmware display and test generators are separate from game UI. |

### Proof and receipt

- Desktop source and its clean index export passed `npm run check` and `npm run check:acceptance` (34/34). `node scripts/check-almanac.cjs` passed through the real tray callback with extensions off. Captures include 760×540, 1024×640, 1280×800 and 1920×1080 at 150%. The 125% Chromium scale run used `--force-device-scale-factor=1.25` and measured 1280×803. No Windows display settings changed.
- Optional local tests passed with disposable data. Run `node scripts/check-game-profile.js`, `node scripts/check-almanac-review.cjs`, `node spikes/physical-voice/mind/check-journal-review.cjs`, `node spikes/physical-voice/run.js --shared --check-shared` and `node spikes/physical-voice/embodiment/preview.cjs --verify` only with that local study available. The pre-existing untracked physical-voice tree, its integration edits and study-only tests stay local. The desktop commit stands alone.
- Gear 2. One independent Astra reviewer, one bounded correction and successful re-review for stamp validation on detail selection and immediate reader closure on disconnect. Roughly 30 minutes elapsed. Usage and cost unavailable. Mic gave visual GO and authorized commit and push. **Desktop UI accepted.** Live integration verification remains separate.
