/* Expanded 12 Handcrafted Regions (24x15 tiles @ 40px -> 960x600 exact stage)
   Adds Sub-Tunnel Alpha, Red Lake (Flipside), Pinwheel Circus (Boss Rush Coliseum!),
   and Sub-Level 4 (explorable secret map!) with all 24 animatronics & 8 Memory Logs! */
(function () {
  window.FW2 = window.FW2 || {};

  const COLS = 24;
  const ROWS = 15;
  const TILE = 40;

  function makeGrid(fill = '.') {
    return Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => fill));
  }

  function rect(g, x, y, w, h, ch) {
    for (let r = y; r < y + h; r++) {
      for (let c = x; c < x + w; c++) {
        if (r >= 0 && r < ROWS && c >= 0 && c < COLS) g[r][c] = ch;
      }
    }
  }

  function border(g, ch = 'T') {
    rect(g, 0, 0, COLS, 1, ch);
    rect(g, 0, ROWS - 1, COLS, 1, ch);
    rect(g, 0, 0, 1, ROWS, ch);
    rect(g, COLS - 1, 0, 1, ROWS, ch);
  }

  function makeMapDef() {
    const maps = {};

    // 1. FAZBEAR HILLS (Act I — Sunny FNaF World Meadow!)
    {
      const g = makeGrid('.');
      border(g, 'T');
      rect(g, 1, 6, 23, 3, 'P');
      rect(g, 4, 0, 3, 12, 'P');
      rect(g, 17, 0, 3, 12, 'P');
      rect(g, 9, 10, 4, 3, 'W');
      rect(g, 10, 2, 3, 2, 'T');
      rect(g, 15, 10, 1, 2, 'T');
      rect(g, 23, 6, 1, 3, 'P');
      maps.hills = {
        id: 'hills', name: 'Fazbear Hills', act: 'Act I', music: 'hills',
        biome: 'hills', grid: g,
        bg: '#48b04a', path: '#ebd08c', wall: '#1f7a30', water: '#36b5f5', accent: '#8cff75',
        exits: [
          { x: 4, y: 0, w: 3, h: 1, to: 'halloween', tx: 12, ty: 12, label: '↑ Pumpkin Patch' },
          { x: 17, y: 0, w: 3, h: 1, to: 'christmas', tx: 12, ty: 12, label: "↑ Santa's Toyland" },
          { x: 23, y: 6, w: 1, h: 3, to: 'woods', tx: 2, ty: 7, label: "Choppy's Woods →" }
        ],
        warpPos: { x: 4, y: 7 },
        fountains: [{ x: 5, y: 11 }],
        npcs: [
          { id: 'fredbear', name: 'Fredbear', sprite: 'fredbear', x: 5, y: 5, kind: 'fredbear' },
          { id: 'npc_ramble', name: 'Old Man Ramble', sprite: 'omc', x: 8, y: 9, kind: 'ramble' },
          { id: 'lolbit_hills', name: 'Lolbit', sprite: 'lolbit', x: 8, y: 4, kind: 'shop' },
          { id: 'recruit_tb', name: 'Toy Bonnie', sprite: 'toy_bonnie', x: 14, y: 3, kind: 'recruit', charId: 'toy_bonnie' },
          { id: 'recruit_tf', name: 'Toy Freddy', sprite: 'toy_freddy', x: 18, y: 2, kind: 'recruit', charId: 'toy_freddy' }
        ],
        chests: [
          { id: 'c_hills_1', x: 2, y: 11, reward: { tokens: 50, chip: 'quick_start', items: { pizza: 2 } }, label: 'Quick-Start Chip + 50T + 2 Pizza' },
          { id: 'c_hills_2', x: 15, y: 12, reward: { tokens: 40, items: { cupcake_box: 1 } }, label: '40T + Cupcake Box' }
        ],
        logs: [{ id: 'log1', x: 2, y: 2 }],
        enemies: [
          { id: 'e_h1', x: 11, y: 7, group: ['gear_rat', 'mechrab'], patrol: { ax: 9, bx: 14, speed: 1.5 } },
          { id: 'e_h2', x: 18, y: 4, group: ['gear_rat', 'chopper_bot'], patrol: { ax: 16, bx: 21, speed: 1.4 } }
        ],
        bosses: [
          { id: 'boss_hopper', enemyId: 'boss_hopper', group: ['boss_hopper'], name: 'Glitch-Hopper', x: 20, y: 11, sprite: 'boss_hopper', clock: 'spring' }
        ]
      };
    }

    // 2. CHOPPY'S WOODS (Act II-A)
    {
      const g = makeGrid('.');
      border(g, 'T');
      rect(g, 0, 6, 24, 3, 'P');
      rect(g, 11, 0, 3, 15, 'P');
      rect(g, 5, 2, 2, 3, 'T');
      rect(g, 16, 2, 2, 3, 'T');
      rect(g, 4, 10, 3, 2, 'T');
      rect(g, 17, 10, 3, 2, 'T');
      maps.woods = {
        id: 'woods', name: "Choppy's Woods", act: 'Act II', music: 'woods',
        biome: 'woods', grid: g,
        bg: '#2c693a', path: '#b08e5a', wall: '#143d20', water: '#2a78a8', accent: '#7ce089',
        exits: [
          { x: 0, y: 6, w: 1, h: 3, to: 'hills', tx: 21, ty: 7, label: '← Fazbear Hills' },
          { x: 23, y: 6, w: 1, h: 3, to: 'dusting', tx: 2, ty: 7, label: 'Dusting Fields →' },
          { x: 11, y: 0, w: 3, h: 1, to: 'subtunnel', tx: 12, ty: 12, label: '↑ Sub-Tunnel Alpha' },
          { x: 11, y: 14, w: 3, h: 1, to: 'lake', tx: 12, ty: 2, label: '↓ Lilygear Lake' }
        ],
        warpPos: { x: 12, y: 7 },
        fountains: [],
        npcs: [
          { id: 'recruit_foxy', name: 'Foxy', sprite: 'foxy', x: 8, y: 3, kind: 'recruit', charId: 'foxy' },
          { id: 'recruit_tc', name: 'Toy Chica', sprite: 'toy_chica', x: 3, y: 10, kind: 'recruit', charId: 'toy_chica' },
          { id: 'recruit_mangle', name: 'Mangle', sprite: 'mangle', x: 20, y: 12, kind: 'recruit', charId: 'mangle' }
        ],
        chests: [
          { id: 'c_woods_1', x: 2, y: 12, reward: { tokens: 70, chip: 'endo_armor', items: { cupcake_box: 1 } }, label: 'Endo Armor Chip + 70T + Cupcake Box' }
        ],
        logs: [{ id: 'log2', x: 2, y: 2 }],
        enemies: [
          { id: 'e_w1', x: 7, y: 7, group: ['chopper_bot', 'mechrab'], patrol: { ax: 4, bx: 10, speed: 1.6 } },
          { id: 'e_w2', x: 16, y: 7, group: ['chopper_bot', 'chopper_bot'], patrol: { ax: 14, bx: 20, speed: 1.7 } }
        ],
        bosses: [
          { id: 'boss_timber', enemyId: 'boss_timber', group: ['boss_timber'], name: 'Timberjaw', x: 20, y: 3, sprite: 'boss_timber', clock: 'ember' }
        ]
      };
    }

    // 3. SUB-TUNNEL ALPHA (NEW! Classic green-wireframe FNaF World Sub-Tunnel!)
    {
      const g = makeGrid('.');
      border(g, 'R');
      rect(g, 11, 6, 3, 9, 'P');
      rect(g, 3, 6, 18, 3, 'P');
      rect(g, 5, 2, 2, 2, 'R');
      rect(g, 17, 2, 2, 2, 'R');
      maps.subtunnel = {
        id: 'subtunnel', name: 'Sub-Tunnel Alpha', act: 'Side Zone', music: 'flipside',
        biome: 'subtunnel', grid: g,
        bg: '#081f12', path: '#124a28', wall: '#05120a', water: '#22ff88', accent: '#33ff88',
        exits: [
          { x: 11, y: 14, w: 3, h: 1, to: 'woods', tx: 12, ty: 2, label: "↓ Choppy's Woods" }
        ],
        warpPos: { x: 12, y: 7 },
        fountains: [{ x: 12, y: 11 }],
        npcs: [
          { id: 'recruit_wb', name: 'W. Bonnie', sprite: 'withered_bonnie', x: 3, y: 3, kind: 'recruit', charId: 'withered_bonnie' },
          { id: 'recruit_bb', name: 'Balloon Boy', sprite: 'balloon_boy', x: 21, y: 12, kind: 'recruit', charId: 'balloon_boy' }
        ],
        chests: [
          { id: 'c_sub_1', x: 2, y: 12, reward: { tokens: 120, chip: 'auto_shield', byte: 'mega_bee' }, label: 'Auto-Shield + Wasp-Swarm Byte + 120T' }
        ],
        logs: [{ id: 'log6', x: 21, y: 2 }],
        enemies: [
          { id: 'e_st1', x: 7, y: 7, group: ['sub_bug', 'sub_bug'], patrol: { ax: 4, bx: 10, speed: 1.8 } },
          { id: 'e_st2', x: 17, y: 7, group: ['sub_bug', 'gold_endo'], patrol: { ax: 14, bx: 19, speed: 1.7 } }
        ],
        bosses: [
          { id: 'boss_mad_endo', enemyId: 'boss_mad_endo', group: ['boss_mad_endo'], name: 'Mad Endo', x: 12, y: 2, sprite: 'boss_mad_endo' }
        ]
      };
    }

    // 4. DUSTING FIELDS (Act II-B)
    {
      const g = makeGrid('.');
      border(g, 'R');
      rect(g, 0, 6, 19, 3, 'P');
      rect(g, 11, 6, 3, 9, 'P');
      rect(g, 19, 6, 5, 3, 'P');
      rect(g, 6, 10, 4, 2, 'W');
      rect(g, 16, 10, 4, 2, 'R');
      rect(g, 6, 2, 3, 2, 'R');
      maps.dusting = {
        id: 'dusting', name: 'Dusting Fields', act: 'Act II', music: 'woods',
        biome: 'dusting', grid: g,
        bg: '#96bad9', path: '#e8f3fc', wall: '#4d6f8f', water: '#4ca6e8', accent: '#b8f5ff',
        exits: [
          { x: 0, y: 6, w: 1, h: 3, to: 'woods', tx: 21, ty: 7, label: "← Choppy's Woods" },
          { x: 23, y: 6, w: 1, h: 3, to: 'frozencavern', tx: 2, ty: 7, label: 'Frozen Cavern →' },
          { x: 11, y: 14, w: 3, h: 1, to: 'funhouse', tx: 12, ty: 2, label: '↓ Pinwheel Funhouse' }
        ],
        warpPos: { x: 4, y: 7 },
        fountains: [{ x: 3, y: 11 }],
        npcs: [
          { id: 'recruit_springtrap', name: 'Springtrap', sprite: 'springtrap', x: 3, y: 3, kind: 'recruit', charId: 'springtrap' },
          { id: 'recruit_wf', name: 'W. Foxy', sprite: 'withered_foxy', x: 10, y: 11, kind: 'recruit', charId: 'withered_foxy' }
        ],
        chests: [
          { id: 'c_dust_1', x: 21, y: 12, reward: { tokens: 90, byte: 'frost_orb', items: { pizza: 2 } }, label: 'Frost-Orb Byte + 90T + 2 Pizza' },
          { id: 'c_dust_2', x: 17, y: 2, reward: { tokens: 75, chip: 'find_chars' }, label: 'Find: Heroes Chip + 75T' }
        ],
        logs: [{ id: 'log3', x: 14, y: 2 }],
        enemies: [
          { id: 'e_d1', x: 8, y: 7, group: ['snow_cone', 'quarry_crab'], patrol: { ax: 5, bx: 11, speed: 1.7 } },
          { id: 'e_d2', x: 12, y: 11, group: ['snow_cone', 'snow_cone'], patrol: { ax: 11, bx: 14, speed: 1.5 } }
        ],
        bosses: [
          { id: 'boss_frost', enemyId: 'boss_frost', group: ['boss_frost'], name: 'Frostbite-Bot', x: 20, y: 4, sprite: 'boss_frost', clock: 'frost' }
        ]
      };
    }

    // 5. LILYGEAR LAKE (Act III-A)
    {
      const g = makeGrid('W');
      rect(g, 1, 1, 22, 13, 'W');
      rect(g, 8, 2, 12, 11, '.');
      rect(g, 11, 0, 3, 15, 'P');
      rect(g, 8, 6, 16, 3, 'P');
      rect(g, 0, 6, 9, 3, 'P');
      rect(g, 2, 2, 4, 4, 'P');
      rect(g, 3, 5, 2, 1, 'P');
      rect(g, 2, 10, 5, 3, '.');
      rect(g, 6, 11, 3, 2, 'P');
      rect(g, 16, 2, 3, 4, 'P');
      rect(g, 16, 12, 3, 3, 'P');
      rect(g, 0, 0, 24, 1, 'T');
      rect(g, 11, 0, 3, 1, 'P');
      rect(g, 0, 14, 24, 1, 'T');
      rect(g, 11, 14, 3, 1, 'P');
      rect(g, 16, 14, 3, 1, 'P');
      rect(g, 0, 0, 1, 15, 'T');
      rect(g, 0, 6, 1, 3, 'P');
      rect(g, 23, 0, 1, 15, 'T');
      rect(g, 23, 6, 1, 3, 'P');

      maps.lake = {
        id: 'lake', name: 'Lilygear Lake', act: 'Act III', music: 'lake',
        biome: 'lake', grid: g,
        bg: '#389675', path: '#c9975d', wall: '#194d3e', water: '#2b86bf', accent: '#7affd4',
        exits: [
          { x: 11, y: 0, w: 3, h: 1, to: 'woods', tx: 12, ty: 12, label: "↑ Choppy's Woods" },
          { x: 0, y: 6, w: 1, h: 3, to: 'redlake', tx: 21, ty: 7, label: '← Red Lake' },
          { x: 23, y: 6, w: 1, h: 3, to: 'funhouse', tx: 2, ty: 7, label: 'Pinwheel Funhouse →' },
          { x: 11, y: 14, w: 3, h: 1, to: 'yard', tx: 12, ty: 2, label: '↓ Blacktomb Yard' },
          { x: 16, y: 14, w: 3, h: 1, to: 'pearlgrotto', tx: 12, ty: 2, label: '↓ Pearl Grotto' }
        ],
        warpPos: { x: 12, y: 7 },
        fountains: [{ x: 15, y: 11 }],
        npcs: [
          { id: 'deedee', name: 'DeeDee', sprite: 'deedee', x: 17, y: 3, kind: 'fishing' },
          { id: 'omc', name: 'Old Man Consequences', sprite: 'omc', x: 3, y: 3, kind: 'omc' },
          { id: 'recruit_gf', name: 'Gold Freddy', sprite: 'golden_freddy', x: 3, y: 11, kind: 'recruit', charId: 'golden_freddy' }
        ],
        chests: [
          { id: 'c_lake_1', x: 18, y: 11, reward: { tokens: 100, items: { cupcake_box: 2, glitch_tonic: 1 } }, label: '100T + 2 Cupcake Box + Glitch Tonic' }
        ],
        logs: [],
        enemies: [
          { id: 'e_l1', x: 16, y: 7, group: ['lily_frog', 'lily_frog'], patrol: { ax: 14, bx: 20, speed: 1.7 } }
        ],
        bosses: []
      };
    }

    // 6. RED LAKE (NEW! Haunting O.M.C. Crimson Shore!)
    {
      const g = makeGrid('W');
      rect(g, 2, 2, 20, 11, '.');
      rect(g, 4, 6, 20, 3, 'P');
      rect(g, 5, 3, 5, 2, 'W');
      rect(g, 5, 10, 5, 2, 'W');
      rect(g, 0, 0, 24, 1, 'R');
      rect(g, 0, 14, 24, 1, 'R');
      rect(g, 0, 0, 1, 15, 'R');
      rect(g, 23, 0, 1, 15, 'R');
      rect(g, 23, 6, 1, 3, 'P');
      maps.redlake = {
        id: 'redlake', name: 'Red Lake', act: 'Secret', music: 'lake',
        biome: 'redlake', grid: g,
        bg: '#420a14', path: '#7a1929', wall: '#210308', water: '#c91c34', accent: '#ff5b6e',
        exits: [
          { x: 23, y: 6, w: 1, h: 3, to: 'lake', tx: 2, ty: 7, label: 'Lilygear Lake →' }
        ],
        warpPos: { x: 19, y: 7 },
        fountains: [{ x: 17, y: 4 }],
        npcs: [
          { id: 'recruit_pf', name: 'P. Freddy', sprite: 'phantom_freddy', x: 3, y: 3, kind: 'recruit', charId: 'phantom_freddy' },
          { id: 'recruit_pm', name: 'P. Mangle', sprite: 'phantom_mangle', x: 3, y: 11, kind: 'recruit', charId: 'phantom_mangle' }
        ],
        chests: [
          { id: 'c_red_1', x: 12, y: 2, reward: { tokens: 180, byte: 'boss_drain', chip: 'pizza_fury' }, label: 'Drain-Byte + Pizza: Fury + 180T' }
        ],
        logs: [{ id: 'log8', x: 12, y: 12 }],
        enemies: [
          { id: 'e_rl1', x: 11, y: 7, group: ['red_shade', 'tomb_ghost'], patrol: { ax: 7, bx: 15, speed: 1.9 } }
        ],
        bosses: []
      };
    }

    // 7. PINWHEEL FUNHOUSE (Act III-B)
    {
      const g = makeGrid('.');
      border(g, 'R');
      rect(g, 0, 6, 24, 3, 'P');
      rect(g, 11, 0, 3, 15, 'P');
      rect(g, 4, 3, 3, 2, 'R');
      rect(g, 17, 3, 3, 2, 'R');
      rect(g, 4, 10, 3, 2, 'R');
      maps.funhouse = {
        id: 'funhouse', name: 'Pinwheel Funhouse', act: 'Act III', music: 'circus',
        biome: 'funhouse', grid: g,
        bg: '#55318a', path: '#ff8cc6', wall: '#281642', water: '#5be0ff', accent: '#ffd45c',
        exits: [
          { x: 11, y: 0, w: 3, h: 1, to: 'dusting', tx: 12, ty: 12, label: '↑ Dusting Fields' },
          { x: 0, y: 6, w: 1, h: 3, to: 'lake', tx: 21, ty: 7, label: '← Lilygear Lake' },
          { x: 23, y: 6, w: 1, h: 3, to: 'circus', tx: 2, ty: 7, label: 'Pinwheel Circus →' },
          { x: 11, y: 14, w: 3, h: 1, to: 'mine', tx: 12, ty: 2, label: '↓ The Deep Mine' }
        ],
        warpPos: { x: 12, y: 7 },
        fountains: [{ x: 9, y: 12 }],
        npcs: [
          { id: 'lolbit_fun', name: 'Lolbit', sprite: 'lolbit', x: 8, y: 4, kind: 'shop' },
          { id: 'recruit_puppet', name: 'Puppet', sprite: 'puppet', x: 2, y: 3, kind: 'recruit', charId: 'puppet' },
          { id: 'recruit_baby', name: 'Circus Baby', sprite: 'circus_baby', x: 2, y: 12, kind: 'recruit', charId: 'circus_baby' }
        ],
        chests: [
          { id: 'c_fun_1', x: 21, y: 2, reward: { tokens: 125, chip: 'hyper_core', items: { faz_revive: 1 } }, label: 'Hyper-Core Chip + 125T + Faz-Revive' }
        ],
        logs: [{ id: 'log4', x: 21, y: 12 }],
        enemies: [
          { id: 'e_f1', x: 7, y: 7, group: ['ballboy', 'lily_frog'], patrol: { ax: 3, bx: 10, speed: 1.9 } },
          { id: 'e_f2', x: 17, y: 7, group: ['ballboy', 'ballboy'], patrol: { ax: 14, bx: 19, speed: 1.8 } }
        ],
        bosses: [
          { id: 'boss_pork', enemyId: 'boss_pork', group: ['boss_pork'], name: 'Porkpatch', x: 20, y: 7, sprite: 'boss_pork', clock: 'neon' }
        ]
      };
    }

    // 8. PINWHEEL CIRCUS (NEW! Bubba + Boss Rush Coliseum Arena!)
    {
      const g = makeGrid('.');
      border(g, 'R');
      rect(g, 0, 6, 22, 3, 'P');
      rect(g, 9, 2, 6, 13, 'P');
      rect(g, 11, 14, 3, 1, 'P');
      rect(g, 4, 3, 2, 2, 'R');
      rect(g, 18, 10, 2, 2, 'R');
      maps.circus = {
        id: 'circus', name: 'Pinwheel Circus', act: 'Arena', music: 'circus',
        biome: 'circus', grid: g,
        bg: '#3b195c', path: '#ffd45c', wall: '#1f0b33', water: '#ff6fb5', accent: '#5be0ff',
        exits: [
          { x: 0, y: 6, w: 1, h: 3, to: 'funhouse', tx: 21, ty: 7, label: '← Pinwheel Funhouse' },
          { x: 11, y: 14, w: 3, h: 1, to: 'clockmaze', tx: 12, ty: 2, label: '↓ Clockwork Maze' }
        ],
        warpPos: { x: 4, y: 7 },
        fountains: [{ x: 12, y: 12 }],
        npcs: [
          { id: 'coliseum_host', name: 'Lolbit Arena', sprite: 'lolbit', x: 12, y: 4, kind: 'coliseum' },
          { id: 'recruit_ff', name: 'Funtime Foxy', sprite: 'funtime_foxy', x: 20, y: 3, kind: 'recruit', charId: 'funtime_foxy' }
        ],
        chests: [
          { id: 'c_circ_1', x: 2, y: 12, reward: { tokens: 175, byte: 'mega_med', items: { mega_cake: 1 } }, label: 'Pearl-Med Byte + Mega-Cake + 175T' }
        ],
        logs: [{ id: 'log7', x: 2, y: 2 }],
        enemies: [
          { id: 'e_cir1', x: 7, y: 7, group: ['ballboy', 'gold_endo'], patrol: { ax: 5, bx: 10, speed: 2.0 } }
        ],
        bosses: [
          { id: 'boss_buba', enemyId: 'boss_buba', group: ['boss_buba'], name: 'Bubba', x: 18, y: 7, sprite: 'boss_buba' }
        ]
      };
    }

    // 9. BLACKTOMB YARD (Act IV-A)
    {
      const g = makeGrid('.');
      border(g, 'R');
      rect(g, 11, 0, 3, 9, 'P');
      rect(g, 0, 6, 24, 3, 'P');
      rect(g, 3, 3, 3, 2, 'R');
      rect(g, 5, 10, 4, 2, 'R');
      rect(g, 16, 10, 2, 2, 'W');
      maps.yard = {
        id: 'yard', name: 'Blacktomb Yard', act: 'Act IV', music: 'woods',
        biome: 'yard', grid: g,
        bg: '#2c223f', path: '#6a5b82', wall: '#171124', water: '#4a2b6e', accent: '#b87cff',
        exits: [
          { x: 11, y: 0, w: 3, h: 1, to: 'lake', tx: 12, ty: 12, label: '↑ Lilygear Lake' },
          { x: 0, y: 6, w: 1, h: 3, to: 'mausoleum', tx: 21, ty: 7, label: '← Crypted Mausoleum' },
          { x: 23, y: 6, w: 1, h: 3, to: 'mine', tx: 2, ty: 7, label: 'The Deep Mine →' }
        ],
        warpPos: { x: 12, y: 7 },
        fountains: [{ x: 15, y: 4 }],
        npcs: [
          { id: 'recruit_nf', name: 'N. Freddy', sprite: 'nightmare_freddy', x: 3, y: 12, kind: 'recruit', charId: 'nightmare_freddy' },
          { id: 'recruit_nb', name: 'N. Bonnie', sprite: 'nightmare_bonnie', x: 20, y: 12, kind: 'recruit', charId: 'nightmare_bonnie' }
        ],
        chests: [
          { id: 'c_yard_1', x: 2, y: 2, reward: { tokens: 150, chip: 'auto_gift', items: { faz_revive: 2 } }, label: 'Auto-Gift Chip + 150T + 2 Faz-Revive' }
        ],
        logs: [{ id: 'log5', x: 21, y: 2 }],
        enemies: [
          { id: 'e_y1', x: 7, y: 7, group: ['tomb_ghost', 'ballboy'], patrol: { ax: 3, bx: 10, speed: 1.9 } },
          { id: 'e_y2', x: 18, y: 7, group: ['tomb_ghost', 'tomb_ghost'], patrol: { ax: 14, bx: 21, speed: 1.8 } }
        ],
        bosses: []
      };
    }

    // 10. THE DEEP MINE (Act IV-B + 3-Beacon Seal + Portals)
    {
      const g = makeGrid('.');
      border(g, 'R');
      rect(g, 0, 6, 23, 3, 'P');
      rect(g, 11, 0, 3, 15, 'P');
      rect(g, 5, 3, 3, 2, 'R');
      rect(g, 16, 10, 3, 2, 'R');
      maps.mine = {
        id: 'mine', name: 'The Deep Mine', act: 'Act IV', music: 'flipside',
        biome: 'mine', grid: g,
        bg: '#1c243a', path: '#4a5d82', wall: '#0f1424', water: '#5be0ff', accent: '#5be0ff',
        exits: [
          { x: 11, y: 0, w: 3, h: 1, to: 'funhouse', tx: 12, ty: 12, label: '↑ Pinwheel Funhouse' },
          { x: 0, y: 6, w: 1, h: 3, to: 'yard', tx: 21, ty: 7, label: '← Blacktomb Yard' },
          { x: 11, y: 14, w: 3, h: 1, to: 'subtunnel_b', tx: 12, ty: 2, label: '↓ Sub-Tunnel Beta' }
        ],
        warpPos: { x: 12, y: 7 },
        fountains: [{ x: 3, y: 3 }],
        npcs: [
          { id: 'recruit_sb', name: 'Shadow Bonnie', sprite: 'shadow_bonnie', x: 16, y: 3, kind: 'recruit', charId: 'shadow_bonnie' },
          { id: 'recruit_enn', name: 'Ennard', sprite: 'ennard', x: 10, y: 3, kind: 'recruit', charId: 'ennard' }
        ],
        chests: [
          { id: 'c_mine_1', x: 2, y: 12, reward: { tokens: 170, byte: 'reaper_byte', items: { cupcake_box: 2 } }, label: 'Reaper-Byte + 170T + 2 Cupcake Box' },
          { id: 'c_mine_2', x: 18, y: 2, reward: { tokens: 130, chip: 'freddle_boost' }, label: 'Byte Turbo Chip + 130T' }
        ],
        logs: [],
        beacons: [
          { id: 1, x: 5, y: 11, color: '#5be0ff', label: '1' },
          { id: 2, x: 12, y: 12, color: '#ffd45c', label: '2' },
          { id: 3, x: 19, y: 12, color: '#ff6fb5', label: '3' }
        ],
        portals: [
          { id: 'portal_flipside', x: 21, y: 3, to: 'flipside', tx: 2, ty: 7, reqClocks: 8, color: '#5be0ff', label: 'Flipside Core (8 Clocks)' },
          { id: 'portal_secret', x: 21, y: 12, to: 'sublevel4', tx: 3, ty: 7, secret: true, reqItem: 'red_pearl', color: '#ff3b5c', label: 'Sub-Level 4 (Red Pearl)' }
        ],
        enemies: [
          { id: 'e_m1', x: 7, y: 7, group: ['mine_endo', 'tomb_ghost'], patrol: { ax: 3, bx: 10, speed: 1.9 } },
          { id: 'e_m2', x: 16, y: 7, group: ['mine_endo', 'mine_endo'], patrol: { ax: 14, bx: 18, speed: 1.8 } }
        ],
        bosses: [
          { id: 'boss_dread', enemyId: 'boss_dread', group: ['boss_dread'], name: 'Dread-Endo', x: 20, y: 7, sprite: 'boss_dread', clock: 'hollow', requiresBeacons: true }
        ]
      };
    }

    // 11. SUB-LEVEL 4 (NEW! Playable Secret O.M.C. Final Area!)
    {
      const g = makeGrid('.');
      border(g, 'R');
      rect(g, 0, 6, 22, 3, 'P');
      rect(g, 15, 3, 5, 2, 'W');
      rect(g, 15, 10, 5, 2, 'W');
      maps.sublevel4 = {
        id: 'sublevel4', name: 'Sub-Level 4', act: 'Secret Finale', music: 'flipside',
        biome: 'redlake', grid: g,
        bg: '#2b060d', path: '#5c1120', wall: '#140205', water: '#d91e36', accent: '#ff5b6e',
        exits: [
          { x: 0, y: 6, w: 1, h: 3, to: 'mine', tx: 19, ty: 12, label: '← The Deep Mine' }
        ],
        warpPos: { x: 3, y: 7 },
        fountains: [{ x: 5, y: 4 }],
        npcs: [
          { id: 'recruit_nm', name: 'Nightmare', sprite: 'nightmare', x: 9, y: 3, kind: 'recruit', charId: 'nightmare' },
          { id: 'omc_s4', name: 'O.M.C.', sprite: 'omc', x: 21, y: 4, kind: 'omc' }
        ],
        chests: [
          { id: 'c_s4_1', x: 5, y: 11, reward: { tokens: 300, chip: 'auto_mimic', byte: 'rainbow_fan', items: { mega_cake: 2 } }, label: 'Auto-Mimic + Neon-Fan Byte + 2 Mega-Cake' }
        ],
        logs: [],
        enemies: [
          { id: 'e_s4', x: 11, y: 7, group: ['red_shade', 'red_shade'], patrol: { ax: 8, bx: 14, speed: 2.0 } }
        ],
        bosses: [
          { id: 'boss_redbear', enemyId: 'boss_redbear', group: ['boss_redbear'], name: 'Redbear-0', x: 19, y: 7, sprite: 'boss_redbear', secretBoss: true }
        ]
      };
    }

    // 12. FLIPSIDE CORE (Act V Finale)
    {
      const g = makeGrid('.');
      border(g, 'R');
      rect(g, 0, 6, 23, 3, 'P');
      rect(g, 16, 4, 6, 7, 'P');
      rect(g, 7, 2, 3, 2, 'R');
      rect(g, 7, 11, 3, 2, 'R');
      maps.flipside = {
        id: 'flipside', name: 'Flipside Core', act: 'Act V', music: 'flipside',
        biome: 'flipside', grid: g,
        bg: '#100c20', path: '#2e1f4d', wall: '#090612', water: '#ff3b6b', accent: '#5be0ff',
        exits: [
          { x: 0, y: 6, w: 1, h: 3, to: 'mine', tx: 20, ty: 4, label: '← The Deep Mine' }
        ],
        warpPos: { x: 3, y: 7 },
        fountains: [{ x: 4, y: 4 }],
        npcs: [
          { id: 'recruit_nfb', name: 'N. Fredbear', sprite: 'nightmare_fredbear', x: 4, y: 11, kind: 'recruit', charId: 'nightmare_fredbear' }
        ],
        chests: [
          { id: 'c_flip_1', x: 3, y: 11, reward: { tokens: 260, chip: 'glitch_guard', byte: 'ufo_laser', items: { faz_revive: 3, mega_cake: 2 } }, label: 'Glitch Guard + UFO-Laser + Supplies' },
          { id: 'c_flip_2', x: 12, y: 2, reward: { tokens: 180, chip: 'cursed_power' }, label: 'Curse: Power Chip + 180T' }
        ],
        logs: [],
        enemies: [
          { id: 'e_fl1', x: 7, y: 7, group: ['pixel_wisp', 'pixel_wisp'], patrol: { ax: 6, bx: 9, speed: 2.0 } }
        ],
        bosses: [
          { id: 'boss_malware', enemyId: 'boss_malware', group: ['boss_malware'], name: 'Malware Chica', x: 12, y: 7, sprite: 'boss_malware' },
          { id: 'boss_nullbear', enemyId: 'boss_nullbear', group: ['boss_nullbear'], name: 'NULL-BEAR', x: 19, y: 7, sprite: 'boss_nullbear', finalBoss: true }
        ]
      };
    }

    // 13. FROZEN CAVERN (NEW! Optional ice dungeon + Frost-Titan!)
    {
      const g = makeGrid('.');
      border(g, 'R');
      rect(g, 0, 6, 22, 3, 'P');
      rect(g, 8, 3, 3, 2, 'W');
      rect(g, 13, 10, 4, 2, 'W');
      maps.frozencavern = {
        id: 'frozencavern', name: 'Frozen Cavern', act: 'Side Dungeon', music: 'woods',
        biome: 'dusting', grid: g,
        bg: '#5d8ab0', path: '#cde7fa', wall: '#284a69', water: '#5be0ff', accent: '#c9f4ff',
        exits: [{ x: 0, y: 6, w: 1, h: 3, to: 'dusting', tx: 21, ty: 7, label: '← Dusting Fields' }],
        warpPos: { x: 4, y: 7 },
        fountains: [{ x: 3, y: 3 }],
        npcs: [],
        chests: [{ id: 'c_froz_1', x: 21, y: 2, reward: { tokens: 160, byte: 'mega_bee', items: { shield_shake: 2 } }, label: 'Wasp-Swarm + 2 Iron Shake + 160T' }],
        logs: [],
        enemies: [
          { id: 'e_fc1', x: 9, y: 7, group: ['snow_cone', 'quarry_crab', 'snow_cone'], patrol: { ax: 5, bx: 12, speed: 1.8 } }
        ],
        bosses: [
          { id: 'boss_yeti', enemyId: 'boss_yeti', group: ['boss_yeti'], name: 'Frost-Titan', x: 19, y: 7, sprite: 'boss_yeti' }
        ]
      };
    }

    // 14. PEARL GROTTO (NEW! Underwater grotto beneath Lilygear Lake!)
    {
      const g = makeGrid('.');
      border(g, 'W');
      rect(g, 11, 0, 3, 13, 'P');
      rect(g, 4, 6, 16, 3, 'P');
      maps.pearlgrotto = {
        id: 'pearlgrotto', name: 'Pearl Grotto', act: 'Side Dungeon', music: 'lake',
        biome: 'lake', grid: g,
        bg: '#1c6e78', path: '#48b8a8', wall: '#0c3b4a', water: '#2b95c9', accent: '#7affd4',
        exits: [{ x: 11, y: 0, w: 3, h: 1, to: 'lake', tx: 17, ty: 12, label: '↑ Lilygear Lake' }],
        warpPos: { x: 12, y: 7 },
        fountains: [{ x: 4, y: 3 }],
        npcs: [],
        chests: [{ id: 'c_pg_1', x: 20, y: 12, reward: { tokens: 190, items: { mega_cake: 2, faz_revive: 2 } }, label: '2 Mega-Cake + 2 Faz-Revive + 190T' }],
        logs: [],
        enemies: [
          { id: 'e_pg1', x: 7, y: 7, group: ['lily_frog', 'quarry_crab', 'lily_frog'], patrol: { ax: 5, bx: 10, speed: 1.9 } }
        ],
        bosses: [
          { id: 'boss_pearl', enemyId: 'boss_pearl', group: ['boss_pearl'], name: 'Abyssal Sentinel', x: 19, y: 7, sprite: 'boss_pearl' }
        ]
      };
    }

    // 15. CLOCKWORK MAZE (NEW! Guards Clock #5: Brass Clock!)
    {
      const g = makeGrid('.');
      border(g, 'R');
      rect(g, 11, 0, 3, 14, 'P');
      rect(g, 3, 6, 18, 3, 'P');
      rect(g, 5, 3, 3, 2, 'R');
      rect(g, 16, 3, 3, 2, 'R');
      rect(g, 5, 10, 3, 2, 'R');
      rect(g, 16, 10, 3, 2, 'R');
      maps.clockmaze = {
        id: 'clockmaze', name: 'Clockwork Maze', act: 'Act III-C', music: 'circus',
        biome: 'circus', grid: g,
        bg: '#402c16', path: '#cfa655', wall: '#211508', water: '#ffd45c', accent: '#ffe994',
        exits: [{ x: 11, y: 0, w: 3, h: 1, to: 'circus', tx: 12, ty: 12, label: '↑ Pinwheel Circus' }],
        warpPos: { x: 12, y: 7 },
        fountains: [{ x: 12, y: 12 }],
        npcs: [],
        chests: [{ id: 'c_cm_1', x: 2, y: 2, reward: { tokens: 210, chip: 'pizza_fury', items: { glitch_tonic: 2 } }, label: 'Pizza: Fury + 2 Glitch Tonic + 210T' }],
        logs: [],
        enemies: [
          { id: 'e_cm1', x: 7, y: 7, group: ['gear_rat', 'chopper_bot', 'gold_endo'], patrol: { ax: 4, bx: 10, speed: 1.9 } },
          { id: 'e_cm2', x: 17, y: 7, group: ['mine_endo', 'ballboy'], patrol: { ax: 14, bx: 19, speed: 1.9 } }
        ],
        bosses: [
          { id: 'boss_cog', enemyId: 'boss_cog', group: ['boss_cog'], name: 'Cog-Golem', x: 20, y: 12, sprite: 'boss_cog', clock: 'brass' }
        ]
      };
    }

    // 16. CRYPTED MAUSOLEUM (NEW! Guards Clock #6: Dusk Clock!)
    {
      const g = makeGrid('.');
      border(g, 'R');
      rect(g, 2, 6, 22, 3, 'P');
      rect(g, 6, 2, 2, 3, 'R');
      rect(g, 6, 10, 2, 3, 'R');
      rect(g, 15, 2, 2, 3, 'R');
      rect(g, 15, 10, 2, 3, 'R');
      maps.mausoleum = {
        id: 'mausoleum', name: 'Crypted Mausoleum', act: 'Act IV-A', music: 'woods',
        biome: 'yard', grid: g,
        bg: '#231736', path: '#5c4978', wall: '#10091c', water: '#9d63ff', accent: '#c9a6ff',
        exits: [{ x: 23, y: 6, w: 1, h: 3, to: 'yard', tx: 2, ty: 7, label: 'Blacktomb Yard →' }],
        warpPos: { x: 19, y: 7 },
        fountains: [{ x: 19, y: 4 }],
        npcs: [],
        chests: [{ id: 'c_ms_1', x: 2, y: 12, reward: { tokens: 220, byte: 'boss_drain', items: { faz_revive: 2 } }, label: 'Drain-Byte + 2 Faz-Revive + 220T' }],
        logs: [],
        enemies: [
          { id: 'e_ms1', x: 10, y: 7, group: ['tomb_ghost', 'tomb_ghost', 'mine_endo'], patrol: { ax: 8, bx: 14, speed: 2.0 } }
        ],
        bosses: [
          { id: 'boss_warden', enemyId: 'boss_warden', group: ['boss_warden'], name: 'Tomb-Warden', x: 3, y: 7, sprite: 'boss_warden', clock: 'dusk' }
        ]
      };
    }

    // 17. SUB-TUNNEL BETA (NEW! Connects Deep Mine -> Geist Lair!)
    {
      const g = makeGrid('.');
      border(g, 'R');
      rect(g, 11, 0, 3, 15, 'P');
      rect(g, 4, 6, 16, 3, 'P');
      maps.subtunnel_b = {
        id: 'subtunnel_b', name: 'Sub-Tunnel Beta', act: 'Act IV-C', music: 'flipside',
        biome: 'subtunnel', grid: g,
        bg: '#061a10', path: '#103d22', wall: '#040d07', water: '#33ff88', accent: '#5cf29b',
        exits: [
          { x: 11, y: 0, w: 3, h: 1, to: 'mine', tx: 12, ty: 12, label: '↑ The Deep Mine' },
          { x: 11, y: 14, w: 3, h: 1, to: 'geistlair', tx: 12, ty: 2, label: '↓ Geist Lair' }
        ],
        warpPos: { x: 12, y: 7 },
        fountains: [{ x: 4, y: 3 }],
        npcs: [],
        chests: [{ id: 'c_stb_1', x: 20, y: 3, reward: { tokens: 240, chip: 'freddle_boost', items: { mega_cake: 2 } }, label: 'Byte Turbo + 2 Mega-Cake + 240T' }],
        logs: [],
        enemies: [
          { id: 'e_sb1', x: 7, y: 7, group: ['sub_bug', 'mine_endo', 'sub_bug'], patrol: { ax: 5, bx: 10, speed: 2.0 } },
          { id: 'e_sb2', x: 17, y: 7, group: ['sub_bug', 'gold_endo'], patrol: { ax: 14, bx: 19, speed: 1.9 } }
        ],
        bosses: [
          { id: 'boss_auto', enemyId: 'boss_auto', group: ['boss_auto'], name: 'Auto-Chipper 2.0', x: 12, y: 10, sprite: 'boss_auto' }
        ]
      };
    }

    // 18. GEIST LAIR (NEW! Halloween Gauntlet guarding Clock #8: Void Clock!)
    {
      const g = makeGrid('.');
      border(g, 'R');
      rect(g, 11, 0, 3, 12, 'P');
      rect(g, 3, 6, 18, 3, 'P');
      rect(g, 4, 2, 3, 2, 'R');
      rect(g, 17, 2, 3, 2, 'R');
      maps.geistlair = {
        id: 'geistlair', name: 'Geist Lair', act: 'Act IV Finale', music: 'boss',
        biome: 'geist', grid: g,
        bg: '#240b30', path: '#6b2a5c', wall: '#120518', water: '#ff9632', accent: '#ffb85c',
        exits: [{ x: 11, y: 0, w: 3, h: 1, to: 'subtunnel_b', tx: 12, ty: 12, label: '↑ Sub-Tunnel Beta' }],
        warpPos: { x: 12, y: 7 },
        fountains: [{ x: 4, y: 12 }],
        npcs: [],
        chests: [{ id: 'c_gl_1', x: 20, y: 12, reward: { tokens: 280, chip: 'auto_mimic', byte: 'rainbow_fan' }, label: 'Auto-Mimic + Neon-Fan + 280T' }],
        logs: [],
        enemies: [
          { id: 'e_gl1', x: 7, y: 7, group: ['pixel_wisp', 'tomb_ghost', 'red_shade'], patrol: { ax: 4, bx: 10, speed: 2.1 } },
          { id: 'e_gl2', x: 17, y: 7, group: ['pixel_wisp', 'pixel_wisp'], patrol: { ax: 14, bx: 19, speed: 2.1 } }
        ],
        bosses: [
          { id: 'boss_geist', enemyId: 'boss_geist', group: ['boss_geist'], name: 'Geist-Matriarch', x: 12, y: 11, sprite: 'boss_geist', clock: 'void' }
        ]
      };
    }

    // 19. PUMPKIN PATCH (Halloween Update — Frightfest!)
    {
      const g = makeGrid('.');
      border(g, 'R');
      rect(g, 11, 1, 3, 14, 'P');
      rect(g, 3, 6, 18, 3, 'P');
      rect(g, 4, 2, 2, 2, 'R');
      rect(g, 18, 2, 2, 2, 'R');
      maps.halloween = {
        id: 'halloween', name: 'Pumpkin Patch', act: 'Halloween', music: 'woods',
        biome: 'halloween', grid: g,
        bg: '#381642', path: '#c96b20', wall: '#1c0824', water: '#ff7b1c', accent: '#ffb84d',
        exits: [
          { x: 11, y: 14, w: 3, h: 1, to: 'hills', tx: 5, ty: 2, label: '↓ Fazbear Hills' }
        ],
        warpPos: { x: 12, y: 7 },
        fountains: [{ x: 4, y: 12 }],
        npcs: [
          { id: 'recruit_job', name: 'Jack-O-Bonnie', sprite: 'jack_o_bonnie', x: 3, y: 3, kind: 'recruit', charId: 'jack_o_bonnie' },
          { id: 'recruit_nmr', name: 'Nightmarionne', sprite: 'nightmarionne', x: 20, y: 3, kind: 'recruit', charId: 'nightmarionne' },
          { id: 'recruit_gfx', name: 'Grim Foxy', sprite: 'grim_foxy', x: 20, y: 12, kind: 'recruit', charId: 'grim_foxy' }
        ],
        chests: [
          { id: 'c_hal_1', x: 2, y: 12, reward: { tokens: 180, byte: 'candy_bot', items: { candy_bucket: 2 } }, label: 'Candy-Bot + 2 Candy Bucket + 180T' }
        ],
        logs: [],
        enemies: [
          { id: 'e_hal1', x: 7, y: 7, group: ['tomb_ghost', 'ballboy'], patrol: { ax: 4, bx: 10, speed: 1.9 } },
          { id: 'e_hal2', x: 17, y: 7, group: ['red_shade', 'tomb_ghost'], patrol: { ax: 14, bx: 19, speed: 1.9 } }
        ],
        bosses: [
          { id: 'boss_jackoking', enemyId: 'boss_jackoking', group: ['boss_jackoking'], name: 'Jack-O-King', x: 12, y: 2, sprite: 'boss_jackoking', seasonal: 'halloween' }
        ]
      };
    }

    // 20. SANTA'S TOYLAND (Christmas Update — Winterfest!)
    {
      const g = makeGrid('.');
      border(g, 'R');
      rect(g, 11, 1, 3, 14, 'P');
      rect(g, 3, 6, 18, 3, 'P');
      rect(g, 4, 10, 2, 2, 'W');
      rect(g, 18, 10, 2, 2, 'W');
      maps.christmas = {
        id: 'christmas', name: "Santa's Toyland", act: 'Christmas', music: 'circus',
        biome: 'christmas', grid: g,
        bg: '#8cbde6', path: '#f4f9ff', wall: '#20527a', water: '#5be0ff', accent: '#ff526c',
        exits: [
          { x: 11, y: 14, w: 3, h: 1, to: 'hills', tx: 18, ty: 2, label: '↓ Fazbear Hills' }
        ],
        warpPos: { x: 12, y: 7 },
        fountains: [{ x: 4, y: 3 }],
        npcs: [
          { id: 'recruit_sf', name: 'Santa Freddy', sprite: 'santa_freddy', x: 3, y: 3, kind: 'recruit', charId: 'santa_freddy' },
          { id: 'recruit_fb', name: 'Frost Bonnie', sprite: 'frost_bonnie', x: 20, y: 3, kind: 'recruit', charId: 'frost_bonnie' },
          { id: 'recruit_ec', name: 'Elf Chica', sprite: 'elf_chica', x: 20, y: 12, kind: 'recruit', charId: 'elf_chica' }
        ],
        chests: [
          { id: 'c_xmas_1', x: 2, y: 12, reward: { tokens: 180, items: { hot_cocoa: 2, mega_cake: 1 } }, label: '2 Hot Cocoa + Mega-Cake + 180T' }
        ],
        logs: [],
        enemies: [
          { id: 'e_xm1', x: 7, y: 7, group: ['snow_cone', 'snow_cone'], patrol: { ax: 4, bx: 10, speed: 1.9 } },
          { id: 'e_xm2', x: 17, y: 7, group: ['snow_cone', 'gold_endo'], patrol: { ax: 14, bx: 19, speed: 1.9 } }
        ],
        bosses: [
          { id: 'boss_krampus', enemyId: 'boss_krampus', group: ['boss_krampus'], name: 'Frost-Krampus', x: 12, y: 2, sprite: 'boss_krampus', seasonal: 'christmas' }
        ]
      };
    }

    return window.FW2.Progression?.extendMaps(maps) || maps;
  }

  window.FW2.Maps = {
    COLS,
    ROWS,
    TILE,
    create: makeMapDef
  };
})();
