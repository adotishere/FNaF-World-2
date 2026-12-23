# FNaF World 2: Shattered Flipside

## Original scenery overhaul

The game now uses twenty newly generated, transparent 3D-style props in
`assets/scenery/`. Existing character sprites and battle backgrounds remain unchanged.
The previous scenery in `assets/tiles/` is retained as a fallback. The source
atlas is `assets/environment-atlas.png`; run `scripts/extract-scenery.ps1` to recreate
the individual sprite files. Decorative grass, flowers, pebbles, snow and crystal
details are rendered deterministically in the cached terrain layer. No collision,
map grids, save data or gameplay balance was changed.

## Rust/WebAssembly edition

Open **index.html** as before. The optimized Rust simulation is already compiled into
`src/rust-engine.generated.js`, so the normal local and GitHub Pages workflows still work
with no installer or server required. The game uses a synchronous WebAssembly instance
and retains its original browser save format, maps, content, music, art, menus and wiki.

### Build from source (Windows)

With Rust (rustup), its WASM target, and Node.js installed:

```powershell
rustup target add wasm32-unknown-unknown
powershell -ExecutionPolicy Bypass -File scripts/build-rust.ps1
```

The build runs Rust tests, compiles the dependency-free crate with release optimizations,
embeds the WASM binary and runs deterministic parity and gameplay smoke tests.
In DevTools, `FW2.Engine.backend` reports `rust-wasm` when the compiled engine is active.

### Migration scope

- Rust: world movement and collision, patrol movement, proximity checks, XP/level growth,
  character stats, difficulty-scaled enemies, damage/crit calculations, ATB charging,
  byte scaling, status tick calculations, boss phase scaling, skin rarity/pity and arcade timing.
- Browser JavaScript: UI, content definitions, interactions/story, inventory and save orchestration,
  battle action dispatch and visual/audio effects, canvas drawing, ads and remaining game logic.
- Performance: immutable terrain is cached on one offscreen canvas and invalidated on map change
  or when prop art loads; only animated water is redrawn over the cached terrain. Release WASM
  uses LTO and one codegen unit. No external runtime or WASM fetch is needed.
- The reference JS implementation is a fallback if WASM is unavailable. This is a hybrid
  migration, not a completely native Rust rewrite. It does not change the original balance.

Tests: `node tests/engine.test.cjs --require-rust` and `node tests/game-smoke.cjs`.
An optional full browser smoke test is in `tests/browser-smoke.cjs` (requires Chrome).


A massive, zero-dependency, full-page browser Party RPG inspired by the original **FNaF World** — built with plain HTML/CSS/JS (no build step required), featuring **20 interconnected regions**, **30 playable animatronics**, **50 endings × 5 difficulty modes (= 250 ending variants)**, **Halloween & Christmas updates active simultaneously**, a **visual SVG 12-node Skill Tree**, a **Character Skin Gacha (15 skins × 30 heroes = 450 collectibles)**, **real local music & boosted airhorn flashbang**, **45 spliced video ads**, a **live Save-Synced Wiki**, a **Home Hub**, a **simulated Gredex storefront**, **Hardcore & Nuzlocke modes**, a **GTA-style WASTED defeat screen**, and **Old Man Ramble** (a 200-line locked dialogue NPC).

---

## Pages Included
| Page | Description |
| :--- | :--- |
| **`index.html`** | Full-page (`100vw × 100svh`) playable game with title attract canvas, overworld, ATB battle engine, mini-games, Skin Gacha, video ads, and modals. |
| **`home.html`** | Navigation hub linking straight between the Game, Complete Wiki, and Gredex storefront. |
| **`wiki.html`** | Complete auto-generated encyclopedia covering Heroes, Zones, Enemies & Bosses, Chips, Bytes, Items, Skill Tree, Skins & Gacha, Clocks, Logs, Quests, Coliseum, Trophies, all 50 Endings / 250 Variants, and Guides — with **"What it does"** effects, **"Where to find"** locations, live search, a **Save Slot Selector** (`Slot 1–3`), progress bars, and `All / Completed / Missing` filters! |
| **`gredex.html`** | Simulated Tebex-inspired storefront checkout page linked from the in-game Store (no real payments). |

