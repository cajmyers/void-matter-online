# Void Matter Online: staged implementation plan

Status: **draft v0.19.** Stage 0 is built locally; **1a**, **1b**, **1c**, and **1d are owner signed off** (see the progress table). **`#/`** is the signed-off **economy table** (§5.3 default `midGame4SeatView`; §5.4 scenario toolbar). **Next in Stage 1:** **1e** motion lab, then **1f** Stage 1 sign-off. **Still officially deferred** (were never 1c exit blockers): Interact **Build ship** / **Redeem** / **anomaly Interact** (stubs → **4c** / **4d**), **Maintenance pipeline** on `#/` (**4e**; 1d previews the step list only), **Evade contests** / **Beam** (**5c** / **5d**), **full combat resolution** on **`#/combat`** (**Stage 5**; thin mock stays for Stage 1). **Stage 2 onward is not started.** This plan sequences the work in `technical-proposal.md` section 11 (phases P0 to P6) and **pulls the look and feel forward to Stage 1**, before any rules code. It is a plan, not a ruling: `design-decisions.md` stays authoritative for rules, and `technical-proposal.md` and `tooling-decisions.md` stay authoritative for architecture and stack until you accept the departures listed in section 3.

Sizes are relative (S, M, L), as in the technical proposal. No dates.

## Progress

