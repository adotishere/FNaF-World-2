/* Complete 50 Endings Catalog & Live Unlock Evaluator for FNaF World 2: Shattered Flipside */
(function () {
  window.FW2 = window.FW2 || {};

  const ENDINGS_50 = [
    // --- Core Finale (3) ---
    { id: 'true', num: 1, cat: 'Story', color: '#5cf29b', title: 'TRUE ENDING — "Patch Applied"', how: 'Decode at least 16 Memory Logs and defeat the Chronarch.', text: 'The Chronarch releases the restored archive. Fredbear reconciles the timelines instead of erasing them.' },
    { id: 'normal', num: 2, cat: 'Story', color: '#5be0ff', title: 'NORMAL ENDING — "Hard Reset"', how: 'Defeat NULL-BEAR before decoding 16 Memory Logs.', text: 'NULL-BEAR shatters into pixels, resetting Animatronica cleanly with faint static lingering under the grass.' },
    { id: 'secret', num: 3, cat: 'Secret', color: '#ff5b6e', title: 'SECRET ENDING — "Sub-Level 4 (O.M.C.)"', how: 'Catch the Red Pearl, enter Sub-Level 4, and defeat Redbear-0.', text: 'Old Man Consequences nods by the red lake. Sometimes the kindest ending is simply to rest.' },

    // --- Challenge & Hard Mode (7) ---
    { id: 'hard_crown', num: 4, cat: 'Challenge', color: '#ffd45c', title: 'Crown of Steel', how: 'Defeat NULL-BEAR on Hard Mode.', text: 'The hardest glitches fall before your squad. A golden crown glows forever above Fazbear Hills.' },
    { id: 'no_bytes', num: 5, cat: 'Challenge', color: '#ff9632', title: 'Old-School Purist', how: 'Win a boss battle with 0 Bytes equipped.', text: 'No hovering drones, no shortcuts — just raw animatronic grit.' },
    { id: 'no_chips', num: 6, cat: 'Challenge', color: '#ff9632', title: 'Unchipped Legend', how: 'Win a battle with 0 Chips equipped.', text: 'Proof that you never needed silicon upgrades to win.' },
    { id: 'solo_lead', num: 7, cat: 'Challenge', color: '#ff5b6e', title: 'Lone Wolf', how: 'Win a battle with only 1 active hero.', text: 'One brave animatronic stood alone against the static and walked away victorious.' },
    { id: 'speed_glory', num: 8, cat: 'Challenge', color: '#5be0ff', title: 'Speedrun Glitch', how: 'Reach Flipside Core and check your endings.', text: 'Frames blurred, timers wept, and the clocks barely kept up.' },
    { id: 'active_master', num: 9, cat: 'Challenge', color: '#ff5b6e', title: 'Real-Time Reflexes', how: 'Win 5 battles on Active ATB mode.', text: 'Enemies swung relentlessly and you out-clicked every single frame.' },
    { id: 'grinder_100', num: 10, cat: 'Challenge', color: '#ffd45c', title: 'Battle-Hardened', how: 'Win 15 battles in a single save.', text: 'From Gearrats to Geist-Matriarch, nobody in Animatronica forgot your footsteps.' },

    // --- Character & Squad (14) ---
    { id: 'classic_band', num: 11, cat: 'Squad', color: '#ffd45c', title: 'Original Quartet', how: 'Unlock Freddy, Bonnie, Chica, and Foxy.', text: 'The classic stage band reunites beneath sunny blue skies for one more encore.' },
    { id: 'toy_takeover', num: 12, cat: 'Squad', color: '#5be0ff', title: 'Glossy Toy Takeover', how: 'Unlock Toy Freddy, Toy Bonnie, Toy Chica, and Mangle.', text: 'Rosy cheeks and polished plastic take center stage across every billboard.' },
    { id: 'withered_pact', num: 13, cat: 'Squad', color: '#b87cff', title: 'Withered Pact', how: 'Unlock W. Bonnie and W. Foxy.', text: 'Old scars don’t stop old legends from protecting the meadow.' },
    { id: 'phantom_fog', num: 14, cat: 'Squad', color: '#a8cf5a', title: 'Phantom Fog', how: 'Unlock P. Freddy and P. Mangle.', text: 'A greenish mist rolls gently through the pines as the Phantoms finally find peace.' },
    { id: 'nightmare_throne', num: 15, cat: 'Squad', color: '#ff5b6e', title: 'Nightmare Throne', how: 'Unlock all 4 Nightmares.', text: 'The darkest dreams bow to your lead and keep the Flipside safe at night.' },
    { id: 'funtime_show', num: 16, cat: 'Squad', color: '#ff6fb5', title: 'Funtime Showtime!', how: 'Unlock Circus Baby, Funtime Foxy, and Ennard.', text: 'Neon spotlights burst across Pinwheel Circus for an unforgettable finale.' },
    { id: 'shadow_accord', num: 17, cat: 'Squad', color: '#5be0ff', title: 'Shadow Accord', how: 'Unlock Shadow Bonnie.', text: 'Half in the grass, half in the code — Shadow Bonnie keeps both worlds balanced.' },
    { id: 'golden_hour', num: 18, cat: 'Squad', color: '#ffd45c', title: 'IT’S ME (Golden Hour)', how: 'Unlock Gold Freddy.', text: 'The sun catches a familiar golden hat beside Lilygear Lake.' },
    { id: 'spring_redemption', num: 19, cat: 'Squad', color: '#a8b56b', title: 'Springlock Peace', how: 'Unlock Springtrap.', text: 'For once, Springtrap chooses to guard the world instead of breaking it.' },
    { id: 'puppet_lullaby', num: 20, cat: 'Squad', color: '#b87cff', title: 'Music Box Lullaby', how: 'Unlock Puppet.', text: 'The melody winds gently and every tired animatronic drifts to quiet peace.' },
    { id: 'balloon_carnival', num: 21, cat: 'Squad', color: '#ff6fb5', title: 'Endless Balloons', how: 'Unlock Balloon Boy.', text: 'Thousands of pastel balloons float past the Clocktower ("Hi! Hello!").' },
    { id: 'half_roster', num: 22, cat: 'Squad', color: '#5cf29b', title: 'Halfway Ensemble', how: 'Unlock 15+ animatronics.', text: 'Half the multiverse of animatronics now wears your team badge.' },
    { id: 'full_roster_30', num: 23, cat: 'Squad', color: '#ffd45c', title: 'All-Star Parade (30/30)', how: 'Unlock all 30 playable animatronics!', text: 'Every single classic, toy, withered, phantom, nightmare, funtime, Halloween, and Christmas hero marches together!' },
    { id: 'tag_team_pro', num: 24, cat: 'Squad', color: '#5be0ff', title: 'Tag Team Tactician', how: 'Swap between Team 1 and Team 2 mid-battle.', text: 'Eight paws hit twice as hard as four.' },

    // --- Seasonal (9) ---
    { id: 'hal_pumpkin_king', num: 25, cat: 'Halloween', color: '#ff9632', title: 'Pumpkin Royalty', how: 'Defeat Jack-O-King in the Pumpkin Patch.', text: 'The glowing Pumpkin Crown rests safely in your bag — autumn bows to you.' },
    { id: 'hal_jacko', num: 26, cat: 'Halloween', color: '#ff9632', title: 'Trick or Flipside', how: 'Unlock Jack-O-Bonnie.', text: 'Carved lanterns light the entire road from Fazbear Hills to Blacktomb Yard.' },
    { id: 'hal_nightmarionne', num: 27, cat: 'Halloween', color: '#b87cff', title: 'Midnight Curtain Call', how: 'Unlock Nightmarionne.', text: 'The moon sits forever high above the autumn stage.' },
    { id: 'hal_grim', num: 28, cat: 'Halloween', color: '#ff5b6e', title: 'Inferno Harvest', how: 'Unlock Grim Foxy.', text: 'Embers spiral upward as Halloween night hits full crescendo.' },
    { id: 'xmas_krampus', num: 29, cat: 'Christmas', color: '#5be0ff', title: 'Winterfest Champion', how: 'Defeat Frost-Krampus in Santa’s Toyland.', text: 'The Star Ornament shines bright at the very top of Fazbear Hills!' },
    { id: 'xmas_santa', num: 30, cat: 'Christmas', color: '#ff5b6e', title: 'Sleigh Over Animatronica', how: 'Unlock Santa Freddy.', text: 'Presents rain gently onto every rooftop in the meadow.' },
    { id: 'xmas_frost', num: 31, cat: 'Christmas', color: '#5be0ff', title: 'Crystal Whiteout', how: 'Unlock Frost Bonnie.', text: 'Soft snow blankets every dirt path into a winter postcard.' },
    { id: 'xmas_elf', num: 32, cat: 'Christmas', color: '#5cf29b', title: 'Elf Cookie Bakery', how: 'Unlock Elf Chica.', text: 'Warm peppermint cocoa and fresh cookies fuel the whole squad.' },
    { id: 'dual_season', num: 33, cat: 'Seasonal', color: '#ffd45c', title: 'Spooky Merry Paradox', how: 'Defeat both Jack-O-King AND Frost-Krampus.', text: 'Pumpkins glow right beneath falling snowflakes — Halloween and Christmas coexist forever.' },

    // --- Exploration, Mini-Game & Bosses (10) ---
    { id: 'explorer_10', num: 34, cat: 'World', color: '#5cf29b', title: 'Pathfinder', how: 'Discover 10+ regions.', text: 'You mapped half of Animatronica with your own footprints.' },
    { id: 'world_traveler_20', num: 35, cat: 'World', color: '#ffd45c', title: 'Atlas of Animatronica', how: 'Discover all 20 regions!', text: 'From sunny meadows to red lakes and sub-tunnels, nothing remained hidden.' },
    { id: 'clockmaker_8', num: 36, cat: 'World', color: '#ffd45c', title: 'Grand Clockmaker', how: 'Recover every clock.', text: 'Every single golden orb around the Fazbear Hills Clocktower shines in sync.' },
    { id: 'archivist_8', num: 37, cat: 'World', color: '#5be0ff', title: 'Full Archive Decoded', how: 'Decrypt every Memory Log.', text: 'Not one forgotten prototype was left unread.' },
    { id: 'angler_supreme', num: 38, cat: 'Mini-Game', color: '#5be0ff', title: 'Angler Supreme', how: 'Catch 5+ treasures at DeeDee’s Fishing Pier.', text: 'DeeDee officially names the pier after your party!' },
    { id: 'red_pearl_finder', num: 39, cat: 'Mini-Game', color: '#ff5b6e', title: 'Crimson Catch', how: 'Fish up the Red Pearl at Lilygear Lake.', text: 'The deep red current whispered its greatest secret to your bobber.' },
    { id: 'cupcake_legend', num: 40, cat: 'Mini-Game', color: '#ff6fb5', title: 'Cupcake Dash Ace', how: 'Score 15+ in Cupcake Dash Arcade.', text: 'High scores flicker across every cabinet in Pinwheel Funhouse.' },
    { id: 'coliseum_god', num: 41, cat: 'Bosses', color: '#ffd45c', title: 'Coliseum Immortal', how: 'Clear all 6 rounds of Pinwheel Circus Coliseum.', text: 'The cheering crowd throws confetti into next Tuesday.' },
    { id: 'red_lake_echo', num: 42, cat: 'World', color: '#ff5b6e', title: 'Still Red Water', how: 'Visit both Red Lake and Sub-Level 4.', text: 'Two crimson shores reflect each other beneath the world.' },
    { id: 'millionaire', num: 43, cat: 'World', color: '#ffd45c', title: 'Gold Endo Tycoon', how: 'Hold 1,500+ Faz Tokens at once.', text: 'Lolbit builds a shiny gold statue beside the Glitch Booth.' },

    // --- Parody, Meta, Skill Tree & 100% (7) ---
    { id: 'fake_whale', num: 44, cat: 'Parody', color: '#ffd45c', title: 'Fake Whale VIP', how: 'Claim a bundle from the Fake Parody Store.', text: 'You spent zero real dollars and received imaginary VIP bragging rights!' },
    { id: 'ad_free_vip', num: 45, cat: 'Parody', color: '#5cf29b', title: 'No-Ads Legend', how: 'Turn off 5-second parody ads via the Fake Store or Cheat Menu.', text: 'Exotic Butters wept — no more 5-second commercials!' },
    { id: 'skill_starter', num: 46, cat: 'Skills', color: '#5be0ff', title: 'Branching Out', how: 'Unlock 3+ Skill Tree nodes.', text: 'Your Skill Tree begins lighting up like a neon circuit board.' },
    { id: 'skill_master', num: 47, cat: 'Skills', color: '#ffd45c', title: 'Tree of Power', how: 'Unlock all 12 Skill Tree nodes!', text: 'Striker, Guardian, and Flipside branches blaze in complete harmony.' },
    { id: 'quest_master', num: 48, cat: 'Quests', color: '#5cf29b', title: 'Errand Hero', how: 'Claim all 6 Side Quests.', text: 'Every NPC in Animatronica owes you a slice of pizza.' },
    { id: 'dev_backdoor', num: 49, cat: 'Meta', color: '#b87cff', title: 'Developer Backdoor', how: 'Unlock the Cheat Menu with the password.', text: 'We saw you typing PASSWORD. Testing tools unlocked — have a blast!' },
    { id: 'true_100', num: 50, cat: 'Ultimate', color: '#ffd45c', title: 'TRUE 100% — "Creator’s Encore"', how: 'Recover every clock, log, zone and hero!', text: 'You did literally everything in FNaF World 2: Shattered Flipside. Animatronica salutes you, legend!' }
  ];

  const DIFF_VARIANTS = {
    normal: { key: 'normal', label: 'Normal', badge: '○', color: '#5be0ff', epilogue: 'Completed on Standard difficulty — warm skies over Fazbear Hills.' },
    hard: { key: 'hard', label: 'Hard ★', badge: '★', color: '#ffd45c', epilogue: 'Forged in Hard Mode overdrive! Every scar earned double glory.' },
    hardcore: { key: 'hardcore', label: 'Hardcore 💀', badge: '💀', color: '#ff5b6e', epilogue: 'One life, zero second chances — and you STILL survived!' },
    nuzlocke: { key: 'nuzlocke', label: 'Nuzlocke ☠', badge: '☠', color: '#b87cff', epilogue: 'Dedicated to every fallen animatronic who never got back up.' },
    hc_nuz: { key: 'hc_nuz', label: 'HC+Nuzlocke 💀☠', badge: '💀☠', color: '#ff2a5f', epilogue: 'ABSOLUTE LEGEND — Hardcore AND Nuzlocke conquered together!' }
  };

  function getVariantInfo(ending, modeKey) {
    const d = DIFF_VARIANTS[modeKey] || DIFF_VARIANTS.normal;
    return {
      variantId: `${ending.id}__${d.key}`,
      title: `${ending.title} [${d.label}]`,
      mode: d.key,
      modeLabel: d.label,
      color: d.color,
      text: `${ending.text} ${d.epilogue}`
    };
  }

  function evaluateNewEndings(state) {
    if (!state) return [];
    state.endingsSeen = state.endingsSeen || [];
    state.endingVariants = state.endingVariants || [];
    const modeKey = DIFF_VARIANTS[state.difficulty] ? state.difficulty : 'normal';
    const newly = [];
    const add = (id) => {
      const varId = `${id}__${modeKey}`;
      const meta = ENDINGS_50.find(e => e.id === id);
      if (!state.endingsSeen.includes(id)) {
        state.endingsSeen.push(id);
        if (meta) newly.push({ ...meta, variantLabel: DIFF_VARIANTS[modeKey].label });
      }
      if (!state.endingVariants.includes(varId)) {
        state.endingVariants.push(varId);
      }
    };
    const u = state.unlockedChars || [];
    const has = (id) => u.includes(id);
    const bosses = state.defeatedBosses || [];
    const clocks = state.clocks || [];
    const logs = state.logs || [];
    const maps = state.visitedMaps || [];
    const skills = state.skills || [];
    const achs = state.achievements || [];

    if (achs.includes('hard_clear')) add('hard_crown');
    if (achs.includes('team_swap')) add('tag_team_pro');
    if (achs.includes('arcade_star')) add('cupcake_legend');
    if (achs.includes('coliseum')) add('coliseum_god');
    if ((state.battlesWon || 0) >= 1 && (state.equippedBytes || []).length === 0) add('no_bytes');
    if ((state.battlesWon || 0) >= 1 && (state.equippedChips || []).length === 0) add('no_chips');
    if ((state.battlesWon || 0) >= 1 && (state.activeParty || []).length === 1) add('solo_lead');
    if ((state.battlesWon || 0) >= 5 && state.battleMode !== 'wait') add('active_master');
    if ((state.battlesWon || 0) >= 15) add('grinder_100');
    if (maps.includes('flipside')) add('speed_glory');

    if (['freddy', 'bonnie', 'chica', 'foxy'].every(has)) add('classic_band');
    if (['toy_freddy', 'toy_bonnie', 'toy_chica', 'mangle'].every(has)) add('toy_takeover');
    if (['withered_bonnie', 'withered_foxy'].every(has)) add('withered_pact');
    if (['phantom_freddy', 'phantom_mangle'].every(has)) add('phantom_fog');
    if (['nightmare_freddy', 'nightmare_bonnie', 'nightmare_fredbear', 'nightmare'].every(has)) add('nightmare_throne');
    if (['circus_baby', 'funtime_foxy', 'ennard'].every(has)) add('funtime_show');
    if (has('shadow_bonnie')) add('shadow_accord');
    if (has('golden_freddy')) add('golden_hour');
    if (has('springtrap')) add('spring_redemption');
    if (has('puppet')) add('puppet_lullaby');
    if (has('balloon_boy')) add('balloon_carnival');
    if (u.length >= 15) add('half_roster');
    if (u.length >= 30) add('full_roster_30');

    if (bosses.includes('boss_jackoking')) add('hal_pumpkin_king');
    if (has('jack_o_bonnie')) add('hal_jacko');
    if (has('nightmarionne')) add('hal_nightmarionne');
    if (has('grim_foxy')) add('hal_grim');
    if (bosses.includes('boss_krampus')) add('xmas_krampus');
    if (has('santa_freddy')) add('xmas_santa');
    if (has('frost_bonnie')) add('xmas_frost');
    if (has('elf_chica')) add('xmas_elf');
    if (bosses.includes('boss_jackoking') && bosses.includes('boss_krampus')) add('dual_season');

    if (maps.length >= 10) add('explorer_10');
    if (maps.length >= 20) add('world_traveler_20');
    if (clocks.length >= Object.keys(window.FW2.Data.CLOCK_INFO).length) add('clockmaker_8');
    if (logs.length >= Object.keys(window.FW2.Data.MEMORY_LOGS).length) add('archivist_8');
    if ((state.fishCount || 0) >= 5) add('angler_supreme');
    if ((state.inventory && state.inventory.red_pearl) > 0) add('red_pearl_finder');
    if (maps.includes('redlake') && maps.includes('sublevel4')) add('red_lake_echo');
    if ((state.tokens || 0) >= 1500) add('millionaire');

    if (state.noAds) add('ad_free_vip');
    if (state.fakeBought) add('fake_whale');
    if (skills.length >= 3) add('skill_starter');
    if (skills.length >= 12) add('skill_master');
    if ((state.claimedQuests || []).length >= 6) add('quest_master');
    if (state.usedCheat) add('dev_backdoor');
    if (clocks.length >= Object.keys(window.FW2.Data.CLOCK_INFO).length && logs.length >= Object.keys(window.FW2.Data.MEMORY_LOGS).length && maps.length >= 20 && u.length >= Object.keys(window.FW2.Data.CHARACTERS).length) add('true_100');

    return newly;
  }

  window.FW2.Endings = {
    ALL: ENDINGS_50,
    DIFF_VARIANTS,
    TOTAL_VARIANTS: ENDINGS_50.length * Object.keys(DIFF_VARIANTS).length,
    getVariantInfo,
    evaluate: evaluateNewEndings
  };
})();