---

## Quick Feature Overview
- **30 Playable Animatronics:** Classics, Toys, Withereds, Phantoms, Nightmares, Funtimes, Shadow Bonnie, Gold Freddy, **Halloween** (`Jack-O-Bonnie`, `Nightmarionne`, `Grim Foxy`), and **Christmas** (`Santa Freddy`, `Frost Bonnie`, `Elf Chica`).
- **20 Interconnected Zones:** Sunny overworlds, Sub-Tunnels, Red Lake, Pinwheel Circus Coliseum, seasonal zones, secret Sub-Level 4, and Flipside Core.
- **31 Enemies & 18 Bosses:** Including `NULL-BEAR` (Final Boss), `Redbear-0` (Secret Boss), `Jack-O-King`, and `Frost-Krampus` with Phase 2 Overdrive mechanics.
- **8 Core Clocks & 8 Memory Logs:** Animated Clocktower in Fazbear Hills + story archives unlocking the True Ending.
- **12-Node Visual Skill Tree:** 3 branches (**Striker** / **Guardian** / **Flipside**) × 4 tiers with SVG connector lines.
- **Character Skin Gacha (`Summon (G)`):** **15 skins** across 4 rarities (Common / Rare / Epic / Legendary, including animated rainbow/cosmic skins) × **30 heroes** = **450 collectibles**, visible in overworld, battles, portraits, and roster thumbs!
- **14 Chips, 11 Upgradable Bytes (`Lv 1 → Lv 5`), & 12 Items:** Including the buffed **`Find: Heroes`** chip (`20% → 65%` Challenger duel odds + `+10%` party SPD).
- **50 Endings × 5 Difficulty Modes = 250 Ending Variants** tracked per save slot in both game & Wiki.
- **19 Trophies / Achievements** + **Bestiary** + **6 Auto-Tracked Side Quests** + **6-Round Coliseum Boss Rush**.
- **2 Playable Mini-Games:** **DeeDee's Fishing Pier** (Lilygear Lake — catch the Red Pearl!) and **Cupcake Dash Arcade** (Pinwheel Funhouse cabinet or Pause Menu).
- **93 Visual Assets:** `59` transparent PNG sprites, `14` painted biome battle backdrops, and `20` overworld tile/prop/bush PNGs.
- **Custom Audio (`sounds/`):** Looping `gameplay music.m4a`, looping `boss music.m4a`, and a **4.5× Web Audio–boosted `very loud airhorn.m4a`** (with music ducking & synth fallback) blasted during the `"A NEW CHALLENGER HAS ARRIVED!"` flashbang!
- **45 Real Video Ads (`assets/ads/`):** 5-second unskippable random spliced `.mp4` clips triggered on clicks (with `🔊 Audio On / 🔇 Unmute Ad` toggle, auto-paused game music, and a toggle in Settings / Store to disable).
- **Old Man Ramble (200-Line Locked NPC):** Located in Fazbear Hills `(8, 9)` with a bouncing `200!` marker — locks you in an unskippable 200-line monologue (`Escape`, HUD, canvas & ads blocked). Survive all 200 lines for **`+500 Faz Tokens` & `+1 Skill Point`**!

---

## How to Run
- **GitHub Pages / Hosted:** Open `index.html` (or `home.html` / `wiki.html`) directly on your hosted site — all art, 45 video ads, and 3 audio tracks are included in the repository.
- **Local Server (recommended for video/audio autoplay):**
  ```powershell
  python -m http.server 8765 --bind 127.0.0.1
  ```
  Then open `http://127.0.0.1:8765/index.html` (or `home.html` / `wiki.html`).