| Stage | State |
|---|---|
| 0 Scaffold and preview deploy | **Built locally** (scaffold, `firebase.json` → `apps/web/dist`, old `public/` removed; `pnpm test`, `lint`, `typecheck` pass). **Not done:** first `pnpm deploy:preview` (needs Firebase login in the README). Until then, `void-matter-online.web.app` still serves the pre-scaffold placeholder, not this app. |
| 1a Style direction | **Holo tactical chosen; the other two themes are deleted.** Owner action icons and resource tokens are in. `#/dev/style`: tokens, vision simulator, game palette, motion samples, and a **2-seat specimen board** from real fixtures (owner planet/Nexus/anomaly art, pinned rival ships, damage-choice prompt mock). Hex **selected** (Vulkan's Forge) and **hover** rim on interactive tiles. Still refined one area at a time with the owner. |
| 1b Component gallery | **Built** at `#/dev/gallery` (slices 1–3): resources and markers; action tokens (general and officer, ready and exhausted); **tiles** (face-down, both Nexus kinds, all 20 planets, locked areas, all 22 Anomalies with owner art, rotation, full/half/no connections) at **board scale and inspector detail scale** for every tile kind; ships (four seat colours, hovered, selected, pinned); **cards** (`CardScalesFigure`, 118px hand / 220px inspect): **`AssetCard` S1–S4 complete**; **`CrewCard` complete** (`#/dev/crew-cards`); **`MissionCard` complete** (`#/dev/mission-cards`, slice + catalogue); **`EnemyCard` complete** — 9 types, 3 factions, hero + faction face textures, level reward icons on art rail (`#/dev/enemy-cards`); **`ShipCard` complete** — Nomad-class Corvette from `player-ships.json`, build cost rail, slot capacity icon, meta bar like enemies (`#/dev/ship-cards`). Gallery Cards section links to full enemy and ship catalogues; sector one-offs plus crew/mission samples; slice **deck backs** (owner art). **No reference cards** (print-only). Sector type lists: `#/dev/s1-cards` … `s4-cards`. **Zones (built):** `MarketZonePanel`, sector/crew/mission markets, deck + discard piles, `ZoneTabDock` tab bar (merged with panel) (`#/dev/gallery` §Zones). **Dice (built):** `CombatDie` — faces 1–6, resting/thrown, success/fail, `rerolled` yellow outline (`#/dev/gallery` §Dice). **Chrome (built):** phase banner, VM tracker, turn indicator, pass/undo (`UX-1`), playback speed/skip, combat log rows (`#/dev/gallery` §Chrome). **Prompts (built):** 14 prompt-host mocks (`#/dev/gallery` §Prompts). |
| 1c The table (`#/`) | **Signed off (§5.3 exit, Dec 2026).** Single fixture `midGame4SeatView` (4-seat `MAP-4` board, revealed mix, mid-game round 4 Action). **Economy table only** — no combat log on `#/` (see **Combat screen**, below). **Board:** SVG map, pan/zoom camera (`BoardViewport`), GPU scale while wheeling then sharp SVG raster after settle; auto **ship lanes** on crowded hexes; Nexus **sector rim colours** (`MAP-4`), central white, N4 fixed grey; explicit **ship select** from map, fleet tabs, or bot overlay. **HUD:** logo, compact phase banner, **VM tracker** (active/first player, **public pool** counts; bot seats open fleet overlay). **Docks:** bottom **fleet rail** (ship tabs, installed stacks, **cargo on ship card** holds via `cargoResourceIds`, general + officer action tokens with legality, Pass/Undo when viewer's turn); **markets** tab dock with Nexus-context tabs (`MAP-3`/`MAP-4`); **player mat** (held missions + uninstalled components, **collapsed by default**). **Prompt dock (`TablePromptDock`):** token-first sub-prompts (`ACT-1`); fleet-wide **`chooseGeneralActionShip`** when several qualify (picker choice does not pin the fleet tab). **Action chains (owner signed off on `#/` fixture):** **Move** — ship token → **`moveDestination`** (reachable highlight, pinned blocked) → confirm, exhaust Move, pin on opposing hex; face-down → **`orientTile`**, **`UX-2`** chain break on reveal. **Trade** — **`tradeCargo`** (`TRD-1`, `TRD-2`), pool/cargo/planet cubes, Undo (`UX-1`). **Interact** — **`chooseInteractKind`** → **Upgrade** (tall scroll, afford/slot, `payCost`, install, `DCK-1` refill), **Commission** (tall scroll, `MSN-2`), **Recruit** (tall scroll, afford, replace when full, `payCost`), **Nexus Hop** (`NEX-1`); Undo on commits. **Tactical** — **`chooseTacticalKind`** → **Attack** (handoff, Tactical exhausted, **`#/combat`** thin mock), **Evade** (move-only slice signed off: move/pin/**`orientTile`**), **Repair** (−1 damage when legal); Undo on Evade/Repair. **Officer tokens (`ACT-1`):** same signed-off chains from ship-tab officer icons; **exhaust on commit** (`officerCrewCatalogueId`, `applyTableActionTokens.ts`). **Owner-deferred (not 1c exit):** Interact **Build ship**, **Redeem**, **anomaly Interact** — stubs (**4c** / **4d**); **Maintenance chrome** (**4e**); **Evade contests** / **Beam** (**5c** / **5d**); full combat on **`#/combat`** (**1d+**). **Inspectors:** right-click hex; market card and discard inspectors. **Bots (`INF-1`):** full public ship detail overlay from HUD chips (not a rival strip). **Fixture tests:** map badge count per seat, fleet action legality, trade apply/undo helpers (`apps/web/src/view/`). **Cargo/pool (owner):** **spendable pool** on the HUD; **ship cargo** in fleet/bot ship panels — no separate pool+cargo strip on the mat for 1c. **Turn chrome (owner signed off):** **Undo** — per-action chain (`tableTurnUndo`, `FleetTurnControls`; `UX-1`); turn-end reset; reveal/dice **break** (`UX-2`) with a fresh chain after. **Pass / turn advance** — `applyTablePass`, Nexus pick, bot Pass on rail. **Board layouts (owner signed off):** `#/dev/board-layouts` — 2-, 3-, and 4-seat previews; `boardLayout.test.ts` equidistant-start checks (`Q1`); 3-seat row stagger from owner diagram (`Q18`, `boardLayout3Seat.ts`). **1d** scenario switcher signed off (§5.4; not required for 1c exit). |
| Combat screen | **Thin mock on `#/combat` (Attack entry signed off).** **Tactical → Attack** handoff from `#/`; **`CombatLog`** + return-to-table. Initiative, dice, combat prompts, and engine-driven log remain **deferred** to **Stage 5** combat (owner: sufficient for Stage 1). Row chrome is **built in 1b** (`#/dev/gallery` §Chrome). |
| 1d Scenario switcher | **Signed off (§5.4 exit, Dec 2026).** HUD **Scenario** `<select>` on `#/` (`ScenarioToolbar`); `scenarioRegistry` + twelve table fixtures (`setup2Seat` … `gameOver`); `GameView.pending` and chrome fields for prompt/bot/maintenance/game-over demos; per-scenario hidden-tile lookup for move/orient; default **`midGame4Seat`**. Regression tests under `apps/web/src/fixtures/scenarios/`. **No stranded scenario** (owner: `NEX-1`). **`combatInProgress`** stays the existing thin **`#/combat`** mock until Stage 5. |
| 1e Motion lab (`#/dev/lab`) | Not started (route exists; lab not built) |
| 1f Sign-off | Not started |
| 2 onward | Not started |

---

## 1. The idea in one paragraph

You want to see the game before the game exists. So the first real stage builds **fixture-driven screens**: the **economy table** at `#/` (board, ships, cards, markets, player mat, economy prompts) and, separately, a **combat screen** (initiative, dice, combat prompts, event log), each from hand-written views, with a dev toolbar to jump between situations (fresh board, mid-game, blockade, combat in progress, game over). Nothing in it knows any rules. It reads typed **view models** (`GameView`, `CombatView`, …) and emits one kind of callback (a `Decision`), which is exactly the seam the real engine will later fill (`viewFor(state, seat)` and `engine.step`, technical proposal sections 3 and 4.6). Because the UI only ever sees a view, the same components are reused unchanged when the engine arrives, so Stage 1 is not throwaway work.

## 2. Stage map

```
 Stage 0  Scaffold and preview deploy          (S)
    |
 Stage 1  LOOK AND FEEL  (no rules, no engine) (M to L)     <-- your first milestone
    |        1a style direction   1b component kit   1c the table
    |        1d scenario switcher 1e motion lab     1f sign-off
    |
 Stage 2  Engine foundations + content data    (M)          = technical proposal P0
    |
 Stage 3  Economy simulation (go/no-go gate)   (M)          = P1, first task
    |
 Stage 4  Playable economy game                (L)          = P1, remainder
    |
 Stage 5  Exploration and combat               (L)          = P2  (your stated first game milestone)
    |
 Stage 6  Presentation wiring                  (M)          = P3, but the design is already done
    |
 Stage 7  Cloud saves                          (S to M)     = P4
 Stage 8  Bot v2 and tuning                    (L)          = P5
 Stage 9  Content expansion                    (M per batch)= P6
```

Stage 7 can start any time after Stage 4. Stage 6 needs Stage 4's event stream. Everything else is sequential.

| Stage | You can look at or do | Maps to |
|---|---|---|
| 0 | A deployed empty shell on a Firebase preview URL | P0 (first part) |
| 1 | The whole game's look: gallery, a static table in any of a dozen situations, an animation lab | new (replaces the visual spike in P0) |
| 2 | Nothing new visually; the gallery now renders real card data; tests pass | P0 |
| 3 | A table of simulated game lengths and stall rates | P1 |
| 4 | Play a whole game against a crude bot, ugly but correct, with no combat | P1 |
| 5 | Play a whole game with exploration, enemies and combat | P2 |
| 6 | The game animates like a board game | P3 |
| 7 | Sign in elsewhere and resume | P4 |
| 8 | Smarter bots, tournament numbers | P5 |
| 9 | More cards, tiles, factions | P6 |

---

## 3. Where this departs from the technical proposal

| Topic | Technical proposal | This plan | Why |
|---|---|---|---|
| Visual design timing | P3, after P1 and P2 | **Stage 1, before any engine** | You asked to see the look first; it also settles two items the docs deferred to "when the UI renders" (`Q18`, cargo versus pool display) |
| The visual spike | One of two P0 spikes | Becomes Stage 1e, the **motion lab**, and widens from "dice, card, pan" to every animation family | Cheapest place to retire the Pixi-deferral risk, and the look needs motion anyway |
| First task of the build | P0 foundations | **Stage 0 scaffold, then Stage 1** | Needs only `apps/web`; the engine packages and their lint boundary arrive in Stage 2 |
| Gallery route | Dev-only route for visual checks | Kept, but it also ships in a **preview build** so you can review on a URL | You review it on a real screen, not only on the dev machine |

Nothing else in the technical proposal changes. If you accept this, mirror it into `technical-proposal.md` sections 11 and 12 (`docs-editing.mdc`).

---

## 4. Stage 0: scaffold and preview deploy (S)

Goal: an empty but real app, deployable to a Firebase preview channel, so every later stage can be reviewed on a URL.

| Task | Notes |
|---|---|
| pnpm workspace with `apps/web` only | **Done.** pnpm 10 through `corepack` (pnpm 12 does not run under this machine's corepack). Engine packages (`content`, `engine`, `bots`, `sim`) are **not** created yet. |
| Vite, React, TypeScript strict, Vitest, ESLint | **Done.** Versions and licences verified and recorded in `tooling-decisions.md`. Two were held back: Vitest 4 (Vitest 5 needs Node 22) and TypeScript 6 (`typescript-eslint` does not support 7). |
| Repoint `firebase.json` from `public/` to `apps/web/dist` | Hashed `js` and `css` keep the immutable cache header; `index.html` must not (the existing pattern already excludes it). Remove the placeholder `public/main.js` canvas demo. |
| Preview deploys | `pnpm deploy:preview` builds the preview build (which keeps the `/dev/*` pages; the production build strips them, checked) and runs `firebase hosting:channel:deploy review --expires 30d`. **Written but not yet run.** Production deploy stays manual (`pnpm deploy:release`). |
| Styling approach | **Decided by the owner:** CSS Modules for components, plus one global `theme.css` with a Material UI style palette, typography, gaps and the rest, read by the whole site. No UI framework. Recorded in `tooling-decisions.md` and `.cursor/rules/web-styling.mdc`. |
| Tiny hash router | **Done.** Routes `#/`, `#/dev/style`, `#/dev/gallery`, `#/dev/lab`, `#/dev/tiles`, `#/dev/s1-cards` … `#/dev/s4-cards`, `#/dev/crew-cards`, `#/dev/mission-cards`, `#/dev/enemy-cards`, `#/dev/ship-cards`. No router library. |

Exit: a page deploys to a preview URL from one command; `pnpm test`, `pnpm lint` and `pnpm typecheck` pass. (Local build, test, lint and typecheck pass; the preview URL and production hosting still await the first successful `deploy:preview` or `deploy:release`.)

---

## 5. Stage 1: look and feel (M to L)

Goal: you can judge, on screen, what the finished game will look like and feel like to operate. **No rules, no engine, no RNG, no saves.** Everything comes from fixtures.

### 5.0 Ground rules for this stage

1. **The view-model seam.** Define `GameView` and `Prompt`/`Decision` types in `apps/web/src/view/`. They follow the shapes in technical proposal sections 4.1, 4.4 and 4.6 (seats, ships, map with rotation, markets, public pool and cargo per `INF-1`, deck sizes but not order, one pending prompt). Components take view slices and a `decide(payload)` callback. **No component imports anything from an engine**, and there is no game logic in `apps/web` beyond layout and geometry.
2. **Fixtures are typed and hand-written** under `apps/web/src/fixtures/`. Card and tile numbers are copied from `content-data.md` and technical proposal appendices B and C (structural data only).
3. **The reconciliation cost is accepted.** `GameView` is authored before the engine, so Stage 2 will adjust it. Stage 2 re-homes the type to the engine's `viewFor` output and makes every fixture type-check against it. That is a planned small cost, paid to get the look early.
4. **Desktop only** (`design-decisions.md` section 1). Design at 1440 by 900 and 1920 by 1080, check up to 2560 by 1440. No mobile, no touch layout.
5. **Placeholder art, except what the owner supplies.** Procedural SVG glyphs and CSS for ships and seats; the owner's action icons and resource tokens replace the placeholders for those. Real card art is referenced by card ID later and never required (`technical-proposal.md` section 8).
6. **Vocabulary** (`TRM-1`): the UI says game round, combatRound, turn. No bare "round".

### 5.1 Sub-stage 1a: style direction (S) (built, **Holo tactical chosen**)

Built `/dev/style`: a single page of design tokens. It first offered three switchable themes so the direction could be picked by looking rather than by reading. **The owner chose Holo tactical; Frontier industrial and Star chart, the theme switcher and their fonts have been deleted.**

| Token family | Contents |
|---|---|
| Direction (chosen) | **Holo tactical**: dark, thin cyan linework, glass panels. (The other two candidates, Frontier industrial and Star chart, were dropped.) |
| Colour | Background layers, panel surfaces, text, borders; four **resource colours** (TC, H3, PC, QP) plus a VM accent; four **seat colours** (the owner's: **yellow, white, red and blue**; the old PDF used Red, Green, Yellow, Purple; the colour-to-slot order red, blue, yellow, white is confirmed by the owner); three **faction colours** (Iron Syndicate, Prism, Hive); state colours (ready, exhausted, locked, pinned, danger). |
| Colour accessibility | Seats and resources must also differ by **shape or pattern**, not colour alone. Checked in this sub-stage, not retrofitted. |
| Type | One display face, one text face, one numeric face: **Orbitron, Rajdhani and Share Tech Mono**, self-hosted (offline play, `IndexedDB` local-first). |
| Scale | Spacing, radii, borders, elevation, panel chrome, icon grid. |
| Motion principles | A short list of durations and easings (tile flip, card move, dice, UI feedback) and a global speed multiplier, which the animation director will later own (`technical-proposal.md` section 6). |
| Sound mood | A one-line brief only. Audio itself is Stage 6. |

**As built.** `apps/web/src/theme/theme.css` is the global theme file, with the tokens above as CSS custom properties named after the Material UI theme (`--palette-primary-main`, `--palette-grey-500`, `--palette-text-secondary`, `--palette-background-paper`, `--palette-action-hover`), plus `--spacing-*` and `--gap-*`, `--shape-*`, `--shadow-*`, `--transitions-*`, `--motion-*`, `--z-index-*` and the `--game-*` tokens (including `--game-state-hover` for hex pointer-over). There is one theme in that file; `theme.test.ts` fails if any `var()` uses an undefined variable. `#/dev/style` shows the palette (with resolved hex), game colours, the owner's action icons and resource tokens, typography, controls, spacing, shape, elevation, motion (with a speed multiplier and a tile flip), a **vision simulator** (protanopia, deuteranopia, tritanopia, greyscale) and **Specimen: the table** (`SpecimenBoard`): a 2-seat `MAP-1` disc from appendices B/C, alternating face-down hexes, fixture-backed planets and Anomalies with bundled owner art, two Outer Rim Nexuses and the Central Nexus, connected gates, and two pinned rival ships on one hex. One planet is shown **selected**; every hex on the specimen board uses **interactive** hover on the rim. Side panels (commander, rival, turn, decks, ship, hand cards, prompt dock) are layout mocks using the same Panel/Button/Card shells; the deck strip uses owner <code>DeckBack</code> art (S1–S4, crew, enemy, missions) and the hand row uses slice <code>AssetCard</code> and catalogue <code>CrewCard</code> samples. The reusable parts built here (hex geometry and tiles, resource cubes, seat marks, action tokens, panel, button, typography, `SpaceBackdrop`) carry into 1b and 1c.

Exit: **met** for direction (Holo tactical chosen; other themes deleted). Still being refined with the owner: Holo palette tweaks, specimen layout, and any remaining token or component polish before 1f sign-off.

### 5.2 Sub-stage 1b: component kit gallery (M)

Build `/dev/gallery`: every visual object in the game, in every state, from fixtures. This is also the "countable UI backlog" the technical proposal asks for.

**As built (slices 1–3).** Owner art under `apps/web/src/assets/tiles/` and `apps/web/src/assets/cards/` (sector, crew, mission, enemy, and ship hero art, face textures, deck backs; see `assets/cards/README.md`). **`AssetCard`**, **`CrewCard`**, **`MissionCard`**, **`EnemyCard`**, and **`ShipCard`** load catalogue rows from `packages/content` (sector assets, crew, missions, `enemies/*.json`, `player-ships.json`; enemy decks `DCK-3`/`DCK-4`). Dev catalogue pages list every type where applicable; gallery `CardsSection` shows one sample per family plus links to `#/dev/enemy-cards` and `#/dev/ship-cards`. Reference cards are print-only. **`ZonesSection`** — market zones (`zoneFixtures.ts`, `marketZoneView.ts`, `ZoneTabDock`). **`DiceSection`** — `CombatDie`. **`PromptsSection`** — 14 prompt hosts under `components/prompts/` (`promptFixtures.ts`). **`ChromeSection`** — `PhaseBanner`, `VmTrackerRow`, `TurnIndicator`, `UndoControl`, `PlaybackControls`, `CombatLog`.

| Group | Items |
|---|---|
| Resources and markers | TC, H3, PC, QP cubes; VM marker; damage cube; locked-area cubes on supply and demand; Swarm Larva token; first-player token |
| Action tokens | Move, Trade, Interact, Tactical, each ready and exhausted; **officer tokens bound to a ship** (`ACT-1`) shown distinctly from the general fleet tokens |
| Tiles | Face-down; Central Nexus (six gates); Outer Rim Nexus with gates derived from position (`MAP-5`); a planet from each group with supply and demand resource types (`TRD-1`); all 21 Anomaly tiles with printed gates, discovery bonus (top), and **Interact vs passive** marker (bottom); gates drawn so rotation and a **half connection** are obvious (`MAP-5`). *(No separate chokepoint or dense-terrain art: two-gate tiles read from the gates alone.)* |
| Ships | Corvette token in four seat colours; damage shown as cubes against hull; pinned marker; selected and hovered |
| Cards | **Sector assets** (`AssetCard`): S1–S4 catalogues complete (57 types). **Crew** (`CrewCard`): complete. **Missions** (`MissionCard`): complete. **Enemies** (`EnemyCard`): complete — 9 types, 3 factions, rules + attack pill + hull slots matching component cards (`#/dev/enemy-cards`). **Player ships** (`ShipCard`): complete — Corvette catalogue row, build cost, slot icon, attack pill, hull + cargo squares (`#/dev/ship-cards`). Gallery samples + deck backs; reference cards print-only |
| Zones | Sector markets (3 face-up plus deck pile, refilling), crew market (4), mission market (4), discard pile, deck pile with size but not order |
| Dice | Faces 1 to 6; resting, thrown, hit, miss, rerolled; natural 6 and natural 1 treatments |
| Prompt kinds (mocks) | See list below |
| Chrome | Phase banner, VM tracker per seat, turn indicator, pass button, undo button (with its locked state, `UX-2`), speed and skip controls, combat log row types |

**Prompt kinds to mock** (each is a prompt-host component the engine will later target, technical proposal section 6):

1. Choose an action — **gallery mock** (token grid inside `PromptShell`). **On `#/`**, the same choices are the **fleet dock action icons** (`ActionTokenControl`: Move on the active ship tab, Trade / Interact / Tactical on the general cluster, officer tokens on the ship; `ACT-1`). Clicking a **ready** icon **starts** that action; **Pass** / **Undo** stay on the rail (`FleetTurnControls`), not in the prompt dock. The engine may still use `chooseAction` for bots and tests; human UX is **token-first**, then sub-prompts (Interact / Tactical kind, including **Repair** and component kinds such as Beam Projector when legal)
2. Yes or no reaction (Decoy Launcher, Interceptor Rig, Temporal Echo, Repulsor Grid) with its cost and the **3-for-1 exchange** offered only when the exact resource is missing
3. Pick one of N (card, market card, mission, crew, enemy target)
4. Pick a hex (move destination, retreat destination, Nexus Hop destination, new ship placement `REC-1`; entering face-down may chain to item 5 in play)
5. **Orient a revealed tile** — **sub-prompt after uncover**, not its own action (`MAP-9`). Follows public `TileFlipped` when a ship enters face-down (Move, Evade, Graviton Warp Conduit; retreat execution `CMB-6`); legal rotations only (`MAP-6`, `MAP-7`). Listed as its own prompt `kind` for routing (`orientTile`), but UX is always **mid move/evade/retreat**, with the board showing the flipped hex and entry edge
6. Damage choice: take cubes or discard which component (`LOT-3`), with the overflow rule hiding the cube option
7. Assign dice among targets
8. Choose two dice to reroll
9. Pay a cost, with the 3-for-1 exchange
10. Choose resources of choice (Spoils `LOT-2`, Black Market swap, Commerce Guild)
11. Order simultaneous effects (`CMB-10`)
12. Declare retreat (sequential, sees earlier declarations, `CMB-6`)
13. Fit or make room: discard an installed component, crew or cargo (`LOT-5`)
14. Confirm or abandon

Exit: the gallery renders everything above in the chosen theme, with no layout bugs at 1440 by 900 and 1920 by 1080, and every card is legible at **hand size** and at **inspect zoom**.

### 5.3 Sub-stage 1c: the table (L)

Build `/`: the full play screen from a fixture, with a real **camera** (pan and zoom) as the single source of truth for world coordinates (`technical-proposal.md` section 6, so a later Pixi layer reads the same camera).

**Owner signed off (exit met, Dec 2026).** `TablePage` at `#/` drives one hand-authored `GameView` (`midGame4SeatView`): types in `apps/web/src/view/` and fixtures under `fixtures/scenarios/`. Board, docks, inspectors, bot overlays, and prompt dock as in the progress table. **Signed-off economy chains:** **Move**, **Trade**, **Interact** (Upgrade, Commission, Recruit, Nexus Hop), **Tactical** (Attack handoff, Evade move-only, Repair), **Undo** (`UX-1` / `UX-2`), **Pass / turn advance**, **fleet + officer action tokens** (`ACT-1` exhaust on commit), and **board layouts** (`#/dev/board-layouts`, `Q1` / `Q18`). **§5.3 exit:** readable turn/phase/prompts; 4-seat board usable at 1440×900 (pan/zoom). **Owner-deferred** slices unchanged (§13 items 5–7). **1d** scenario switcher **signed off** (§5.4, §13 item 11).

**Combat vs economy UI (owner).** `#/` is the **economy table** only. Combat resolution (including the scrollable **combat log** fed by the event stream in later stages) lives on a **separate combat page** entered when a fight starts, not as a permanent panel on the map screen. **Owner:** choosing **Tactical → Attack** on `#/` should **initiate combat** and **open that combat screen** (hand off sector + involved ships from the fixture); dice, targeting, reactions, and log stay on the combat page—not a multi-step Attack chain in `TablePromptDock`. Log **row chrome** is already in the gallery; routing **Attack → `#/combat`** is **wired** on the fixture (`CombatPage` + `combatEntry` handoff); combat resolution (dice, prompts, engine log) remains **deferred** to **Stage 5** combat and the engine (thin `#/combat` mock is sufficient for Stage 1; owner signed off).

**Cargo vs pool (owner).** For Stage 1c, **faction pool** (spendable) appears on the **VM tracker** per seat (`INF-1`). **Ship cargo** (`LOT-5`) appears as filled hold slots on the **fleet and bot ship cards** (`cargoResourceIds` on `FleetShipView`). A dedicated player-mat layout that duplicates pool and cargo as two big stores, action tokens, set-aside rewards, and a rival cargo summary strip is **not required** for 1c exit; record the chosen pattern at **1f** sign-off (`VIS-*` cargo-vs-pool display).

**Tile reveal and orient (owner).** Orientation is part of **move / uncover**, not a top-level action. The **board** carries the flip and which gate was entered; the prompt host shows rotation choices in a dock that must **not** hide that hex. Gallery item 5 is an isolated component mock; on `#/` and in **1d**, `orientTile` fixtures must include movement context (ship, entry edge, movement mode for `MAP-6` vs `MAP-7`). See `technical-proposal.md` section 9.2 (two-step reveal on the resolution stack).

**Action tokens and prompts (owner).** On the economy table, **almost every prompt is a follow-up to clicking a ready action icon** on the fleet rail—not a second menu that re-lists Move / Trade / Interact / Tactical. Sub-prompts land in **`TablePromptDock`** (bottom-right, `fitContent` shells); exhausted or illegal tokens stay **disabled on the rail**. **Fleet-wide** Trade / Interact / Tactical stay **ready** while any ship can use that token; the player **chooses a ship** when more than one qualifies (`chooseGeneralActionShip`). **Legality slices wired without an engine:** opposing ships block Move, Interact, Repair, and Trade on that hex (`TRD-2`); Interact only on Nexus and interact Anomalies (`MAP-4`, tile catalogue); officer Interact (e.g. Scout) uses the same hex rules. **Exceptions to token entry:** **reaction** and other **interrupt** prompts mid-resolution; **Pass** / **Undo**; **confirm / abandon**; economy-agnostic chrome; and prompts on the **combat page**. Gallery item 1 (choose action) stays a **mock only**; `#/` uses token-first entry.

**Action chains on `#/` (owner signed off).** Routed via `RenderTablePrompt` / `tablePromptView.ts`. **Move:** **`moveDestination`** → optional **`orientTile`**. **Trade:** **`tradeCargo`**. **Interact:** **`chooseInteractKind`** → Upgrade / Commission / Recruit / Nexus Hop (signed off); **Build ship**, **Redeem**, **anomaly Interact** owner-deferred (stub only on `#/` until Stage 4c / 4d). **Tactical:** **`chooseGeneralActionShip`** when needed → **`chooseTacticalKind`** → Attack (**`#/combat`**), **`evadeDestination`** (move-only, signed off), **`tacticalRepairConfirm`**. **Evade contests** and **Beam Projector** owner-deferred (Stage 5; see §13). **Undo** rail and per-commit snapshots **signed off** (`UX-1` / `UX-2`). All signed-off commits log a dev `Decision`.

**Owner-deferred from 1c (official).** Interact **Build ship**, **Redeem** (Central Nexus), **anomaly Interact** — not required for 1c exit; implement with engine **Stage 4c / 4d** (`technical-proposal.md` P1). `#/` may keep stub menu entries that open `interactStub` until then. **Maintenance chrome** on `#/` — **PhaseBanner** (and related HUD) showing the current **Maintenance** step when `phase !== Action`, plus the ten-step list with the active step lit (`GameView.maintenanceStep`) — **not** part of 1c exit; build with the **Maintenance phase** pipeline in **Stage 4e** (`technical-proposal.md` P1). Until then `#/` stays **Action-phase-first** (compact Action banner only). **Evade contest dice** (after move-only **`evadeDestination`**) and **Beam Projector** component tactical — **optional**, **not signed off** for 1c exit; implement with **Stage 5** combat (**5c** Evade / contests, **5d** slice components and attack pipeline). Signed-off Tactical on `#/` remains **Attack** handoff, **Evade move-only**, and **Repair** only.

**Out of scope for 1c (deferred).** Full combat on **`#/combat`**; reactions and combat prompts; gallery prompts **2–14** except those wired on `#/` — mocks at `#/dev/gallery` §Prompts.

| Region | Contents | Notes |
|---|---|---|
| Board (centre) | Pointy-top hex map, SVG, camera-driven | **4-seat** playable on `#/`; **2- and 3-seat** layout data + signed-off previews at `#/dev/board-layouts` (`Q1`, `Q18` → `MAP-1`) |
| Top bar | game round, phase and step, first-player token, whose turn, every seat's VM and completed missions (public, no extra warning, section "Game end") | **Phase + VM tracker** built; first-player on tracker; **Maintenance step UI owner-deferred** (Stage 4e); game-end chrome not built |
| Rival strips | One per bot: colour, VM, pool and cargo (public, `INF-1`), fleet summary, tokens ready or passed | **VM tracker** (pool) + **fleet overlay** (ship cargo on cards); no rival strip bar |
| Player mat (bottom) | **Pool** and **cargo** drawn as two clearly different stores, action tokens, held missions (cap 3), set-aside reward cards | **Missions + uninstalled components** on mat; **pool/cargo split elsewhere** (see cargo-vs-pool note above) — not a 1c blocker |
| Fleet panel | Ship cards for the selected fleet with slots in halves, hull cubes, crew | **Built** (overlay from bottom rail; **cargo holds**; board highlight). **General + officer tokens** (`ACT-1`): legality grey-out; signed-off chains; **exhaust on commit** (fleet token or `crewTokenExhausted`) |
| Markets drawer | Four sector markets (with the start Nexus's markets highlighted, `MAP-3`, `MAP-4`), crew, missions | **Built** (bottom drawer; Nexus tab context from viewer ship) |
| Inspector | Hover or select any card, tile or ship for a zoomed view, with the ruling text that applies | **Hex + card + discard** built (right-click hex; inspect cards from markets/mat/fleet) |
| Log | Combat and event log rows grouped by cause | **Deferred** — **combat screen** only (1b `CombatLog` / `CombatLogRow`; not a 1c `#/` requirement) |
| Prompt host | The pending prompt, docked so it never hides the board region it asks about | **Built** on `#/` (`TablePromptDock`; signed-off Move/Trade/Interact/Tactical chains; tall scroll pickers; hop/evade hex pick; **`orientTile`** on Move/Evade reveal; `data-block-board-wheel`). Gallery §Prompts holds remaining **2–14** mocks |

Two deferred decisions get answered here, by looking:

- **`Q18`, the 3-seat board stagger** — **owner signed off** (diagram → `MAP-1`, `boardLayout3Seat.ts`).
- **`Q1`, the layouts read from images** — **owner signed off** via `#/dev/board-layouts` (2 / 3 / 4 seats; equidistant-start tests in `boardLayout.test.ts`).

Exit: a 4-seat board fits the screen at default zoom at 1440 by 900 without feeling cramped (or pans comfortably); you can tell in about two seconds whose turn it is, which phase, and what a prompt is asking.

**1c exit: owner signed off (Dec 2026).**

### 5.4 Sub-stage 1d: scenario switcher (S to M)

A dev toolbar on `/` that swaps the fixture. This is what lets you see the game "without the actual game in place".

| Scenario | Shows |
|---|---|
| `setup2Seat`, `setup4Seat` | Fresh boards, everything face-down, start Nexus tiles |
| `midGame2Seat` | Revealed tiles with chosen rotations, locked cubes, cargo and pool, upgrades installed |
| `blockade` | An opposing ship on the Central Nexus, pinned markers, blocked actions greyed |
| `tileOrientation` | Mid-move after entering face-down: board shows `TileFlipped` + entry gate, pending `orientTile` (legal rotations); not a standalone orient action |
| `damageChoice` | The cubes-or-component prompt, including a forced-overflow case |
| `reactionWindow` | A Decoy Launcher reaction with the 3-for-1 exchange offered |
| `payment3for1` | A purchase short by one resource |
| `botTurnPlayback` | A bot action banner, one action at a time (`design-decisions.md` section 2) |
| `maintenanceStep` | The ten-step Maintenance list with the current step lit |
| `combatInProgress` | **`#/combat`** thin mock (Attack handoff + sample **combat log**); full FFA, dice, and combat prompts **deferred** to Stage 5 (owner signed off for Stage 1) |
| `gameOver` | Third VM taken, immediate end |

Exit: each scenario loads from the toolbar and looks right. (No stranded scenario: `CON-1` is resolved in play by Nexus Hop `NEX-1`.) You can screenshot any of them.

**Owner signed off (exit met, Dec 2026).** Implemented on branch `phase-1d`: `apps/web/src/fixtures/scenarios/`, `ScenarioToolbar` on `TablePage`, and scenario registry tests. **`#/combat`** unchanged beyond the pre-1d thin mock.

**1d exit: owner signed off (Dec 2026).**

### 5.5 Sub-stage 1e: motion lab (M)

Build `/dev/lab`: buttons that fire each animation family against fixtures, behind an **effects renderer interface** and an **animation director** shell, so the later wiring is not a redesign. The effects are DOM, CSS, SVG and Motion (Pixi stays deferred, `tooling-decisions.md` section 3).

| Family | Examples | Layer |
|---|---|---|
| Tile | Flip with perspective, orient preview, hover | DOM (CSS 3D) |
| Card | Turn over, move between zones (market to ship, deck to market, ship to discard) | DOM (Motion layout) |
| Dice | Throw of 6 or more dice landing on a **predetermined** result, reroll of selected dice | DOM (CSS 3D or 2D sprites) |
| Combat | Beam from hex A to hex B, missile, shield ripple, hit flash, destruction | SVG and CSS |
| Camera | Pan and zoom to a hex, shake on a heavy hit | Camera store |
| UI | Token exhaust, resource moving cargo to pool, VM gained | DOM |

This is the technical proposal's **dice spike**, widened. Its pass or fail test is the one the proposal already states: six or more dice landing on predetermined results while a card moves between zones and the board pans. **Proposed target (not yet measured): no visible stutter, about 55 frames per second or better on your machine, no long tasks over 50 ms during the throw.** If it fails, that is the signal to revisit the Pixi deferral, and you will know before any engine exists.

Also here: the **director contract** stub (one promise-returning handler per event type, speed multiplier, skip). The handlers take fake events. In Stage 6 they take real ones.

### 5.6 Sub-stage 1f: sign-off (S)

| Task | Output |
|---|---|
| Deploy the preview build to a Firebase preview channel | A URL you open on your own screen |
| Walk the checklist below | A short list of changes, done, then re-deployed |
| Delete the rejected themes and dead fixtures | A clean base |
| Record decisions | `docs/ui-style-guide.md` (tokens, type, colour, motion, component rules) and a new section in `design-decisions.md` with stable IDs (proposed prefix `VIS-`), plus the `Q18` ruling in `MAP-1` and the cargo-versus-pool display ruling. Mirror per `docs-editing.mdc`. |

**Sign-off checklist**

- Whose turn, which phase, and every seat's VM are readable in about two seconds
- Pool (HUD tracker) and cargo (ship hold slots on fleet panels) cannot be confused, and a first-time viewer can tell which one is spendable
- Four seat colours and three faction colours stay distinguishable without colour (shape or pattern secondary)
- Hex gates are legible at default zoom, rotation is unmistakable, and half connections read as half
- Cards are legible at hand size and at inspect zoom; a dense component card does not overflow
- A 4-seat board is comfortable at 1440 by 900
- Each prompt kind is understandable without a manual, and the 3-for-1 exchange appears only when it applies
- The motion lab meets its target, and speed and skip feel right
- The look still holds with rival strips collapsed and expanded

**Stage 1 exit:** you have signed off the look; `ui-style-guide.md` exists; the preview URL is current. **Engine work does not start until you say so.**

---

## 6. Stage 2: engine foundations and content data (M)

Technical proposal P0, minus the visual spike (now Stage 1e). Introduces the engine packages and their purity boundary.

| Task | Notes |
|---|---|
| Add `packages/content`, `engine`, `bots`, `sim` | Dependencies point one way only (technical proposal section 2) |
| **ENF-1 lint with canary tests** | `no-restricted-globals`, `no-restricted-properties`, `no-restricted-syntax`, import boundary, no-DOM `tsconfig`; a canary file containing each banned call must fail lint |
| Canonical serialiser, seeded RNG with named streams (`game`, `bot`) | sfc32 or PCG, owned; tests that key order and `undefined` never change a hash |
| Content package | Zod schemas; tile and planet data from appendices B and C; board layouts from Appendix A (with the `Q18` result from Stage 1c); the slice cards and enemies from `content-data.md`; the verification checklist in `content-data.md` section 5 as tests; the layout test that every start Nexus is equidistant from the centre (`Q1`) |
| State, events, reducer | Events are the only way state changes (technical proposal section 4.3); events carry `revealsHidden` and `usesRandomness` flags |
| Resolution-stack driver, prompts, `viewFor`, runner, scenario harness | The resumable stack is the part to prototype first (section 4.4) |
| **Hard-card fixtures** | Interceptor Rig, Mercenary Uplink, Temporal Echo, Self-destruct Protocol, Beam Projector, run as engine-only fixtures to prove the hook families |
| **Reconcile the seam** | Move `GameView` to the engine's `viewFor` output type; every Stage 1 fixture must type-check against it; fix what breaks |
| Gallery now reads real content | Every slice card renders from `packages/content`; the slice coverage test asserts each card has registered effects |

Exit: a scripted two-seat toy game replays byte for byte; the hard-card fixtures pass; the gallery renders the slice from real data; lint canary is green.

---

## 7. Stage 3: economy simulation, the go/no-go gate (M)

Technical proposal P1, first task. **Do this before building the playable game**, because the largest unknown is whether a game can be won in a sane number of game rounds, not combat.

| Task | Notes |
|---|---|
| Map from setup data, Move, Trade, Interact, Pass | No combat, no enemies, no Anomaly effects beyond the discovery bonus |
| Cargo versus pool, markets and the 3-for-1 exchange, Commission, Redeem, upgrades, Nexus Hop (`NEX-1`) | |
| Crude bot (random legal plus redeem priority) | |
| `packages/sim` headless runner, thousands of seeded games | Abort at 200 game rounds and record "stalled" (`GEN-1`) |
| Run with and without the four-Ensign crew set | Tests whether the single general Interact token per game round is a bottleneck (`ACT-1`, `design-decisions.md` section 9 item 11) |

**Needs from you before it can finish:** a target for median game length and acceptable stall rate. Without one the gate cannot pass or fail. The result may change content numbers (`content-data.md` section 6), so keep the tables tunable.

Exit: median length and stall rate reported and accepted by you.

---

## 8. Stage 4: playable economy game (L)

Technical proposal P1 remainder. The Stage 1 components are now wired to the real engine through `viewFor`. Ugly-but-correct is no longer the goal, because the look already exists; the goal is correctness.

| Sub-stage | Adds | Check |
|---|---|---|
| 4a Map and movement | Board from real state, Move, `reachableHexes`, tile flip, **orientation prompt** (`MAP-6`, `MAP-7`), camera | Scenario tests citing `MAP-5` to `MAP-9` |
| 4b Trade and pool | Harvest and fulfil with cube locks, Pass and the Central Nexus supply, Market Shift | Cargo cannot be spent (type-level), invariants |
| 4c Nexus actions | Upgrade (markets, deck draw, `DCK-1`, `DCK-2`), Commission, Recruit, Build, Nexus Hop, Fit and make-room prompts | `SLT-1` slot tests |
| 4d Missions and victory | Mission tracker as an event consumer, the 29-card slice deck (`MSN-3`), Redeem, VM, immediate game end | Each mission with a scenario test |
| 4e Maintenance, bot, save | Ten-step Maintenance pipeline, crude bot, IndexedDB local save with **commit-point saves** (`SAV-2`), undo chain (`UX-1`, `UX-2`) | Replay test, reload-at-commit-point test |

Exit: **human versus crude bot plays a whole game to a VM win in the browser.** The random-legal-play invariant soak is green (technical proposal section 10).

---

## 9. Stage 5: exploration and combat (L)

Technical proposal P2, your stated first game milestone: map, actions, trading, upgrades, missions and combat against one bot.

| Sub-stage | Adds |
|---|---|
| 5a Anomalies and enemies | The 21 tiles' passive and Interact effects, mixed-faction enemy decks (12 + 15), discovery bonuses, reward cards on the hex (`RWD-1`, `DCK-3`, `DCK-4`) |
| 5b Combat core | One weapon, dice, to-hit, damage events, the cubes-or-component choice, destruction, loot (`LOT-1` to `LOT-5`) |
| 5c Multi-ship free-for-all | Initiative groups and recomputed initiative (`CMB-1`, `CMB-3`), `isOpposing`, retreat (`CMB-6`), Evade, Spoils, the 100-combatRound guard (`CMB-4`) |
| 5d Slice components, then the rest of the pipeline | Slice cards first; the full attack pipeline (`CMB-8` to `CMB-11`) and reaction windows; Beam Projector |
| 5e Maintenance combat | Snapshot of sectors, ordered resolution, spawned-token persistence (`CMB-7`) |
| 5f Bot gets a plain strength heuristic and Evade-when-pinned | |

**Open items to settle first** (`design-decisions.md` section 12): enemy target selection in free-for-all combat, explore on an occupied hex, deck-knowledge invalidation. A placeholder is acceptable and must be logged.

Exit: a full game against one bot, with combat, in the browser; bot-soak runs have no `CombatStalemate` events.

---

## 10. Stages 6 to 9, in brief

| Stage | Plan |
|---|---|
| 6 Presentation wiring (M) | Feed real redacted events to the Stage 1e director. Tile flips, card moves, dice and combat effects on real data. Add audio (Howler). Card art hooks. The design is already signed off, so this is wiring and polish. |
| 7 Cloud saves (S to M) | Firebase Auth (Google), Firestore snapshots plus decision log, `IndexedDB` fallback, schema migrations including in-flight stack frames, game summary at end. |
| 8 Bot v2 and tuning (L) | 1 to 3 bots, route-scored trading, tile ability scores, Monte Carlo strength check in a Web Worker, blockade logic, tournament harness. You set target numbers. |
| 9 Content expansion (M per batch) | More components, tiles, factions, missions through the effect language, one slice at a time, each gated by the coverage test. |

---

## 11. Cross-cutting rules

- **Docs stay in sync.** Any ruling change follows `docs-editing.mdc`: search for stale text, put the ruling in `design-decisions.md` with a stable ID, mirror it where needed.
- **Cite ruling IDs** in code comments, tests and fixtures from Stage 2 on.
- **Review on a URL every stage.** Each stage ends with a preview-channel deploy.
- **Tests per stage.** Stage 1: type-check and a small snapshot or smoke test only (no Playwright, deferred). Stage 2 on: Vitest as in technical proposal section 10.
- **The reference tool stays read-only.** `card-sheet-tool` is only a reference for visual starting points (its Rajdhani font, its card, hex and token renderers, and four Ensign images in `public/assets`). Copy, never edit, and **confirm the Ensign images are yours to reuse** before relying on them.

## 12. Risks to this plan

| Risk | Mitigation |
|---|---|
| `GameView` guessed before the engine is wrong in places | Accepted and bounded: reconciled in Stage 2 by type-checking every fixture. Keep it a plain data shape, no logic. |
| Stage 1 balloons (art direction has no natural end) | Fixed exit checklist (5.6); placeholder art only; three themes at most, then one. |
| The DOM effects look too plain | Found in Stage 1e, not after the engine exists. Pixi stays an additive second implementation of the effects interface. |
| Dense cards overflow at hand size | Gallery tests every card at both sizes in 1b; the slice coverage test in Stage 2 keeps new cards honest. |
| Pace unknown until Stage 3 | The sim gate is explicit; content tables stay tunable. |
| The 3-seat layout is still provisional | **Signed off** — owner diagram → `MAP-1` / `boardLayout3Seat.ts` (`Q18`). |

## 13. Decisions

**Settled by the owner**

1. **Art direction.** **Holo tactical**, with changes the owner is supplying piece by piece. Owner-supplied art so far: the four action icons (Move, Trade, Interact, Tactical) and the five resource tokens (TC silver square, H3 green circle, PC red triangle, QP blue diamond, VM purple star). Trade, Interact and Tactical are general (faction) tokens; only Move belongs to a ship (`ACT-1`). The look is steered by three owner-supplied reference screenshots (space backdrop, lit tiles, glowing-rim cards, big End Turn button); they show the mood, not the features. **The owner has a lot of further art (backdrops, planets, ships, card art, portraits) and will supply it later.** Until then the procedural placeholders stay: `SpaceBackdrop`, the lit spheres and nebulae in `HexTile`, missing hero art fallbacks in `AssetCard`, and the commander portrait. Each is a single swap point, so real art replaces it without touching layout.
2. **Look-and-feel rulings (owner, answered in turn).** (a) **Table backdrop:** the violet and teal nebula (`violet.webp`, 2752×1536); the orange, blue and magenta one (`nebula.webp`, 2560×1440) is kept for a menu or title screen. (b) **Seat colours by slot:** seat 1 red, 2 blue, 3 yellow, 4 white (confirmed; no longer *(assumed)*). (c) **Move** stays green inside the green ready ring. (d) **Tokens:** all four action tokens share one round shape; where they sit (faction bar or ship panel) tells general from ship tokens. (e) **Seat red and blue** stay as they are against the PC and QP art; shape already separates them. (f) **VM star** is lightened and given a thin pale outline on dark surfaces (`--game-vm-filter`). These are proposed `VIS-` rulings, to be written into `design-decisions.md` at 1f.
3. **Styling:** CSS Modules for components, with a single global `theme.css` (Material UI style palette, typography, gaps and the rest) used by the whole site.
4. **Preview builds** include the `/dev/*` pages and are viewable on a URL in a browser. Production builds strip them.
5. **1c Interact scope (owner).** **Build ship**, **Redeem**, and **anomaly Interact** are **officially deferred** past Stage 1c. The signed-off Interact slice on `#/` is Central / Outer Rim Nexus only: **Upgrade**, **Commission**, **Recruit**, and **Nexus Hop** (`NEX-1`). Remaining Interact menu paths stay **stub** (`interactStub`) until **Stage 4c / 4d** (engine: new ships, mission redeem, tile activates). Not a 1c exit blocker; optional **1d** scenarios may preview UX later without changing this deferral.
6. **Maintenance chrome (owner).** **Maintenance phase pipeline** on `#/` is **officially deferred** until **Stage 4e** (Maintenance pipeline + bot/save). The **`maintenanceStep`** 1d scenario previews the ten-step list + `PhaseBanner` step only. Not a 1c/1d exit blocker for the full pipeline; gallery **Chrome** section already mocks `PhaseBanner` / step patterns for reference.
7. **Evade contests / Beam (owner).** **Evade contest dice** (post-move contests on a pinned Evade) and **Beam Projector** tactical are **officially deferred** past 1c — **optional**, **not signed off** for the economy-table exit. **Move-only Evade**, **Attack** handoff, and **Repair** stay the signed-off Tactical slice. Wire contests and Beam with **Stage 5** combat (**5c** / **5d**); `#/` need not grow those chains before 1c exit.
8. **Undo (owner signed off).** **`UX-1` / `UX-2`** on `#/`: one undo step per committed action on the viewer's turn; chain clears when the turn ends; hidden reveal / dice **break** the chain (later actions may undo again). **`FleetTurnControls`** (disabled when not your turn or chain empty). Engine-era reload at commit points remains **`SAV-2`** (Stage 4e).
9. **Board layouts (owner signed off).** **`Q1`** and **`Q18`** for Stage 1c: `#/dev/board-layouts` renders 2-, 3-, and 4-seat `MAP-1` boards (Nexus + face-down fillers); layout data in `boardLayout2Seat.ts`, `boardLayout3Seat.ts`, `boardLayout4Seat.ts`; regression tests in `boardLayout.test.ts`. **2/3-seat play fixtures on `#/`** delivered in **1d** (`setup2Seat`, `setup4Seat`, `midGame2Seat`). Changing layout coordinates after sign-off needs a new owner review.
10. **Stage 1c economy table (owner signed off).** **`#/`** exit per §5.3 on `midGame4SeatView`: token-first Move / Trade / Interact / Tactical chains, Pass, Undo, inspectors, markets, fleet rail with **officer token exhaust on commit** (`applyTableActionTokens.ts`). Default fixture remains `midGame4Seat`; **1d** adds the scenario toolbar (§13 item 11). Game-end HUD and rival-strip mat layout remain optional polish for **1f**, not 1c blockers.
11. **Stage 1d scenario switcher (owner signed off).** **`#/`** exit per §5.4: twelve table scenarios via HUD toolbar; `GameView.scenarioId` + registry loaders; prompt scenarios via `GameView.pending`; blockade, orient, bot playback, maintenance preview, and game-over chrome. **No stranded scenario** (owner: `NEX-1` / Nexus Hop). **`#/combat`:** thin mock only until Stage 5 combat. Tests: `apps/web/src/fixtures/scenarios/`.

**Still open**

4. **Fonts:** self-hosted from Fontsource (done): Orbitron, Rajdhani and Share Tech Mono, following the Holo tactical choice.
5. **Stage 3 target:** what median game length (in game rounds) and what stall rate would you call acceptable? Not needed until Stage 3.
6. **Sequencing:** Stage 1 before the engine, as proposed. If you would rather interleave (for example start Stage 2 content data in parallel), say so.