- **Direct File:** You can also double-click `index.html` directly since all scripts are ordered classic `<script>` tags with zero build step (audio decoding works best via a local HTTP server).

---

## Controls
| Action | Key / Input |
| :--- | :--- |
| **Move** | `WASD` / `Arrow Keys`, or click/tap directly on the map |
| **Sprint** | Hold `Shift` or toggle HUD **Sprint** button (`5.4 → 9.4` tiles/sec) |
| **Interact** | `Space` / `Enter` / `E` (or click NPCs, chests, terminals, portals, beacons, bosses) |
| **Party / Skills / Gacha / Chips / Bytes / Items / Logs / Quests** | `P` |
| **World Map & Fast-Travel Warp** | `M` |
| **Fullscreen** | `F` or HUD **Full** button |
| **Pause / Settings Menu** | `Esc` |
| **Developer Cheat Menu** | `F9` or Menu → Cheat Menu (password: **`PASSWORD`**) |
| **Battle Moves** | Click move buttons or press `1` / `2` / `3` |
| **Aim Target** | Click enemy or press `Left` / `Right` (`A` / `D`) |
| **Swap Team 1 / Team 2** | `Tab` / `Q` or click **Swap** button |

---

## Difficulty Modes (Dropdown on Title Screen & Pause Menu)
Pick directly from the **Mode / Diff** `<select>` dropdown:
1. **Normal** — Standard adventure balance.
2. **Hard ★** — Regular foes: `1.85×` HP, `1.65×` ATK, `1.3×` DEF, `1.25×` SPD. Bosses: `2.15×` HP, `1.8×` ATK, `1.35×` DEF, `1.3×` SPD, Phase 2 at `60%` HP (+12% heal, instant AoE DEF-down shockwave, 30% follow-up strike), `1.28×` enemy ATB, `18%` enemy crit, `72%` status chance, `45%` flee chance, **`2.0×` XP & Tokens**, and **+1 bonus SP per boss**.
3. **Hardcore 💀** — Hard Mode scaling + **permanent save deletion** on full party wipe (after the GTA-style `WASTED` screen).
4. **Nuzlocke ☠** — Fallen animatronics **permanently die** (`deadChars[]`); `Auto-Gift`, revives, and fountains cannot bring them back.
5. **HC+Nuzlocke 💀☠** — Hardcore + Nuzlocke combined for maximum challenge!

Each of the **50 endings** tracks a separate variant badge for each of the **5 difficulty modes** (`250` total variants).

---

## Battle System & Team Swapping
- **Active vs Wait ATB:** Active (real-time, like original FNaF World) is on by default; toggle `Wait` inside Menu (`Esc`).
- **Mid-Battle Tag Team (`Swap` / `Tab` / `Q`):** Switch between Team 1 and Team 2 with ~62–80% starting ATB.
- **Auto-Swap on Wipe:** If **Team 2 wipes** (all active allies hit `0 HP`), the battle automatically syncs the KO'd team and **swaps back to surviving Team 1** (prioritizing `activeParty` with preserved HP) instead of triggering an instant loss! `WASTED` only fires when **zero living heroes remain across both teams**. In non-Nuzlocke modes, winning a battle revives KO'd reserve teammates to `1 HP`.
- **Random Walking Chance Encounters & New Challengers:** Toggleable in Menu (`Esc`). Winning battles can trigger a full-screen `"A NEW CHALLENGER HAS ARRIVED!"` flashbang + **4.5× boosted airhorn**, leading into a boss-tier unlock duel (`20%` base odds, **`65%`** with the *Find: Heroes* chip!).
- **GTA-Style `WASTED` Screen:** Plays on full team wipe with `wasted` bass-drop SFX, grayscale zoom animation, and Hardcore save wipe if enabled.

---

## World Regions (20 Connected Zones)
1. **Fazbear Hills** *(Act I)* — Spawn, Fredbear, Lolbit Shop, **Old Man Ramble (200-line NPC)**, Clocktower, Glitch-Hopper (Spring Clock), Healing Fountain, Glitch Tree → Sub-Tunnel Alpha.
2. **Pumpkin Patch** *(Halloween)* — Active simultaneously north of Fazbear Hills; **Jack-O-King** (`Pumpkin Crown`) & Halloween recruits.
3. **Santa's Toyland** *(Christmas)* — Active simultaneously north of Fazbear Hills; **Frost-Krampus** (`Star Ornament`) & Christmas recruits.
4. **Choppy's Woods** *(Act II)* — Timberjaw (Ember Clock), Glitch Tree → Red Lake.
5. **Sub-Tunnel Alpha** — Classic green wireframe secret tunnel.
6. **Dusting Fields** — *Find: Heroes* chest `(17, 2)`, Glitch Tree → Pinwheel Circus.
7. **Frozen Cavern** — Yeti boss & Frost Clock path.
8. **Lilygear Lake** — **DeeDee's Fishing Pier** (catch the **Red Pearl**!).
9. **Pearl Grotto** — Deep aquatic cavern & boss.
10. **Red Lake** — Old Man Consequences & crimson portal shortcut.
11. **Pinwheel Funhouse** — **Cupcake Dash Arcade** cabinet.
12. **Pinwheel Circus** — **6-Round Coliseum Boss Rush**!
13. **Clockwork Maze** — Brass Clock boss.
14. **Blacktomb Yard** — Dusk Clock zone.
15. **Crypted Mausoleum** — Warden boss & eerie crypts.
16. **The Deep Mine** — **3-Beacon Seal Puzzle (`1 → 2 → 3`)**, Flipside Core portal, and Red Pearl door → Sub-Level 4.
17. **Sub-Tunnel Beta** — Deep wireframe underground sector.
18. **Geist Lair** — Geist boss arena.
19. **Sub-Level 4** *(Secret)* — Unlocked with Red Pearl; **Redbear-0** secret ending boss.
20. **Flipside Core** *(Finale)* — Malware Chica & **NULL-BEAR** final boss!

**3 Secret Glitch Tree Shortcuts:**
- Fazbear Hills → Sub-Tunnel Alpha
- Choppy's Woods → Red Lake
- Dusting Fields → Pinwheel Circus

---

## Character Skin Gacha (`Summon (G)`)
- **Costs:** `1×` Pull = **50 Faz Tokens** · `10×` Pull = **450 Faz Tokens** (10% discount).
- **Pity:** Guaranteed **Epic or Legendary** every **10 pulls**.
- **Rates & Duplicate Refunds:**
  - **Common (`55%`, `+15 T` dupe):** Sepia Retro, Mint Fresh, Bubblegum Pop, Midnight Shift
  - **Rare (`28%`, `+35 T` dupe):** Golden Chrome, Cyber Cyan, Shadow Void, Toxic Slime
  - **Epic (`13%`, `+1 Prism Shard` dupe):** Neon Synthwave, Inferno Lava, Frost Prism
  - **Legendary (`4%`, `+5 Prism Shards` dupe):** Rainbow Glitch *(animated)*, Omega Gold, Hyperflip Cosmic *(animated)*, Diamond Holo
- **Wardrobe:** Pick any hero and equip any unlocked skin (or Default). Filters & glowing auras render everywhere — overworld, battle, portraits, and roster thumbnails — and save per slot!

---

## Side Quests (`Party → Story & Logs`)
Auto-tracked — click **Claim Reward!** once completed (each also grants **`+1 Skill Point`**):
1. **Clear the Glitch Tide** *(Fredbear)* — Win **6 battles** → `120 T + Mega-Cake + 1 SP`
2. **Angler Challenge** *(DeeDee)* — Catch **3 treasures** at Lilygear Lake → `160 T + Pearl-Med Byte + 1 SP`
3. **Assemble the Stage** *(Toy Freddy)* — Unlock **12 animatronics** → `200 T + Auto-Shield Chip + 1 SP`
4. **Archive Keeper** *(Puppet)* — Decrypt **4 Memory Logs** → `220 T + Byte Turbo Chip + 1 SP`
5. **Clockwork Mastery** *(Springtrap)* — Recover **5 Core Clocks** → `260 T + Pizza: Fury Chip + 1 SP`
6. **Arena Challenger** *(Lolbit Arena)* — Clear **3 Coliseum rounds** → `320 T + Neon-Fan Byte + 1 SP`

---

## Core Endings (Highlights of All 50)
- **#1 True Ending — "Patch Applied":** Defeat `NULL-BEAR` with `3+` Memory Logs decrypted.
- **#2 Normal Ending — "Hard Reset":** Defeat `NULL-BEAR` with fewer than `3` Memory Logs.
- **#3 Secret Ending — "Sub-Level 4 (O.M.C.)":** Catch the Red Pearl at Lilygear Lake → enter Sub-Level 4 → defeat `Redbear-0`.
- **#4–#50:** Squad sets, seasonal victories, challenges, mini-game mastery, 6/6 side quests (`Errand Hero`), 6/6 Coliseum rounds, Skin/Ad/Store parody endings, Cheat Menu (`Developer Backdoor`), and **#50 True 100% — "Creator's Encore"** (8 Clocks, 8 Logs, 20 Zones, 30 Heroes).
- Every ending tracks all **5 difficulty variants** (`250` total). Check live progress anytime inside **`wiki.html`**!

---

## Developer Cheat Menu (`F9`)
Open **Menu → Cheat Menu** or press **`F9`**, then enter password: **`PASSWORD`** (all caps).
Includes instant Faz Tokens, Skill Points, unlock all 30 heroes, all 8 Clocks & Logs, Lv 30 party, ad toggle, `Play 5s Ad Now`, and instant warp to all 20 zones.

---

## Repository Structure
```text
├── index.html          # Main full-page game
├── home.html           # Home Hub (Game / Wiki / Gredex navigation)
├── wiki.html           # Complete encyclopedia + Save Slot tracker
├── gredex.html         # Simulated Tebex-style storefront
├── styles.css          # Full-page responsive UI, Skill Tree, Gacha & modal styles
├── src/
│   ├── audio.js        # Local .m4a music, 4.5× boosted airhorn & Web Audio synth fallback
│   ├── ads.js          # Auto-generated manifest of 45 spliced video ad clips
│   ├── data.js         # 30 heroes, 31 enemies/bosses, 14 chips, 11 bytes, 12 items,
│   │                   # 12 skills, 15 skins, gacha config, 6 quests, 200-line NPC dialogue
│   ├── endings.js      # 50 endings × 5 difficulty variants evaluator
│   ├── sprites.js      # 93-asset loader, bounce animation & live skin filter/aura renderer
│   ├── maps.js         # 20 interconnected 24×15 maps
│   ├── battle.js       # Active/Wait ATB engine, Hard Mode scaling, Nuzlocke, auto-swap
│   ├── ui.js           # Native <dialog> modals, Skill Tree, Skin Gacha, ads, flashbang, WASTED
│   └── game.js         # Main loop, Sprint, encounters, Challenger duels, saves (localStorage)
├── assets/
│   ├── sprites/        # 59 PNG sprites
│   ├── bg/             # 14 painted biome battle backdrops
│   ├── tiles/          # 20 overworld props/bushes/rocks
│   └── ads/            # 45 spliced .mp4 video ad clips
└── sounds/             # gameplay music.m4a, boss music.m4a, very loud airhorn.m4a
```

*(Raw un-spliced `ads/` source compilations remain ignored via `.gitignore`.)*


## AI art and lifetime completion update
- Original AI-generated art: 31 dedicated enemy/boss sprites, 16 terrain/path/water textures, 14 painted battle backdrops, and 15 skin materials. Existing player base art and game geography remain intact.
- Terrain is pre-rendered to a cached map layer; skin art is composited from the supplied hero sprite and a generated material using a bounded cache (72 variants). All 450 existing hero/skin combinations have textured previews.
- The Completion page (title menu, Party > Completion, Home and Wiki) tracks 901 unique objectives across 15 categories, combining all recorded runs while preserving individual run history. Existing save slots are imported; the archive survives save overwrites and Hardcore/Nuzlocke wipes. Previously deleted saves and cleared browser data cannot be recovered.
- Regression checks: node tests/game-smoke.cjs, node tests/scenery-smoke.cjs, node tests/completion-smoke.cjs, node tests/ad-lifecycle.test.cjs.


## Combat, crafting, and progression expansion
- Every player and enemy move uses animated combat VFX from a 16-texture generated atlas. R flees normal encounters; C (or Time Stop in the battle panel) uses the clock power once per fight.
- 48 logs in total; decode 16 to replace the ordinary final boss with the Chronarch. Original boss rematches remain available if already defeated. 28 clocks (8 boss cores required for the original portal, 20 hidden timepieces). Each grants passive HP/ATK, and the Grand Clock heals the party after collecting a clock.
- 256 equipment recipes, 8 equip slots per hero, 45 material types. Mobs drop one alloy and a 4% chance of a rare shard; bosses drop one guaranteed unique core per kill, repeat kills give no boss XP. Use Party > Backpack or Recipe Book / Forge. Each equipment piece has a forge and equip trophy.
- God has a 0.1% independent chance per gacha pull, no standard recruitment, and 15 possible skins after unlock. Gacha remains blue for 4.4 seconds before rarity reveal; no automatic spoiler toast.
- Eight extra consumables, including Nova Charge, Absolute Repair, Phoenix Core and Chronotonic.
- Gredex offers four simulated permanent account entitlements ($0.99-$7.99), applied once to each save's run. No quick-buy and no real charges. Difficulty can only be picked when starting a run.
- Art uses 16 AI item/material icons, 16 AI combat textures, and original generated God and Chronarch art. Equipment variants share base slot icon art with palette changes.
- Use the same origin/browser for all pages (recommended local server: python -m http.server 8765 --bind 127.0.0.1). Existing data from another origin and deleted old purchases cannot automatically be migrated.
- Run tests/progression-smoke.cjs and tests/progression-ui-smoke.cjs with node, in addition to existing smoke tests.

## Summoning, connected map and Gredex checkout update
- The gameplay dock has direct access to Party, Backpack, Forge, Items, Skills, Chips, Bytes, Story and Collection, with a prominent central Summon / Gacha button. G = Gacha, B = Backpack, I = Items, P = Party.
- Summons animate through gate opening, tunnel traversal, energy convergence, and signal rupture before revealing each result individually. Click a card or Next to reveal the next pull. F / Skip to New jumps to the next newly unlocked skin or character, or returns to the summon screen if none remain.
- World Map (M) shows all 20 regions as a connection diagram derived from actual map exits, clock/secret portals, and one-way glitch-tree routes. Discovered regions retain fast travel.
- Gredex is a simulated cart: quantities up to 99 for repeatable bundles, applicable once to the chosen existing save. Remove Ads remains permanent and global. Loading a slot now makes that slot the autosave and Hardcore-wipe target. Previously applied token packs remain in their saves; they are not re-granted to new runs.
- Layered attack VFX include particle trails, impact waves, beams, slashes, lightning, ice, poison clouds, healing and shield/time effects. Existing AI textures are reused with richer animation.
- New regression suite: node tests/gacha-map-store-smoke.cjs.

### Summon hub update
Independent God banner, card collection with filters and 3D card rotation, and Prism Exchange (2/5/10/25 shards for 1/2/3/4-star skins; 250 for God). Duplicate God grants 50 shards. Gredex Checkout inside the game uses the same origin as saved games, including file launches. Open the Store from the game to deliver bundles to an existing selected save.

