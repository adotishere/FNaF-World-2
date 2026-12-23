/* Expanded FNaF World 2 Database:
   24 Playable Animatronics, 14 Chips, 10 Bytes, 8 Items, 13 Enemies, 10 Bosses,
   8 Memory Logs, Bestiary metadata, Boss Rush waves, Achievements & Full Story */
(function () {
  window.FW2 = window.FW2 || {};

  const MOVE_TYPES = ['red', 'pink', 'green', 'orange', 'purple', 'cyan'];

  const CHARACTERS = {
    // Classics
    freddy: {
      id: 'freddy', name: 'Freddy', group: 'Classics', role: 'Leader',
      body: '#9e6232', belly: '#d8a674', accent: '#1e1c24', eye: '#4cc3ff',
      hp: 135, atk: 24, def: 16, spd: 18,
      moves: [
        { name: 'Mic Toss', color: 'red', kind: 'damage', target: 'enemy', power: 1.35, sfx: 'hit', desc: 'Toss a golden mic at one foe.' },
        { name: 'Pizza Wheel', color: 'orange', kind: 'damage', target: 'allEnemies', power: 0.96, sfx: 'pizza', desc: 'Spin razor pizzas across all foes.' },
        { name: 'Birthday', color: 'green', kind: 'buff', target: 'allAllies', buff: ['atkUp', 'defUp'], turns: 3, desc: 'Boost party ATK & DEF for 3 turns.' }
      ]
    },
    bonnie: {
      id: 'bonnie', name: 'Bonnie', group: 'Classics', role: 'Support',
      body: '#6e58c7', belly: '#a99be6', accent: '#d92f4c', eye: '#ff70a6',
      hp: 122, atk: 22, def: 14, spd: 21,
      moves: [
        { name: 'Bash Jam', color: 'orange', kind: 'damage', target: 'allEnemies', power: 0.88, sfx: 'guitar', desc: 'Sonic chord hits every foe.' },
        { name: 'Happy Jam', color: 'pink', kind: 'heal', target: 'allAllies', power: 0.44, desc: 'Restore HP to the entire party.' },
        { name: 'Bite 2', color: 'red', kind: 'damage', target: 'enemy', power: 1.58, sfx: 'bite', desc: 'Heavy chomp on one enemy.' }
      ]
    },
    chica: {
      id: 'chica', name: 'Chica', group: 'Classics', role: 'Healer',
      body: '#e6b832', belly: '#fff1a8', accent: '#f07c2e', eye: '#cf6eff',
      hp: 120, atk: 19, def: 15, spd: 19,
      moves: [
        { name: 'Cupcake', color: 'pink', kind: 'heal', target: 'ally', power: 0.74, desc: 'Big heal for lowest-HP ally.' },
        { name: 'Regen Song', color: 'green', kind: 'buff', target: 'allAllies', buff: ['regen'], turns: 3, healPct: 0.18, desc: 'Heal + regenerate party HP each turn.' },
        { name: 'Party Favors', color: 'orange', kind: 'damage', target: 'allEnemies', power: 0.82, status: 'atkDown', turns: 2, sfx: 'pizza', desc: 'Damage all foes & lower their ATK.' }
      ]
    },
    foxy: {
      id: 'foxy', name: 'Foxy', group: 'Classics', role: 'Striker',
      body: '#c8423a', belly: '#eb9a78', accent: '#3e2d2c', eye: '#ffd45c',
      hp: 118, atk: 30, def: 12, spd: 27,
      moves: [
        { name: 'Hook Slice', color: 'red', kind: 'damage', target: 'enemy', power: 1.62, critBonus: 0.18, sfx: 'hit', desc: 'High-crit slash against one foe.' },
        { name: 'Jumpscare', color: 'purple', kind: 'damage', target: 'enemy', power: 1.15, status: 'stun', turns: 1, sfx: 'jumpscare', desc: 'Frighten one foe and stun them.' },
        { name: 'Hot Cheese', color: 'orange', kind: 'damage', target: 'allEnemies', power: 0.92, status: 'poison', turns: 3, sfx: 'pizza', desc: 'Burn all enemies over time.' }
      ]
    },
    // Toys
    toy_freddy: {
      id: 'toy_freddy', name: 'Toy Freddy', group: 'Toys', role: 'Brawler',
      body: '#b8763e', belly: '#e8b989', accent: '#e83e5d', eye: '#5be0ff',
      hp: 138, atk: 24, def: 17, spd: 19,
      moves: [
        { name: 'Mic Toss', color: 'red', kind: 'damage', target: 'enemy', power: 1.45, sfx: 'hit', desc: 'Glossy mic strike on one foe.' },
        { name: 'Party Favors', color: 'orange', kind: 'damage', target: 'allEnemies', power: 0.9, status: 'defDown', turns: 2, sfx: 'pizza', desc: 'Confetti wave lowers enemy DEF.' },
        { name: 'Speed Song', color: 'green', kind: 'buff', target: 'allAllies', buff: ['spdUp'], turns: 3, desc: 'Boost party speed & ATB fill rate.' }
      ]
    },
    toy_bonnie: {
      id: 'toy_bonnie', name: 'Toy Bonnie', group: 'Toys', role: 'Speedster',
      body: '#4fb0ea', belly: '#bfeaff', accent: '#e83e5d', eye: '#5cff7f',
      hp: 114, atk: 24, def: 13, spd: 29,
      moves: [
        { name: 'Bash Jam', color: 'orange', kind: 'damage', target: 'allEnemies', power: 1.0, sfx: 'guitar', desc: 'Electric riff sweeps all enemies.' },
        { name: 'Happy Jam 2', color: 'pink', kind: 'heal', target: 'allAllies', power: 0.5, desc: 'Cheerful heal restores the whole party.' },
        { name: 'Mimic Ball', color: 'cyan', kind: 'buff', target: 'allAllies', buff: ['mimic'], turns: 2, desc: 'Next attack echoes for bonus damage!' }
      ]
    },
    toy_chica: {
      id: 'toy_chica', name: 'Toy Chica', group: 'Toys', role: 'Medic',
      body: '#f2ca38', belly: '#fff5b8', accent: '#ff5277', eye: '#5be0ff',
      hp: 118, atk: 20, def: 15, spd: 22,
      moves: [
        { name: 'Cupcake', color: 'pink', kind: 'heal', target: 'ally', power: 0.78, desc: 'Sweet huge heal for lowest ally.' },
        { name: 'Waterhose 2', color: 'cyan', kind: 'damage', target: 'allEnemies', power: 1.05, status: 'atkDown', turns: 2, sfx: 'splash', desc: 'Cool spray weakens all enemies.' },
        { name: 'Birthday', color: 'green', kind: 'buff', target: 'allAllies', buff: ['atkUp', 'defUp'], turns: 3, desc: 'Party ATK & DEF boost.' }
      ]
    },
    mangle: {
      id: 'mangle', name: 'Mangle', group: 'Toys', role: 'Debuffer',
      body: '#e8e4f0', belly: '#f28bb8', accent: '#ff427c', eye: '#ffd45c',
      hp: 124, atk: 26, def: 14, spd: 25,
      moves: [
        { name: 'Poppers', color: 'orange', kind: 'damage', target: 'allEnemies', power: 1.02, sfx: 'pizza', desc: 'Explosive confetti hits all foes.' },
        { name: 'Static Wave', color: 'purple', kind: 'damage', target: 'allEnemies', power: 0.82, status: 'defDown', turns: 3, sfx: 'glitch', desc: 'Shred enemy DEF across the field.' },
        { name: 'Hook Rush', color: 'red', kind: 'damage', target: 'enemy', power: 0.88, hits: 2, sfx: 'hit', desc: 'Strike one target twice quickly.' }
      ]
    },
    // Withereds & Specials
    withered_bonnie: {
      id: 'withered_bonnie', name: 'W. Bonnie', group: 'Withereds', role: 'Bruiser',
      body: '#5144a3', belly: '#8478c9', accent: '#ff3b5c', eye: '#ff3b5c',
      hp: 146, atk: 29, def: 16, spd: 20,
      moves: [
        { name: 'Eye Beam', color: 'red', kind: 'damage', target: 'enemy', power: 1.72, ignoreDef: true, sfx: 'glitch', desc: 'Laser beam ignores enemy DEF.' },
        { name: 'Unscrew', color: 'purple', kind: 'damage', target: 'enemy', power: 1.5, critBonus: 0.2, sfx: 'hit', desc: 'High-crit mechanical takedown.' },
        { name: 'Rainy Day', color: 'orange', kind: 'damage', target: 'allEnemies', power: 0.9, status: 'defDown', turns: 2, desc: 'Storm cloud shreds enemy DEF.' }
      ]
    },
    withered_foxy: {
      id: 'withered_foxy', name: 'W. Foxy', group: 'Withereds', role: 'Duelist',
      body: '#a32f28', belly: '#d97a62', accent: '#2c1f1e', eye: '#ffd45c',
      hp: 132, atk: 32, def: 14, spd: 28,
      moves: [
        { name: 'Hook', color: 'red', kind: 'damage', target: 'enemy', power: 1.75, critBonus: 0.2, sfx: 'hit', desc: 'Ferocious high-crit hook slash.' },
        { name: 'Jumpscare', color: 'purple', kind: 'damage', target: 'enemy', power: 1.25, status: 'stun', turns: 1, sfx: 'jumpscare', desc: 'Terrifying stun strike.' },
        { name: 'Hot Cheese 2', color: 'orange', kind: 'damage', target: 'allEnemies', power: 1.05, status: 'poison', turns: 3, sfx: 'pizza', desc: 'Scorching AoE + Burn.' }
      ]
    },
    puppet: {
      id: 'puppet', name: 'Puppet', group: 'Specials', role: 'Tactician',
      body: '#2a2833', belly: '#f5f2f8', accent: '#9e54ff', eye: '#5be0ff',
      hp: 120, atk: 23, def: 15, spd: 26,
      moves: [
        { name: 'Prize Box', color: 'pink', kind: 'reviveHeal', target: 'allAllies', power: 0.48, desc: 'Revive fallen allies & heal team.' },
        { name: 'Haunt', color: 'purple', kind: 'damage', target: 'enemy', power: 1.28, status: 'atkDown', turns: 3, sfx: 'glitch', desc: 'Curse one enemy, lowering ATK.' },
        { name: 'Mystery Box', color: 'cyan', kind: 'mystery', target: 'allAllies', desc: 'Triggers a wild Flipside miracle!' }
      ]
    },
    balloon_boy: {
      id: 'balloon_boy', name: 'Balloon Boy', group: 'Specials', role: 'Trickster',
      body: '#4c88e0', belly: '#ff526c', accent: '#ffd45c', eye: '#5be0ff',
      hp: 112, atk: 21, def: 14, spd: 27,
      moves: [
        { name: 'Balloons', color: 'orange', kind: 'damage', target: 'allEnemies', power: 0.94, sfx: 'pizza', desc: 'Floaty balloon barrage hits all foes.' },
        { name: 'Munchies', color: 'red', kind: 'damage', target: 'enemy', power: 0.72, hits: 3, sfx: 'bite', desc: 'Quick triple bite assault.' },
        { name: 'Gloom Song', color: 'purple', kind: 'damage', target: 'allEnemies', power: 0.78, status: 'atkDown', turns: 3, sfx: 'debuff', desc: 'Spooky giggle drops enemy ATK.' }
      ]
    },
    // Spring, Gold & Phantoms
    springtrap: {
      id: 'springtrap', name: 'Springtrap', group: 'Specials', role: 'Juggernaut',
      body: '#7a8a3e', belly: '#a8b56b', accent: '#4a4e26', eye: '#e3e8ee',
      hp: 168, atk: 32, def: 20, spd: 17,
      moves: [
        { name: 'Springlocks', color: 'red', kind: 'damage', target: 'enemy', power: 2.08, recoil: 0.08, sfx: 'bite', desc: 'Crushing strike (8% self recoil).' },
        { name: 'Rainy Day 2', color: 'purple', kind: 'damage', target: 'allEnemies', power: 0.98, status: 'defDown', turns: 3, desc: 'Storm shred lowers all enemy DEF.' },
        { name: 'Bite 2', color: 'orange', kind: 'damage', target: 'enemy', power: 1.5, sfx: 'bite', desc: 'Reliable heavy bite.' }
      ]
    },
    golden_freddy: {
      id: 'golden_freddy', name: 'Gold Freddy', group: 'Secrets', role: 'Mythic',
      body: '#e6b835', belly: '#f7dc7a', accent: '#231f24', eye: '#ffffff',
      hp: 145, atk: 35, def: 17, spd: 24,
      moves: [
        { name: 'Haunting', color: 'purple', kind: 'damage', target: 'allEnemies', power: 1.28, status: 'stun', turns: 1, sfx: 'jumpscare', desc: 'Spectral shockwave can stun foes.' },
        { name: 'Mic Nova', color: 'cyan', kind: 'damage', target: 'enemy', power: 2.15, ignoreDef: true, sfx: 'crit', desc: 'Ignores enemy DEF completely.' },
        { name: 'Gift Boxes', color: 'pink', kind: 'reviveHeal', target: 'allAllies', power: 0.65, desc: 'Revive all fallen allies & big heal!' }
      ]
    },
    phantom_freddy: {
      id: 'phantom_freddy', name: 'P. Freddy', group: 'Phantoms', role: 'Hexer',
      body: '#5d6b38', belly: '#879654', accent: '#1d2212', eye: '#dfff70',
      hp: 136, atk: 28, def: 16, spd: 23,
      moves: [
        { name: 'Sludge', color: 'purple', kind: 'damage', target: 'allEnemies', power: 0.92, status: 'spdDown', turns: 3, sfx: 'debuff', desc: 'Slows every enemy’s ATB speed.' },
        { name: 'Gloom Song', color: 'purple', kind: 'damage', target: 'allEnemies', power: 0.85, status: 'atkDown', turns: 3, desc: 'Lowers all enemies’ ATK.' },
        { name: 'Jumpscare', color: 'red', kind: 'damage', target: 'enemy', power: 1.55, status: 'stun', turns: 1, sfx: 'jumpscare', desc: 'Heavy phantom stun attack.' }
      ]
    },
    phantom_mangle: {
      id: 'phantom_mangle', name: 'P. Mangle', group: 'Phantoms', role: 'Disruptor',
      body: '#6e7540', belly: '#98a35d', accent: '#ffae34', eye: '#ffffff',
      hp: 134, atk: 29, def: 15, spd: 26,
      moves: [
        { name: 'Pizza Wheel 2', color: 'orange', kind: 'damage', target: 'allEnemies', power: 1.15, sfx: 'pizza', desc: 'Huge razor pizza sweep.' },
        { name: 'Static Wave', color: 'purple', kind: 'damage', target: 'allEnemies', power: 0.92, status: 'defDown', turns: 3, sfx: 'glitch', desc: 'Radio interference shreds DEF.' },
        { name: 'Toxic Bite', color: 'red', kind: 'damage', target: 'enemy', power: 1.55, status: 'poison', turns: 3, sfx: 'bite', desc: 'Venomous bite poisons foe.' }
      ]
    },
    // Nightmares
    nightmare_freddy: {
      id: 'nightmare_freddy', name: 'N. Freddy', group: 'Nightmares', role: 'Berserker',
      body: '#5d3a2c', belly: '#875b44', accent: '#ff5252', eye: '#ffae34',
      hp: 155, atk: 34, def: 16, spd: 21,
      moves: [
        { name: 'Freddles', color: 'red', kind: 'damage', target: 'enemy', power: 0.65, hits: 3, sfx: 'bite', desc: 'Swarm one enemy with 3 hits.' },
        { name: 'Bad Pizza', color: 'orange', kind: 'damage', target: 'allEnemies', power: 1.08, status: 'poison', turns: 3, sfx: 'pizza', desc: 'Toxic slices poison all enemies.' },
        { name: 'Unscrew 2', color: 'purple', kind: 'damage', target: 'enemy', power: 1.88, critBonus: 0.25, sfx: 'crit', desc: 'High-crit execution strike.' }
      ]
    },
    nightmare_bonnie: {
      id: 'nightmare_bonnie', name: 'N. Bonnie', group: 'Nightmares', role: 'Shredder',
      body: '#3b4a8c', belly: '#697bbd', accent: '#ff4265', eye: '#ff5b6e',
      hp: 152, atk: 33, def: 17, spd: 22,
      moves: [
        { name: 'Bite 2', color: 'red', kind: 'damage', target: 'enemy', power: 1.82, sfx: 'bite', desc: 'Brutal Nightmare chomp.' },
        { name: 'Rainy Day 2', color: 'purple', kind: 'damage', target: 'allEnemies', power: 1.02, status: 'defDown', turns: 3, desc: 'Shreds all enemy DEF.' },
        { name: 'Bash Jam', color: 'orange', kind: 'damage', target: 'allEnemies', power: 1.12, sfx: 'guitar', desc: 'Thunderous bass hits all foes.' }
      ]
    },
    nightmare_fredbear: {
      id: 'nightmare_fredbear', name: 'N. Fredbear', group: 'Nightmares', role: 'Titan',
      body: '#c9a232', belly: '#e8c866', accent: '#7b2cbf', eye: '#ff3b5c',
      hp: 185, atk: 38, def: 21, spd: 20,
      moves: [
        { name: 'Mega Bite', color: 'red', kind: 'damage', target: 'enemy', power: 2.2, critBonus: 0.2, sfx: 'bite', desc: 'Colossal golden jaws strike.' },
        { name: 'Bad Pizza', color: 'orange', kind: 'damage', target: 'allEnemies', power: 1.2, status: 'poison', turns: 3, sfx: 'pizza', desc: 'Overwhelming AoE + Poison.' },
        { name: 'Freddles', color: 'purple', kind: 'damage', target: 'enemy', power: 0.72, hits: 3, sfx: 'hit', desc: 'Triple shadow-claw flurry.' }
      ]
    },
    nightmare: {
      id: 'nightmare', name: 'Nightmare', group: 'Nightmares', role: 'Apex',
      body: '#17141f', belly: '#3a304d', accent: '#ffd45c', eye: '#ff3b5c',
      hp: 178, atk: 40, def: 20, spd: 25,
      moves: [
        { name: 'Mega Bite', color: 'red', kind: 'damage', target: 'enemy', power: 2.25, ignoreDef: true, sfx: 'bite', desc: 'Defense-piercing void bite.' },
        { name: 'Endo Army', color: 'cyan', kind: 'damage', target: 'allEnemies', power: 1.32, sfx: 'crit', desc: 'Phantom endos swarm all foes.' },
        { name: 'Gift Boxes', color: 'pink', kind: 'reviveHeal', target: 'allAllies', power: 0.55, desc: 'Revive all fallen allies & heal!' }
      ]
    },
    // Funtimes & Secrets
    circus_baby: {
      id: 'circus_baby', name: 'Circus Baby', group: 'Funtimes', role: 'Commander',
      body: '#f0ecf4', belly: '#e3424b', accent: '#ff7043', eye: '#4ce38f',
      hp: 150, atk: 29, def: 18, spd: 23,
      moves: [
        { name: 'Claw Grab', color: 'red', kind: 'damage', target: 'enemy', power: 1.78, status: 'stun', turns: 1, sfx: 'hit', desc: 'Snatch one foe with stun chance.' },
        { name: 'Ice Cream', color: 'pink', kind: 'heal', target: 'allAllies', power: 0.52, desc: 'Generous heal for the whole team.' },
        { name: 'Neon Stage', color: 'green', kind: 'buff', target: 'allAllies', buff: ['shield', 'atkUp'], turns: 3, desc: 'Party Shield + ATK Boost.' }
      ]
    },
    funtime_foxy: {
      id: 'funtime_foxy', name: 'Funtime Foxy', group: 'Funtimes', role: 'Healer+',
      body: '#f5f0f8', belly: '#ff7ab8', accent: '#ff428e', eye: '#ffd45c',
      hp: 146, atk: 31, def: 17, spd: 28,
      moves: [
        { name: 'Cosmic Song', color: 'cyan', kind: 'damage', target: 'allEnemies', power: 1.24, sfx: 'guitar', desc: 'Dazzling beam hits all enemies.' },
        { name: 'Happy Jam 2', color: 'pink', kind: 'heal', target: 'allAllies', power: 0.56, desc: 'Huge heal for the entire party.' },
        { name: 'Gift Boxes', color: 'pink', kind: 'reviveHeal', target: 'allAllies', power: 0.6, desc: 'Revive all fallen allies & heal!' }
      ]
    },
    ennard: {
      id: 'ennard', name: 'Ennard', group: 'Funtimes', role: 'Wildcard',
      body: '#8e96a8', belly: '#d9dfe8', accent: '#ff4f6d', eye: '#5be0ff',
      hp: 162, atk: 35, def: 18, spd: 26,
      moves: [
        { name: 'Wire Lash', color: 'orange', kind: 'damage', target: 'allEnemies', power: 1.18, status: 'defDown', turns: 2, sfx: 'glitch', desc: 'Sweep all foes with metallic cables.' },
        { name: '4th Wall', color: 'cyan', kind: 'damage', target: 'enemy', power: 2.35, ignoreDef: true, sfx: 'crit', desc: 'Breaks through enemy DEF entirely!' },
        { name: 'Mimic Ball', color: 'green', kind: 'buff', target: 'allAllies', buff: ['mimic', 'spdUp'], turns: 2, desc: 'Echo attacks + Haste for everyone!' }
      ]
    },
    shadow_bonnie: {
      id: 'shadow_bonnie', name: 'Shadow Bonnie', group: 'Secrets', role: 'Flipside',
      body: '#1b1429', belly: '#432c68', accent: '#5be0ff', eye: '#ffffff',
      hp: 148, atk: 34, def: 19, spd: 31,
      moves: [
        { name: 'Glitch Beam', color: 'cyan', kind: 'damage', target: 'enemy', power: 2.3, ignoreDef: true, sfx: 'glitch', desc: 'Pure Flipside beam ignores DEF.' },
        { name: 'Phase Shift', color: 'green', kind: 'buff', target: 'allAllies', buff: ['shield', 'spdUp', 'mimic'], turns: 2, desc: 'Shield + Haste + Mimic Echo!' },
        { name: 'Gift Boxes', color: 'pink', kind: 'reviveHeal', target: 'allAllies', power: 0.65, desc: 'Revive all fallen allies & heal!' }
      ]
    },
    // --- Halloween Update ("Frightfest") ---
    jack_o_bonnie: {
      id: 'jack_o_bonnie', name: 'Jack-O-Bonnie', group: 'Halloween', role: 'Pyro',
      body: '#e66c1a', belly: '#ffd45c', accent: '#2c1408', eye: '#fff078',
      hp: 158, atk: 36, def: 18, spd: 25,
      moves: [
        { name: 'Jack-O-Bomb', color: 'orange', kind: 'damage', target: 'allEnemies', power: 1.24, status: 'poison', turns: 3, sfx: 'pizza', desc: 'Exploding pumpkins scorch all foes!' },
        { name: 'Ember Riff', color: 'red', kind: 'damage', target: 'enemy', power: 1.95, critBonus: 0.2, sfx: 'guitar', desc: 'Blazing high-crit guitar slash.' },
        { name: 'Harvest Glow', color: 'green', kind: 'buff', target: 'allAllies', buff: ['atkUp', 'regen'], turns: 3, healPct: 0.16, desc: 'Party ATK↑ + Warm Heal Regen.' }
      ]
    },
    nightmarionne: {
      id: 'nightmarionne', name: 'Nightmarionne', group: 'Halloween', role: 'Reaper',
      body: '#181420', belly: '#f0ecf5', accent: '#9d63ff', eye: '#ffffff',
      hp: 156, atk: 38, def: 19, spd: 29,
      moves: [
        { name: 'Soul Slash', color: 'purple', kind: 'damage', target: 'enemy', power: 2.25, ignoreDef: true, sfx: 'jumpscare', desc: 'Ignores enemy DEF completely!' },
        { name: 'Void Echo', color: 'cyan', kind: 'damage', target: 'allEnemies', power: 1.28, status: 'atkDown', turns: 3, sfx: 'glitch', desc: 'Weakens every enemy on screen.' },
        { name: 'Gift Boxes', color: 'pink', kind: 'reviveHeal', target: 'allAllies', power: 0.65, desc: 'Revive all fallen allies & heal!' }
      ]
    },
    grim_foxy: {
      id: 'grim_foxy', name: 'Grim Foxy', group: 'Halloween', role: 'Inferno',
      body: '#d9481c', belly: '#ff9632', accent: '#240b06', eye: '#fff078',
      hp: 150, atk: 39, def: 17, spd: 30,
      moves: [
        { name: 'Blaze Hook', color: 'red', kind: 'damage', target: 'enemy', power: 0.92, hits: 3, critBonus: 0.18, sfx: 'crit', desc: 'Triple flaming hook flurry!' },
        { name: 'Cinder Storm', color: 'orange', kind: 'damage', target: 'allEnemies', power: 1.26, status: 'defDown', turns: 3, sfx: 'pizza', desc: 'Shreds DEF of all enemies.' },
        { name: 'Fright', color: 'purple', kind: 'damage', target: 'enemy', power: 1.45, status: 'stun', turns: 1, sfx: 'jumpscare', desc: 'Terrifying stun strike.' }
      ]
    },
    // --- Christmas Update ("Winterfest") ---
    santa_freddy: {
      id: 'santa_freddy', name: 'Santa Freddy', group: 'Christmas', role: 'Captain',
      body: '#c92a3e', belly: '#f4f7ff', accent: '#ffd45c', eye: '#5be0ff',
      hp: 178, atk: 35, def: 21, spd: 22,
      moves: [
        { name: 'Gift Storm', color: 'orange', kind: 'damage', target: 'allEnemies', power: 1.28, sfx: 'pizza', desc: 'Rains flying present boxes on all foes!' },
        { name: 'Hot Cocoa', color: 'pink', kind: 'reviveHeal', target: 'allAllies', power: 0.62, desc: 'Warm mug revives & heals whole team!' },
        { name: 'Ho-Ho-Ho!', color: 'green', kind: 'buff', target: 'allAllies', buff: ['atkUp', 'defUp', 'shield'], turns: 3, desc: 'Massive festive team buff & shield!' }
      ]
    },
    frost_bonnie: {
      id: 'frost_bonnie', name: 'Frost Bonnie', group: 'Christmas', role: 'Glacier',
      body: '#52c2f5', belly: '#e8f8ff', accent: '#1d4c82', eye: '#ffffff',
      hp: 158, atk: 34, def: 20, spd: 26,
      moves: [
        { name: 'Blizzard Riff', color: 'cyan', kind: 'damage', target: 'allEnemies', power: 1.25, status: 'spdDown', turns: 3, sfx: 'guitar', desc: 'Freezing chord slows enemy ATB!' },
        { name: 'Icicle Crash', color: 'red', kind: 'damage', target: 'enemy', power: 2.0, status: 'stun', turns: 1, sfx: 'crit', desc: 'Heavy frost slam can freeze foe!' },
        { name: 'Snow Shield', color: 'green', kind: 'buff', target: 'allAllies', buff: ['shield', 'spdUp'], turns: 3, desc: 'Frost Shield + Haste for party.' }
      ]
    },
    elf_chica: {
      id: 'elf_chica', name: 'Elf Chica', group: 'Christmas', role: 'Support+',
      body: '#32b85c', belly: '#ff526c', accent: '#ffd45c', eye: '#5be0ff',
      hp: 152, atk: 30, def: 19, spd: 27,
      moves: [
        { name: 'Cookie Feast', color: 'pink', kind: 'heal', target: 'allAllies', power: 0.65, desc: 'Giant festive heal for the whole squad!' },
        { name: 'Candy Barrage', color: 'orange', kind: 'damage', target: 'allEnemies', power: 1.15, status: 'atkDown', turns: 3, sfx: 'pizza', desc: 'Peppermints weaken all enemies.' },
        { name: 'Jingle Mimic', color: 'cyan', kind: 'buff', target: 'allAllies', buff: ['mimic', 'atkUp'], turns: 2, desc: 'Mimic Echo + ATK↑ for everyone!' }
      ]
    }
  };

  const ITEMS = {
    pizza: { id: 'pizza', name: 'Pizza Slice', cost: 20, target: 'ally', kind: 'heal', amount: 100, desc: 'Restore 100 HP to lowest ally.' },
    cupcake_box: { id: 'cupcake_box', name: 'Cupcake Box', cost: 45, target: 'allAllies', kind: 'heal', amount: 130, desc: 'Restore 130 HP to whole party.' },
    mega_cake: { id: 'mega_cake', name: 'Party Mega-Cake', cost: 95, target: 'allAllies', kind: 'heal', amount: 300, desc: 'Huge 300 HP heal to every ally!' },
    faz_revive: { id: 'faz_revive', name: 'Faz-Revive', cost: 65, target: 'ally', kind: 'revive', amount: 0.75, desc: 'Revive one fallen ally at 75% HP.' },
    glitch_tonic: { id: 'glitch_tonic', name: 'Glitch Tonic', cost: 55, target: 'allAllies', kind: 'buff', buff: ['atkUp', 'spdUp'], turns: 3, desc: 'Party ATK & SPD boost for 3 turns.' },
    shield_shake: { id: 'shield_shake', name: 'Iron Shake', cost: 60, target: 'allAllies', kind: 'buff', buff: ['shield', 'defUp'], turns: 3, desc: 'Party Shield & DEF up for 3 turns.' },
    golden_ticket: { id: 'golden_ticket', name: 'Coliseum Pass', cost: 0, key: true, desc: 'Awarded for clearing the Fazbear Coliseum Boss Rush.' },
    red_pearl: { id: 'red_pearl', name: 'Red Pearl', cost: 0, key: true, desc: 'A glowing crimson pearl fished from Lilygear Lake. Opens Sub-Level 4.' },
    candy_bucket: { id: 'candy_bucket', name: 'Candy Bucket', cost: 70, target: 'allAllies', kind: 'heal', amount: 240, desc: 'Halloween treat! Heals whole party 240 HP.' },
    hot_cocoa: { id: 'hot_cocoa', name: 'Hot Cocoa', cost: 75, target: 'allAllies', kind: 'buff', buff: ['shield', 'regen'], turns: 3, desc: 'Winterfest mug! Party Shield + Regen.' },
    pumpkin_crown: { id: 'pumpkin_crown', name: 'Pumpkin Crown', cost: 0, key: true, desc: 'Trophy from defeating Jack-O-King in the Pumpkin Patch.' },
    star_ornament: { id: 'star_ornament', name: 'Star Ornament', cost: 0, key: true, desc: 'Trophy from defeating Frost-Krampus in Santa’s Toyland.' }
  };

  const CHIPS = {
    quick_start: { id: 'quick_start', name: 'Quick-Start', cost: 85, desc: 'Start every battle with 55% ATB charged.' },
    endo_armor: { id: 'endo_armor', name: 'Endo Armor', cost: 110, desc: 'Party takes 22% less damage from hits.' },
    hyper_core: { id: 'hyper_core', name: 'Hyper-Core', cost: 120, desc: 'Party deals +22% bonus damage.' },
    medkit_os: { id: 'medkit_os', name: 'Medkit-OS', cost: 130, desc: 'Recover 8% HP automatically each turn.' },
    lucky_coin: { id: 'lucky_coin', name: 'Lucky Coin', cost: 100, desc: '+45% Faz Tokens & XP after battles.' },
    auto_gift: { id: 'auto_gift', name: 'Auto-Gift', cost: 160, desc: 'Revive first KO’d ally once per battle.' },
    counter_pulse: { id: 'counter_pulse', name: 'Counter-Pulse', cost: 140, desc: 'Reflect 18% damage back at attackers.' },
    glitch_guard: { id: 'glitch_guard', name: 'Glitch Guard', cost: 150, desc: 'Immunity to Stun & Poison debuffs.' },
    auto_shield: { id: 'auto_shield', name: 'Auto-Shield', cost: 175, desc: 'Start every battle with party Shield up.' },
    auto_mimic: { id: 'auto_mimic', name: 'Auto-Mimic', cost: 220, desc: 'Start battles with Mimic Echo active!' },
    find_chars: { id: 'find_chars', name: 'Find: Heroes', cost: 140, desc: 'Boosts Challenger duel chance (20% → 65%!) & +10% party SPD!' },
    cursed_power: { id: 'cursed_power', name: 'Curse: Power', cost: 190, desc: 'Party starts with ATK↑ for 3 turns.' },
    pizza_fury: { id: 'pizza_fury', name: 'Pizza: Fury', cost: 210, desc: 'Extra +12% critical hit rate for team.' },
    freddle_boost: { id: 'freddle_boost', name: 'Byte Turbo', cost: 200, desc: 'Equipped Bytes fire 30% faster!' }
  };

  const BYTES = {
    bee_byte: { id: 'bee_byte', name: 'Bee-Byte', cost: 75, color: '#ffd45c', interval: 4.5, kind: 'dmg', power: 24, desc: 'Fires steady laser stings at a foe.' },
    med_pod: { id: 'med_pod', name: 'Med-Pod', cost: 115, color: '#ff6fb5', interval: 5.5, kind: 'heal', power: 38, desc: 'Heals the lowest-HP ally periodically.' },
    shield_bot: { id: 'shield_bot', name: 'Shield-Bot', cost: 145, color: '#5cf29b', interval: 7.0, kind: 'shield', power: 1, desc: 'Refreshes team shield every 7s.' },
    frost_orb: { id: 'frost_orb', name: 'Frost-Orb', cost: 130, color: '#5be0ff', interval: 5.2, kind: 'slow', power: 28, desc: 'Deals ice dmg & drains enemy ATB.' },
    mega_bee: { id: 'mega_bee', name: 'Wasp-Swarm', cost: 170, color: '#ffae34', interval: 4.0, kind: 'dmg', power: 46, desc: 'Rapid golden darts hit hard.' },
    reaper_byte: { id: 'reaper_byte', name: 'Reaper-Byte', cost: 190, color: '#b87cff', interval: 5.8, kind: 'dmg', power: 64, desc: 'High-voltage beam on random foe.' },
    ufo_laser: { id: 'ufo_laser', name: 'UFO-Laser', cost: 220, color: '#ff5b6e', interval: 6.8, kind: 'aoe', power: 42, desc: 'Sweeps all enemies with plasma.' },
    mega_med: { id: 'mega_med', name: 'Pearl-Med', cost: 230, color: '#7affd4', interval: 5.4, kind: 'healAll', power: 42, desc: 'Heals the ENTIRE party periodically.' },
    boss_drain: { id: 'boss_drain', name: 'Drain-Byte', cost: 250, color: '#9d63ff', interval: 5.0, kind: 'drain', power: 55, desc: 'Drains enemy HP & heals weakest ally.' },
    rainbow_fan: { id: 'rainbow_fan', name: 'Neon-Fan', cost: 290, color: '#5be0ff', interval: 6.0, kind: 'aoe', power: 62, desc: 'Rainbow laser storm hits all foes!' },
    candy_bot: { id: 'candy_bot', name: 'Candy-Bot', cost: 240, color: '#ff9632', interval: 5.0, kind: 'drain', power: 58, desc: 'Halloween/Xmas drone drains HP & heals!' }
  };

  const ENEMIES = {
    gear_rat: { id: 'gear_rat', name: 'Gearrat', hp: 85, atk: 16, def: 8, spd: 14, xp: 32, tokens: 20, color: '#7f8ea6', style: 'rat', desc: 'Wind-up scout patrolling Fazbear Hills.', moves: [{ name: 'Nibble', power: 1.0 }, { name: 'Spin Gear', power: 0.72, aoe: true }] },
    mechrab: { id: 'mechrab', name: 'Mechrab', hp: 96, atk: 17, def: 11, spd: 15, xp: 35, tokens: 22, color: '#e85d4a', style: 'crab', desc: 'Snippy meadow bot with shiny pincers.', moves: [{ name: 'Pinch', power: 1.05 }, { name: 'Snap', power: 0.75, status: 'defDown' }] },
    chopper_bot: { id: 'chopper_bot', name: 'Chop-N-Roll', hp: 108, atk: 19, def: 10, spd: 15, xp: 38, tokens: 24, color: '#5da66b', style: 'bot', desc: 'Timber-cutting automaton from the woods.', moves: [{ name: 'Saw Swipe', power: 1.05 }, { name: 'Oil Leak', power: 0.72, status: 'defDown' }] },
    snow_cone: { id: 'snow_cone', name: 'Chillcone', hp: 122, atk: 21, def: 12, spd: 16, xp: 46, tokens: 28, color: '#7fd6ff', style: 'cone', desc: 'Frosty cone creature from Dusting Fields.', moves: [{ name: 'Frost Bite', power: 1.0 }, { name: 'Snowball', power: 0.78, aoe: true }] },
    quarry_crab: { id: 'quarry_crab', name: 'Scrap Crab', hp: 138, atk: 24, def: 15, spd: 15, xp: 54, tokens: 32, color: '#d97a4a', style: 'crab', desc: 'Armored dune crawler of frozen scrap.', moves: [{ name: 'Claw Clamp', power: 1.1 }, { name: 'Sand Toss', power: 0.8, status: 'atkDown' }] },
    lily_frog: { id: 'lily_frog', name: 'Bounce Frog', hp: 132, atk: 25, def: 13, spd: 20, xp: 60, tokens: 36, color: '#39b88b', style: 'frog', desc: 'Hyper spring-loaded lake jumper.', moves: [{ name: 'Slime Hop', power: 1.0 }, { name: 'Static Croak', power: 0.82, aoe: true }] },
    ballboy: { id: 'ballboy', name: 'Funhouse Imp', hp: 152, atk: 27, def: 14, spd: 22, xp: 68, tokens: 40, color: '#ff6fb5', style: 'clown', desc: 'Trickster jester from Pinwheel Funhouse.', moves: [{ name: 'Balloon Pop', power: 0.88, aoe: true }, { name: 'Pie Splat', power: 1.05, status: 'poison' }] },
    gold_endo: { id: 'gold_endo', name: 'Gold Endo', hp: 145, atk: 22, def: 20, spd: 24, xp: 140, tokens: 120, color: '#ffd45c', style: 'endo', desc: 'Rare treasure endo overflowing with Tokens!', moves: [{ name: 'Coin Toss', power: 0.9 }, { name: 'Shimmer', power: 0.75, aoe: true }] },
    tomb_ghost: { id: 'tomb_ghost', name: 'Tangle Ghost', hp: 168, atk: 29, def: 16, spd: 21, xp: 78, tokens: 46, color: '#a57bff', style: 'ghost', desc: 'Restless code spirit in Blacktomb Yard.', moves: [{ name: 'Wail', power: 0.9, aoe: true }, { name: 'Drain', power: 1.15 }] },
    sub_bug: { id: 'sub_bug', name: 'Byte Beetle', hp: 175, atk: 30, def: 17, spd: 23, xp: 82, tokens: 48, color: '#5cf29b', style: 'glitch', desc: 'Crawls inside the Sub-Tunnel wiring.', moves: [{ name: 'Short Circuit', power: 0.95, aoe: true }, { name: 'Zap', power: 1.15, status: 'stun' }] },
    mine_endo: { id: 'mine_endo', name: 'Crystal Endo', hp: 195, atk: 32, def: 19, spd: 19, xp: 92, tokens: 54, color: '#61e4ff', style: 'endo', desc: 'Glowing mineral guardian in The Deep Mine.', moves: [{ name: 'Beam Slash', power: 1.18 }, { name: 'Static Pulse', power: 0.85, status: 'stun' }] },
    pixel_wisp: { id: 'pixel_wisp', name: 'Glitch Wisp', hp: 215, atk: 36, def: 20, spd: 24, xp: 112, tokens: 70, color: '#ff4f9a', style: 'glitch', desc: 'Unstable fragment inside Flipside Core.', moves: [{ name: 'Bit Burst', power: 0.95, aoe: true }, { name: 'Corrupt', power: 1.2, status: 'defDown' }] },
    red_shade: { id: 'red_shade', name: 'Crimson Shade', hp: 230, atk: 38, def: 21, spd: 25, xp: 120, tokens: 78, color: '#ff3b5c', style: 'ghost', desc: 'Echo born beside the deep Red Lake.', moves: [{ name: 'Red Echo', power: 1.0, aoe: true }, { name: 'Sever', power: 1.28 }] },

    // Bosses
    boss_hopper: {
      id: 'boss_hopper', name: 'Glitch-Hopper', boss: true, hp: 460, atk: 26, def: 13, spd: 18, xp: 170, tokens: 125,
      color: '#ff9c33', style: 'boss_hopper', clock: 'spring', desc: 'Corrupted spring-loaded prototype guarding Fazbear Hills.',
      moves: [{ name: 'Spring Slam', power: 1.2 }, { name: 'Static Hop', power: 0.85, aoe: true }, { name: 'Reboot Surge', power: 1.35 }],
      phaseLine: 'WARNING: Hop-Protocol corrupted! Activating overdrive!'
    },
    boss_timber: {
      id: 'boss_timber', name: 'Timberjaw', boss: true, hp: 620, atk: 31, def: 16, spd: 19, xp: 230, tokens: 165,
      color: '#73b34f', style: 'boss_timber', clock: 'ember', desc: 'Giant lumberbot ruling Choppy’s Woods.',
      moves: [{ name: 'Log Crush', power: 1.25 }, { name: 'Splinter Storm', power: 0.9, aoe: true, status: 'poison' }, { name: 'Root Lock', power: 1.0, status: 'stun' }],
      phaseLine: 'Timberjaw howls through the pines — bark splits into glowing code!'
    },
    boss_frost: {
      id: 'boss_frost', name: 'Frostbite-Bot', boss: true, hp: 700, atk: 34, def: 18, spd: 18, xp: 270, tokens: 195,
      color: '#6ce2ff', style: 'boss_frost', clock: 'frost', desc: 'Cryogenic sentinel of Dusting Fields.',
      moves: [{ name: 'Glacier Punch', power: 1.3 }, { name: 'Blizzard Sweep', power: 0.95, aoe: true }, { name: 'Cryo Seal', power: 0.85, status: 'defDown' }],
      phaseLine: 'SUB-ZERO OVERRIDE: Frostbite-Bot chills the air to static!'
    },
    boss_mad_endo: {
      id: 'boss_mad_endo', name: 'Mad Endo', boss: true, hp: 780, atk: 36, def: 19, spd: 21, xp: 290, tokens: 220,
      color: '#9db1cc', style: 'endo', desc: 'Classic rogue endoskeleton hiding in Sub-Tunnel Alpha!',
      moves: [{ name: 'Turbo Wrench', power: 1.3 }, { name: 'Overclock', power: 0.96, aoe: true }, { name: 'Spark Slam', power: 1.15, status: 'stun' }],
      phaseLine: 'Mad Endo overclocks its jaw hinges!'
    },
    boss_pork: {
      id: 'boss_pork', name: 'Porkpatch', boss: true, hp: 920, atk: 38, def: 19, spd: 22, xp: 350, tokens: 250,
      color: '#f06ba8', style: 'boss_pork', clock: 'neon', desc: 'Stitched giant ringmaster of Pinwheel Funhouse.',
      moves: [{ name: 'Big Top Bash', power: 1.32 }, { name: 'Confetti Blast', power: 0.98, aoe: true }, { name: 'Encore Laugh', power: 1.1, status: 'atkDown' }],
      phaseLine: 'LADIES AND GENTLEMEN — the stage lights turn crimson!'
    },
    boss_buba: {
      id: 'boss_buba', name: 'Bubba', boss: true, hp: 1080, atk: 42, def: 21, spd: 22, xp: 400, tokens: 290,
      color: '#e6b835', style: 'boss_timber', desc: 'Ferocious gold-plated guardian of Pinwheel Circus!',
      moves: [{ name: 'Mega Crunch', power: 1.38 }, { name: 'Stomp Quake', power: 1.02, aoe: true }, { name: 'Roar', power: 0.9, status: 'atkDown' }],
      phaseLine: 'Bubba slams the circus floor — gears fly everywhere!'
    },
    boss_dread: {
      id: 'boss_dread', name: 'Dread-Endo', boss: true, hp: 1200, atk: 43, def: 22, spd: 23, xp: 460, tokens: 340,
      color: '#a970ff', style: 'boss_dread', clock: 'hollow', desc: 'Crystalline mech protecting the fifth Core Clock.',
      moves: [{ name: 'Core Cleave', power: 1.35 }, { name: 'Abyss Pulse', power: 1.02, aoe: true, status: 'defDown' }, { name: 'Lockdown', power: 1.15, status: 'stun' }],
      phaseLine: 'The Hollow Clock fractures — Dread-Endo exposes its plasma core!'
    },
    boss_malware: {
      id: 'boss_malware', name: 'Malware Chica', boss: true, hp: 1120, atk: 45, def: 21, spd: 26, xp: 440, tokens: 320,
      color: '#ffd942', style: 'boss_malware', desc: 'Glitch-infused sentinel guarding the Flipside bridge.',
      moves: [{ name: 'Corrupt Cake', power: 1.25, status: 'poison' }, { name: 'Glitch Chorus', power: 1.05, aoe: true }, { name: 'Error 404', power: 1.4 }],
      phaseLine: 'Malware Chica’s pixels scramble: "NO ONE ESCAPES THE ARCHIVE!"'
    },
    boss_nullbear: {
      id: 'boss_nullbear', name: 'NULL-BEAR', boss: true, finalBoss: true, hp: 2650, atk: 58, def: 28, spd: 26, xp: 1500, tokens: 800,
      color: '#ff3b6b', style: 'boss_nullbear', desc: 'The rogue archive debugger inside the Flipside Core.',
      moves: [
        { name: 'Overwrite', power: 1.4 },
        { name: 'Flipside Tear', power: 1.15, aoe: true },
        { name: 'Static Decree', power: 1.0, aoe: true, status: 'defDown' },
        { name: 'Delete Process', power: 1.55, status: 'stun' }
      ],
      phaseLine: 'NULL-BEAR: "You think I am a bug? I am everything you left behind!"'
    },
    boss_redbear: {
      id: 'boss_redbear', name: 'Redbear-0', boss: true, secretBoss: true, hp: 2900, atk: 62, def: 30, spd: 28, xp: 1800, tokens: 999,
      color: '#d91e36', style: 'boss_redbear', desc: 'Oldest crimson echo sleeping in Sub-Level 4.',
      moves: [
        { name: 'Crimson Bite', power: 1.48 },
        { name: 'Deep Red Echo', power: 1.2, aoe: true },
        { name: 'Consequence', power: 1.38, status: 'defDown' },
        { name: 'Nullify', power: 1.22, aoe: true, status: 'poison' }
      ],
      phaseLine: 'Redbear-0: "Turn back from the red lake... or face the source code."'
    },
    boss_cog: {
      id: 'boss_cog', name: 'Cog-Golem', boss: true, hp: 1120, atk: 40, def: 22, spd: 20, xp: 420, tokens: 300,
      color: '#e6b835', style: 'endo', clock: 'brass', desc: 'Giant brass automaton guarding the Clockwork Maze.',
      moves: [{ name: 'Gear Crush', power: 1.32 }, { name: 'Tick Storm', power: 0.96, aoe: true }, { name: 'Wind Up', power: 1.2, status: 'atkDown' }],
      phaseLine: 'Cog-Golem’s mainspring snaps into hyperdrive!'
    },
    boss_warden: {
      id: 'boss_warden', name: 'Tomb-Warden', boss: true, hp: 1350, atk: 44, def: 23, spd: 22, xp: 480, tokens: 360,
      color: '#9d63ff', style: 'ghost', clock: 'dusk', desc: 'Ancient phantom sentinel inside the Crypted Mausoleum.',
      moves: [{ name: 'Soul Sweep', power: 1.05, aoe: true }, { name: 'Hex Claw', power: 1.35, status: 'poison' }, { name: 'Chill', power: 1.0, status: 'spdDown' }],
      phaseLine: 'The mausoleum lanterns blaze violet as Tomb-Warden awakens!'
    },
    boss_yeti: {
      id: 'boss_yeti', name: 'Frost-Titan', boss: true, hp: 960, atk: 38, def: 20, spd: 19, xp: 340, tokens: 260,
      color: '#88e8ff', style: 'boss_frost', desc: 'Optional ice juggernaut lurking inside Frozen Cavern.',
      moves: [{ name: 'Avalanche', power: 1.0, aoe: true }, { name: 'Icicle Slam', power: 1.35, status: 'stun' }],
      phaseLine: 'Frozen Cavern trembles — Frost-Titan unleashes a blizzard!'
    },
    boss_pearl: {
      id: 'boss_pearl', name: 'Abyssal Sentinel', boss: true, hp: 1040, atk: 39, def: 21, spd: 21, xp: 360, tokens: 280,
      color: '#4de3c8', style: 'crab', desc: 'Armored guardian of Pearl Grotto beneath Lilygear Lake.',
      moves: [{ name: 'Tidal Snap', power: 1.34 }, { name: 'Maelstrom', power: 1.0, aoe: true, status: 'defDown' }],
      phaseLine: 'Deep currents surge around the Abyssal Sentinel!'
    },
    boss_auto: {
      id: 'boss_auto', name: 'Auto-Chipper 2.0', boss: true, hp: 1520, atk: 47, def: 24, spd: 24, xp: 520, tokens: 400,
      color: '#5cf29b', style: 'bot', desc: 'Infamous upgraded woodchipper waiting in Sub-Tunnel Beta!',
      moves: [{ name: 'Saw Vortex', power: 1.12, aoe: true }, { name: 'Shredder', power: 1.45, status: 'defDown' }],
      phaseLine: 'Auto-Chipper 2.0 revs its twin blades to maximum RPM!'
    },
    boss_geist: {
      id: 'boss_geist', name: 'Geist-Matriarch', boss: true, hp: 1950, atk: 52, def: 26, spd: 25, xp: 680, tokens: 520,
      color: '#ff9632', style: 'boss_malware', clock: 'void', desc: 'Halloween phantom queen guarding the 8th Core Clock!',
      moves: [{ name: 'Pumpkin Nova', power: 1.14, aoe: true, status: 'poison' }, { name: 'Void Scream', power: 1.42, status: 'stun' }, { name: 'Ectoplasm', power: 1.05, aoe: true }],
      phaseLine: 'Geist-Matriarch laughs across the void — the 8th Clock trembles!'
    },
    boss_jackoking: {
      id: 'boss_jackoking', name: 'Jack-O-King', boss: true, hp: 1650, atk: 46, def: 22, spd: 23, xp: 620, tokens: 480,
      color: '#ff7b1c', style: 'boss_malware', seasonal: 'halloween', desc: 'Monarch of the Pumpkin Patch — burns with autumn fire!',
      moves: [{ name: 'Inferno Squash', power: 1.16, aoe: true, status: 'poison' }, { name: 'Lantern Cleave', power: 1.42 }, { name: 'Spooky Hex', power: 1.02, aoe: true, status: 'defDown' }],
      phaseLine: 'Jack-O-King blazes bright orange! "TRICK OR DEFEAT!"'
    },
    boss_krampus: {
      id: 'boss_krampus', name: 'Frost-Krampus', boss: true, hp: 1750, atk: 48, def: 24, spd: 24, xp: 650, tokens: 500,
      color: '#6ce2ff', style: 'boss_frost', seasonal: 'christmas', desc: 'Colossal winter guardian ruling Santa’s Toyland!',
      moves: [{ name: 'Coal Storm', power: 1.15, aoe: true, status: 'spdDown' }, { name: 'Sleigh Smash', power: 1.44, status: 'stun' }, { name: 'Blizzard Howl', power: 1.05, aoe: true }],
      phaseLine: 'Frost-Krampus shakes icicles from its coat! "NAUGHTY LIST!"'
    }
  };

  const MEMORY_LOGS = {
    log1: { id: 'log1', zone: 'Fazbear Hills', title: 'Log #01: Draft Meadow', text: 'Before the second patch shipped, the sky above Fazbear Hills was rebuilt three times. Old prototypes were pushed beneath the grass layer into the Flipside.' },
    log2: { id: 'log2', zone: "Choppy's Woods", title: 'Log #02: Cancelled Update', text: 'Archive entry: "Do not erase the leftover animatronic echoes. If the Five Clocks stop spinning, the echoes will wake believing they were abandoned."' },
    log3: { id: 'log3', zone: 'Dusting Fields', title: 'Log #03: Who Is NULL-BEAR?', text: 'NULL-BEAR started as Fredbear’s backup memory core — built to remember every erased line and unfinished town. Grief turned its debugger hostile.' },
    log4: { id: 'log4', zone: 'Pinwheel Funhouse', title: 'Log #04: The Patch Key', text: 'Destroying NULL-BEAR only forces a hard reset. Reading these logs unlocks the Reconciliation Patch — merging surface and Flipside peacefully.' },
    log5: { id: 'log5', zone: 'Blacktomb Yard', title: 'Log #05: Beneath the Red Lake', text: 'Old Man Consequences watches the deepest pier. A Red Pearl hides in the red currents — opening Sub-Level 4 beneath the mine.' },
    log6: { id: 'log6', zone: 'Sub-Tunnel Alpha', title: 'Log #06: Under the Grass', text: 'Every tree and rock sits atop green wireframes. Stepping into glitches isn’t a mistake — it’s how the Flipside breathes.' },
    log7: { id: 'log7', zone: 'Pinwheel Circus', title: 'Log #07: The Coliseum', text: 'Before the storm, animatronics sparred in the Circus Coliseum for Tokens and glory. Even now, the champions welcome a worthy challenger.' },
    log8: { id: 'log8', zone: 'Red Lake', title: 'Log #08: Quiet Ending', text: 'When the fighting stops, someone still has to listen to the ripples. Old Man Consequences kept a seat waiting for Freddy.' }
  };

  const CLOCK_INFO = {
    spring: { id: 'spring', name: 'Spring Clock', zone: 'Fazbear Hills' },
    ember: { id: 'ember', name: 'Ember Clock', zone: "Choppy's Woods" },
    frost: { id: 'frost', name: 'Frost Clock', zone: 'Dusting Fields' },
    neon: { id: 'neon', name: 'Neon Clock', zone: 'Pinwheel Funhouse' },
    brass: { id: 'brass', name: 'Brass Clock', zone: 'Clockwork Maze' },
    dusk: { id: 'dusk', name: 'Dusk Clock', zone: 'Crypted Mausoleum' },
    hollow: { id: 'hollow', name: 'Hollow Clock', zone: 'The Deep Mine' },
    void: { id: 'void', name: 'Void Clock', zone: 'Geist Lair' }
  };

  const SIDE_QUESTS = [
    { id: 'q_battles', npc: 'Fredbear', title: 'Clear the Glitch Tide', desc: 'Win 6 battles across Animatronica.', target: 6, metric: 'battlesWon', reward: { tokens: 120, items: { mega_cake: 1 } }, rewardLabel: '120T + Mega-Cake' },
    { id: 'q_fish', npc: 'DeeDee', title: 'Angler Challenge', desc: 'Catch 3 treasures at Lilygear Lake.', target: 3, metric: 'fishCount', reward: { tokens: 160, byte: 'mega_med' }, rewardLabel: '160T + Pearl-Med Byte' },
    { id: 'q_heroes', npc: 'Toy Freddy', title: 'Assemble the Stage', desc: 'Unlock 12 playable animatronics.', target: 12, metric: 'heroCount', reward: { tokens: 200, chip: 'auto_shield' }, rewardLabel: '200T + Auto-Shield' },
    { id: 'q_logs', npc: 'Puppet', title: 'Archive Keeper', desc: 'Decrypt 4 Memory Logs.', target: 4, metric: 'logCount', reward: { tokens: 220, chip: 'freddle_boost' }, rewardLabel: '220T + Byte Turbo' },
    { id: 'q_clocks', npc: 'Springtrap', title: 'Clockwork Mastery', desc: 'Recover 5 Core Clocks.', target: 5, metric: 'clockCount', reward: { tokens: 260, chip: 'pizza_fury' }, rewardLabel: '260T + Pizza: Fury' },
    { id: 'q_coliseum', npc: 'Lolbit Arena', title: 'Arena Challenger', desc: 'Clear 3 rounds of the Coliseum.', target: 3, metric: 'coliseumWave', reward: { tokens: 320, byte: 'rainbow_fan' }, rewardLabel: '320T + Neon-Fan Byte' }
  ];

  const COLISEUM_WAVES = [
    { name: 'Round 1: Meadow Duo', enemies: ['boss_hopper', 'gold_endo'], tokens: 120 },
    { name: 'Round 2: Timber & Frost', enemies: ['boss_timber', 'boss_frost'], tokens: 200 },
    { name: 'Round 3: Cavern & Grotto', enemies: ['boss_yeti', 'boss_pearl'], tokens: 260 },
    { name: 'Round 4: Circus Icons', enemies: ['boss_pork', 'boss_buba'], tokens: 340 },
    { name: 'Round 5: Brass & Dusk', enemies: ['boss_cog', 'boss_warden'], tokens: 420 },
    { name: 'Round 6: Flipside Apex', enemies: ['boss_auto', 'boss_geist'], tokens: 580 }
  ];

  const ACHIEVEMENTS = [
    { id: 'first_win', name: 'First Victory', desc: 'Win your first battle.' },
    { id: 'recruit_8', name: 'Party Builder', desc: 'Recruit 8 or more animatronics.' },
    { id: 'recruit_16', name: 'Full Stage Crew', desc: 'Recruit 16 or more animatronics.' },
    { id: 'recruit_24', name: 'All-Star Roster', desc: 'Unlock all 24 playable animatronics!' },
    { id: 'clocks_5', name: 'Clockwork Hero', desc: 'Recover all 8 Core Clocks.' },
    { id: 'logs_5', name: 'Flipside Scholar', desc: 'Decrypt 5+ Memory Logs.' },
    { id: 'pearl', name: 'Crimson Catch', desc: 'Reel in the Red Pearl at Lilygear Lake.' },
    { id: 'coliseum', name: 'Coliseum Champion', desc: 'Clear all 4 rounds of the Circus Coliseum.' },
    { id: 'ending_true', name: 'Patch Applied', desc: 'Unlock the True Ending.' },
    { id: 'ending_secret', name: 'Rest by the Lake', desc: 'Unlock the Secret O.M.C. Ending.' },
    { id: 'team_swap', name: 'Tag Team!', desc: 'Swap between Team 1 and Team 2 mid-battle.' },
    { id: 'arcade_star', name: 'Cupcake Ace', desc: 'Score 15+ in Cupcake Dash arcade mini-game.' },
    { id: 'random_ambush', name: 'Sudden Static', desc: 'Win a random overworld chance encounter.' },
    { id: 'challenger_win', name: 'Duelist', desc: 'Defeat a NEW CHALLENGER duel!' },
    { id: 'hard_clear', name: 'Crown of Steel', desc: 'Defeat NULL-BEAR on Hard Mode.' },
    { id: 'skill_first', name: 'Power Up!', desc: 'Unlock your first Skill Tree node.' },
    { id: 'skill_max', name: 'Grandmaster', desc: 'Unlock 8+ Skill Tree nodes.' },
    { id: 'halloween_clear', name: 'Pumpkin Royalty', desc: 'Defeat Jack-O-King in Pumpkin Patch.' },
    { id: 'christmas_clear', name: 'Winter Hero', desc: 'Defeat Frost-Krampus in Santa’s Toyland.' }
  ];

  const SKILL_TREE = [
    // Striker branch (Red)
    { id: 'atk1', branch: 'Striker', tier: 1, cost: 1, req: null, name: 'Sharp Claws', color: '#ff5b6e', desc: '+10% party ATK permanently.' },
    { id: 'atk2', branch: 'Striker', tier: 2, cost: 1, req: 'atk1', name: 'Crit Spark', color: '#ff5b6e', desc: '+8% critical hit chance.' },
    { id: 'atk3', branch: 'Striker', tier: 3, cost: 2, req: 'atk2', name: 'Power Surge', color: '#ff5b6e', desc: '+15% total skill & attack damage.' },
    { id: 'atk4', branch: 'Striker', tier: 4, cost: 2, req: 'atk3', name: 'Apex Strike', color: '#ff5b6e', desc: '+20% party ATK permanently!' },
    // Guardian branch (Green)
    { id: 'def1', branch: 'Guardian', tier: 1, cost: 1, req: null, name: 'Plush Plating', color: '#5cf29b', desc: '+12% Max HP for all heroes.' },
    { id: 'def2', branch: 'Guardian', tier: 2, cost: 1, req: 'def1', name: 'Reinforced Endo', color: '#5cf29b', desc: '+12% party DEF permanently.' },
    { id: 'def3', branch: 'Guardian', tier: 3, cost: 2, req: 'def2', name: 'Battle Regen', color: '#5cf29b', desc: 'Recover 5% HP each ally turn.' },
    { id: 'def4', branch: 'Guardian', tier: 4, cost: 2, req: 'def3', name: 'Unbreakable', color: '#5cf29b', desc: '+20% Max HP & start battles shielded!' },
    // Flipside branch (Cyan)
    { id: 'flp1', branch: 'Flipside', tier: 1, cost: 1, req: null, name: 'Swift Gears', color: '#5be0ff', desc: '+12% SPD & faster ATB charge.' },
    { id: 'flp2', branch: 'Flipside', tier: 2, cost: 1, req: 'flp1', name: 'Treasure Eye', color: '#5be0ff', desc: '+25% XP & Faz Tokens from battles.' },
    { id: 'flp3', branch: 'Flipside', tier: 3, cost: 2, req: 'flp2', name: 'Byte Overclock', color: '#5be0ff', desc: 'Equipped Bytes fire 22% faster.' },
    { id: 'flp4', branch: 'Flipside', tier: 4, cost: 2, req: 'flp3', name: 'Master Hacker', color: '#5be0ff', desc: '+12% ALL stats & +12% Crit!' }
  ];

  const DIALOGUES = {
    fredbear_intro: [
      { speaker: 'Fredbear', sprite: 'fredbear', tag: 'Act I', text: 'Freddy! Thank goodness you woke up. Look around — the Flipside is bleeding straight through Fazbear Hills!' },
      { speaker: 'Fredbear', sprite: 'fredbear', tag: 'Act I', text: 'A rogue archive entity called NULL-BEAR shattered the 8 Core Clocks holding Animatronica together.' },
      { speaker: 'Fredbear', sprite: 'fredbear', tag: 'Act I', text: 'Defeat Glitch-Hopper to recover the Spring Clock! Keep an eye out for Challengers, Memory Logs, Sub-Tunnels, and Lolbit’s Bytes!' }
    ],
    fredbear_progress: [
      { speaker: 'Fredbear', sprite: 'fredbear', tag: 'Guide', text: 'There are 31 heroes, 20 regions, 8 boss Core Clocks and 20 hidden timepieces. Forge gear from foes and gather 16 logs to find the other final boss!' },
      { speaker: 'Fredbear', sprite: 'fredbear', tag: 'Tip', text: 'Use Warp Pads or press M to travel fast. Once all 8 Clocks shine, the Flipside Core opens in the Deep Mine.' }
    ],
    fredbear_ready: [
      { speaker: 'Fredbear', sprite: 'fredbear', tag: 'Act V', text: 'Every Core Clock is restored! The Flipside Core portal in the Deep Mine is wide open.' },
      { speaker: 'Fredbear', sprite: 'fredbear', tag: 'Act V', text: 'If you decrypted at least 3 Memory Logs, we can reconcile NULL-BEAR instead of deleting it. Good luck!' }
    ],
    deedee_lake: [
      { speaker: 'DeeDee', sprite: 'deedee', tag: 'Fishing Pier', text: 'Heya! The currents at Lilygear Lake are buzzing with Flipside loot and tokens!' },
      { speaker: 'DeeDee', sprite: 'deedee', tag: 'Fishing Pier', text: 'Wanna cast a line? Catch the glowing Red Pearl to visit Old Man Consequences’ Red Lake & Sub-Level 4!' }
    ],
    omc_lake: [
      { speaker: 'Old Man Consequences', sprite: 'omc', tag: 'Sub-Level Clue', text: 'Leave the demon to his demons... or do you still carry curiosity, little bear?' },
      { speaker: 'Old Man Consequences', sprite: 'omc', tag: 'Secret Ending', text: 'Catch the Red Pearl at DeeDee’s pier, then enter the crimson door in the Deep Mine to visit Sub-Level 4.' }
    ],
    omc_has_pearl: [
      { speaker: 'Old Man Consequences', sprite: 'omc', tag: 'Secret Ready', text: 'You hold the Red Pearl. Sub-Level 4 beneath the Deep Mine will yield to you now.' },
      { speaker: 'Old Man Consequences', sprite: 'omc', tag: 'Secret Ready', text: 'Walk carefully by the red lake — Redbear-0 waits where the code ends.' }
    ],
    ramble_200: (() => {
      const openings = [
        "Whoa there, slow down! Grab a seat by the pond. Have I ever told you the story about the Tuesday I tried to microwave a Faz-pizza?",
        "Oh, you're STILL here! Wonderful! Most travelers sprint past at 9.4 tiles per second and never appreciate a good anecdote.",
        "Before you click Next again, take a deep breath. You know who never rushed? My good friend Orville.",
        "Hold on, hold on — don't reach for the Escape key yet! We haven't even gotten to the part with the sourdough bread.",
        "Sit down, Freddy. Well, I suppose Bonnie and Chica can sit too. There's plenty of digital grass to go around."
      ];
      const stories = [
        "So Orville and I were sitting on a park bench in Fazbear Hills, watching these very pixelated ducks glide across the pond.",
        "Now, the thing about pixelated ducks is you never know if they're actually ducks or just misplaced ambient particles from Choppy's Woods.",
        "Anyway, Orville reaches into his vest pocket and pulls out a crumpled napkin wrapped around half a rye sandwich.",
        "I said to him, 'Orville, my friend, why rye? Nobody voluntarily feeds a duck rye bread on a windy afternoon.'",
        "He looked at me with those shiny glossy eyes and said, 'The crusts build character.' Can you believe that?",
        "I laughed so hard a springlock nearly popped right out of my collar. Not really, of course, I'm a pixel fisherman — metaphorically speaking.",
        "Which actually reminds me of a second story, about the time Lolbit tried to sell me a Byte that only beeped at 3 in the morning.",
        "It didn't shoot lasers, it didn't heal, it didn't even shield the party. It just hovered behind my shoulder and whispered, 'buy more pizza.'",
        "I asked Lolbit for a refund and Lolbit handed me a coupon for five percent off a coupon. Classic Glitch Booth economics.",
        "You know, speaking of economics, did you check out that Gredex storefront yet? The permanent Remove Ads Pass is just $2.99 in the simulated checkout.",
        "Back in my day, if a five-second video ad popped up mid-dungeon, we didn't complain. We just squinted politely and waited for the countdown.",
        "Of course, back in my day, the Skill Tree wasn't even a tree — it was just a loose sticky note taped to Fredbear's hat.",
        "Fredbear used to say, 'Keep your Clocks shiny and your Bytes charged.' He never said anything about the giant blinking red fish in Lilygear Lake.",
        "I tried catching that Red Pearl once! Hooked my own left boot instead. Twice. On the third cast I hooked Orville's boot.",
        "To this day we don't know how Orville's boot got to Lilygear Lake. He wasn't even on that map! Probably used a Glitch Tree.",
        "Oh, you know about the Glitch Trees, don't you? You just walk right into a flickering sapling and suddenly you're in a spooky Sub-Tunnel.",
        "Kids today have it so easy. Teleporting straight to Pinwheel Circus without even hiking past three packs of Gearrats.",
        "Now Gearrats — bless their tiny metallic hearts — they think they're so tough when they're cruising across the main path at 1.5 tiles a second.",
        "I told a Gearrat once, 'Son, you're level one in Fazbear Hills.' It bit my fishing rod right in half anyway. Respect.",
        "And don't even get me started on Hard Mode! One minute you're breezing through, next minute a boss hits Phase 2 at 60% HP and heals itself.",
        "I watched a whole Team 2 wipe in three seconds flat. Luckily somebody finally fixed it so Team 1 tags back in instead of instant WASTED!",
        "Speaking of WASTED, that giant red banner really hits hard when the drums drop. Makes you rethink every Guard turn you skipped.",
        "My personal strategy? Just stand right here beside the grass and never enter a battle. Undefeated since launch!",
        "Wait — where was I? Oh right! The rye sandwich! No, wait, I was talking about my cousin's arcade high score in Cupcake Dash.",
        "He claims he scored 40 points with his eyes closed, but we all saw him tilting the cabinet and unplugging the glitch blocks.",
        "Nobody believes me when I say the Pumpkin Patch and Santa's Toyland both sit right north of this very meadow.",
        "October and December holding hands in the same map loader! You walk ten steps left it's haunted, ten steps right it's peppermint cocoa.",
        "I asked Jack-O-King and Frost-Krampus if they ever argue about the thermostat. Apparently they settled it at a crisp 48 degrees.",
        "Brisk, yes. Good weather for a cardigan, provided your animatronic chassis doesn't rust in the sleet.",
        "You know what NEVER rusts? A good story. Or titanium endoskeletons, probably, though I wouldn't know — I lost the manual.",
        "Wait a second... did you notice my voice hasn't stopped yet? I told you I had a lot to catch up on!",
        "Sometimes travelers open the Wiki in another tab just to check which save slot has the missing Memory Logs.",
        "Oh yes, I know about the Save Slot Selector! Very fancy. Little green checkmarks everywhere, showing off how many trophies you earned.",
        "Does the Wiki have a checkmark for sitting through all two hundred lines of my stories? Maybe it should! Somebody write that down.",
        "While we're here, let me explain the difference between Active ATB and Wait ATB using an analogy about pancakes."
      ];
      const tangents = [
        "Imagine every pancake is an enemy turn. On Active mode, the griddle keeps flipping them while you're still looking for the syrup.",
        "On Wait mode, the whole kitchen politely freezes in time while you debate whether Pizza Wheel or Bash Jam sounds cooler.",
        "Personally, I prefer syrup — wait, no, I prefer butter. Actually, Exotic Butters. That's a legally distinct breakfast item.",
        "My friend Orville once put hot sauce on a blueberry muffin by mistake and called it 'Nightmare Mode Breakfast.'",
        "He took one bite, stared directly into the sun, and didn't blink for forty-five minutes. Truly inspirational fortitude.",
        "Speaking of blinking, you haven't blinked once since line twenty! Go ahead, blink. I'll wait right here — I literally can't leave.",
        "Sometimes I wonder what happens in the Flipside when nobody is playing. Do the chests close themselves? Do the fountains refill?",
        "Does Glitch-Hopper stretch its knees before patrolling back and forth between tile nine and tile fourteen? I'd like to think so.",
        "We all have our roles to play. Some heroes carry guitars, some carry cupcakes, and some old fellows stand in the grass telling 200 lines.",
        "Wait — what if you're playing on Nuzlocke right now? Don't worry, dialogue can't deal damage. Only boredom can, and boredom isn't fatal.",
        "Unless you're reading this at 2 AM, in which case I highly recommend a glass of water and maybe saving in Slot 1 afterward.",
        "Did you know this whole game runs in ordered classic script tags with zero build step? Marvelous engineering. Orville would weep.",
        "He wouldn't understand a single word of it, of course, because he still prints out his emails and mails them in envelopes.",
        "I tried explaining localStorage to him once. He thought it was the pantry where we keep the extra Fazbear Party Cups.",
        "To be fair, the pantry IS where we keep the extra cups. We just don't store your defeated bosses next to the napkins.",
        "Hold everything — I just remembered the BEST part of the story! No, wait, that was a sneeze. False alarm. Carry on.",
        "Let's see... where were those ducks again? Oh, yes, paddling in a neat little circle pretending the water isn't just a blue tile.",
        "Sometimes I toss a single pixel of bread at them and watch it vanish without a splash sound. Magic, pure magic.",
        "One time I tossed a Mega Pizza token by accident. The duck swallowed it whole and instantly leveled up to Level 30.",
        "Don't go looking for a Level 30 duck, though. He migrated north into Santa's Toyland and opened a bed-and-breakfast.",
        "Very reasonable rates! Only 15 tokens a night, free continental gear grease, and strictly no screeching Balloon Boys after midnight.",
        "Speaking of Balloon Boy — 'Hi! Hello!' — lovely kid, terrible volume control. Once scared three Withereds straight out of the woods.",
        "Withered Bonnie just shrugged and said he didn't have the face for drama anymore. Classic Bonnie. Always cracking dry jokes.",
        "Now Springtrap? Different energy altogether. Shows up to the picnic late, mutters about the Flipside, eats the last slice of pepperoni.",
        "Still, you can't beat his Springlock slam when a boss starts charging up Overdrive. Good to have on the roster.",
        "Have you unlocked all thirty animatronics yet? I lost count somewhere around Nightmarionne and Elf Chica.",
        "Thirty heroes is a lot of birthday cakes to remember! I barely remember whether today is Tuesday or the third of Glitch-tember.",
        "Let me check my pocket watch... ah, it's broken. NULL-BEAR shattered eight clocks and somehow mine was clock number nine.",
        "Nobody quests for clock number nine. It doesn't even tick; it just hums the title screen theme slightly off-key.",
        "Hmm-hmm-hmm... okay, I'll spare you my humming. Even I have standards inside a locked dialogue box.",
        "You know what I appreciate about you? You haven't refreshed the browser tab yet! That takes genuine, admirable stubbornness.",
        "If you DO refresh the tab, you'll lose your spot right here and have to start over at line one. Wouldn't want that, now would we?",
        "So let's keep rolling! Just you, me, the breeze, and the faint smell of freshly patched JavaScript.",
        "Oh! Did I ever mention the time I tried fishing in Red Lake with a spaghetti noodle? Caught a memory log by accident!",
        "The memory log just said: 'Stop fishing with pasta.' Honestly, solid advice for any aspiring adventurer."
      ];
      const fakeOuts = [
        "Anyway, to wrap this whole thing up in one quick sentence... — oh! Wait! That reminds me of another quick thing!",
        "So the moral of the story is simple: never... — hold on, did I tell you about the squirrel on the roof?",
        "And THAT brings us to the very end! Almost. Except for the epilogue. And the sequel to the epilogue.",
        "I promise I'm nearly finished! Give me, oh, roughly a few dozen more sentences of pure unfiltered wisdom.",
        "Just one last thought before you go — well, one last thought PLUS the footnotes. Always read the footnotes!"
      ];
      const milestones = {
        1: "OH! A visitor! Finally! Sit right down — I have a VERY important, 200-line story to share and I'm locking the exit until we finish!",
        2: "Don't try pressing Escape, my friend. The door is bolted shut with pure narrative tension. Enjoy the ride!",
        10: "Line 10 already! See how fast time flies when you're trapped in sunny Fazbear Hills listening to an old man?",
        25: "Quarter of a hundred lines down! You're an absolute champion. Here, stretch your fingers — 175 to go!",
        50: "LINE 50! We're officially 25% done! Most players rage-quit around line 34, right after the duck anecdote.",
        69: "Line 69. Nice. Okay, moving swiftly along like a respectable pixel gentleman.",
        75: "Three-quarters of a hundred! We haven't even reached the climax of the rye sandwich story yet!",
        100: "HALFWAY THERE!! LINE 100 OF 200!! Give yourself a round of applause! Only ONE HUNDRED more lines to survive!",
        123: "Line 123 — easy as A-B-C! Unless you're trying to escape this dialogue box, in which case it is distinctly NOT easy.",
        140: "Line 140! Somewhere out there, Glitch-Hopper is probably taking a nap waiting for you to finish talking to me.",
        150: "LINE 150!! 75% COMPLETE! Your spacebar / click finger deserves a medal of honor and a warm Faz-Pizza.",
        175: "Only 25 lines left! Wait — did I say 25? I meant a brisk, delightful twenty-five-line sprint to freedom!",
        190: "TEN LINES LEFT! (Counting this one, that's... wait, eleven? Math was never Orville's strong suit either.)",
        195: "Five lines to go! Can you smell the freedom? It smells faintly like freshly mown meadow tiles.",
        198: "Line 198! Remember: never trust a duck carrying rye bread, never skip a save slot, and always swap to Team 2!",
        199: "Line 199! Just one tiny final word of wisdom between you and the sweet reward waiting on the other side...",
        200: "LINE 200!! You actually sat through ALL 200 lines! Bravo, legend! Take 500 Faz Tokens and +1 Skill Point — you EARNED it!"
      };
      const lines = [];
      for (let i = 1; i <= 200; i++) {
        let text = milestones[i];
        if (!text) {
          if (i % 20 === 15) {
            text = fakeOuts[Math.floor(i / 20) % fakeOuts.length];
          } else if (i < 60) {
            const base = i <= 6 ? openings[(i - 3 + openings.length) % openings.length] : stories[(i * 7) % stories.length];
            text = base;
          } else if (i < 130) {
            text = stories[(i * 3) % stories.length];
          } else {
            text = tangents[(i * 5) % tangents.length];
          }
          // Guarantee every single one of the 200 lines is distinct
          if (lines.some(l => l.text === text)) {
            const flavor = [
              `(Still line ${i}!)`,
              `Now where was I? Ah yes — point #${i}:`,
              `Speaking strictly of line ${i},`,
              `As Orville noted around line ${i},`,
              `For the record at line ${i},`,
              `Just checking in at ${i}/200 —`,
              `Oh, and footnote #${i}:`,
              `While we're at line ${i}/200,`
            ];
            text = `${flavor[i % flavor.length]} ${text}`;
          }
        }
        lines.push({
          speaker: 'Old Man Ramble',
          sprite: 'omc',
          tag: `🔒 Line ${i} / 200`,
          text
        });
      }
      return lines;
    })()
  };

  const ENDINGS = {
    true: {
      title: 'TRUE ENDING — "Patch Applied"',
      color: '#5cf29b',
      paragraphs: [
        'As the Chronarch falls, your decrypted memories swirl into the restored timeline like golden fireflies.',
        'Fredbear restores the shattered archive while Freddy protects the last memory anchors.',
        'The Chronarch’s fractured clock dissolves into calm cyan harmony. The forgotten prototypes aren’t deleted anymore — they become part of the living world beneath Fazbear Hills.',
        'Under bright blue skies, the animatronics gather around the restored Clocktower. Animatronica is whole at last.'
      ]
    },
    normal: {
      title: 'NORMAL ENDING — "Hard Reset"',
      color: '#5be0ff',
      paragraphs: [
        'With a final burst of light, NULL-BEAR shatters into harmless pixels and vanishes back into the void.',
        'The Eight Core Clocks lock back into rhythm. Fazbear Hills turns warm and bright again, and the party celebrates their victory.',
        'Yet late at night, Fredbear hears a faint hum beneath the grass... Decoding 16 Memory Logs would have revealed the Chronarch and another way to save the archive.'
      ]
    },
    secret: {
      title: 'SECRET ENDING — "Sub-Level 4 (O.M.C.)"',
      color: '#ff5b6e',
      paragraphs: [
        'Redbear-0 falls silent beside the crimson lake. Behind it, Old Man Consequences nods slowly and lowers his fishing line into the red ripples.',
        '"Not every world needs to keep fighting," he whispers. "Sometimes the kindest ending is simply to sit by the lake and rest."',
        'Your party watches the static horizon turn peacefully red and gold — forever remembered beyond the Flipside.'
      ]
    }
  };

  const RECRUIT_QUOTES = {
    toy_freddy: 'I was trying to finish a game of Five Nights with Mr. Hugs... alright, I’ll help!',
    toy_bonnie: 'Whoa, glitches almost scrambled my guitar! Mind if I jam with your squad?',
    toy_chica: 'You won’t get tired of my cupcake heals, I promise!',
    withered_bonnie: 'Time to face the facts — NULL-BEAR broke our clocks. Let’s fix them.',
    withered_foxy: 'Yarr, me hook’s still sharp enough to tear through static bots!',
    foxy: 'Arrr, ye actually showed up! My hook’s itching to slice some static bots!',
    mangle: 'Kzzzt—so glad to find friendly faces in the pines! Ready to tangle with trouble!',
    puppet: 'The strings of the Flipside bend strangely today. I will protect your team.',
    balloon_boy: 'Hi! Hello! Want some balloons for the battle?',
    springtrap: 'Don’t look so shocked. Even I don’t want this world deleted. Count me in.',
    phantom_freddy: 'We slipped out of the smoke to help stop the rewrite.',
    phantom_mangle: 'Kzzzt—static fights static! Let’s shred those glitches!',
    nightmare_freddy: 'These graveyard ghosts stole our quiet! Let’s bring the Freddles.',
    nightmare_bonnie: 'Ready to shake the whole mine apart!',
    nightmare_fredbear: 'You proved yourself worthy. Let me lend my jaws to your squad.',
    nightmare: 'The darkest dream fights beside you now.',
    circus_baby: 'The funhouse lights stopped working... Good thing you’re here. I’m joining!',
    funtime_foxy: 'Showtime! Nobody heals in style quite like me!',
    ennard: 'All of us agreed — this world deserves to stay online.',
    golden_freddy: 'IT’S ME. You found the hidden Flipside seam. Let me lend my strength.',
    shadow_bonnie: '01001000 01001001. The code calls for balance. I’ll guide you through the void.',
    jack_o_bonnie: 'Trick or treat! Ready to light up the Flipside with pumpkin fire?',
    nightmarionne: 'Halloween never truly ends beneath the hills. I will walk beside you.',
    grim_foxy: 'Let the inferno burn the glitches straight out of Animatronica!',
    santa_freddy: 'Ho ho ho! Looks like NULL-BEAR landed on the naughty list!',
    frost_bonnie: 'Let’s chill those bugs solid and save Winterfest!',
    elf_chica: 'Fresh cookies & peppermint shields coming right up!'
  };

  const ZONE_ORDER = [
    'hills', 'halloween', 'christmas', 'woods', 'subtunnel', 'dusting', 'frozencavern', 'lake', 'pearlgrotto', 'redlake',
    'funhouse', 'circus', 'clockmaze', 'yard', 'mausoleum', 'mine', 'subtunnel_b', 'geistlair',
    'sublevel4', 'flipside'
  ];

  const SKINS = {
    // Common (55%)
    sepia_retro: { id: 'sepia_retro', name: 'Sepia Retro', rarity: 'common', color: '#c4a47c', filter: 'sepia(0.85) contrast(1.08) brightness(0.96)', glow: null, desc: 'Warm vintage Fazbear photo tint.' },
    mint_fresh: { id: 'mint_fresh', name: 'Mint Fresh', rarity: 'common', color: '#6fffe9', filter: 'hue-rotate(115deg) saturate(1.15) brightness(1.05)', glow: '#6fffe9', desc: 'Cool peppermint pastel palette.' },
    bubblegum: { id: 'bubblegum', name: 'Bubblegum Pop', rarity: 'common', color: '#ff85c0', filter: 'hue-rotate(285deg) saturate(1.35) brightness(1.08)', glow: '#ff85c0', desc: 'Bright candy-pink arcade tint.' },
    midnight: { id: 'midnight', name: 'Midnight Shift', rarity: 'common', color: '#6c8eff', filter: 'hue-rotate(205deg) brightness(0.82) contrast(1.18)', glow: '#4f73ff', desc: 'Dark 12AM security-office blue.' },
    // Rare (28%)
    golden_chrome: { id: 'golden_chrome', name: 'Golden Chrome', rarity: 'rare', color: '#ffd45c', filter: 'sepia(0.95) saturate(2.3) brightness(1.12) contrast(1.16)', glow: '#ffd45c', desc: 'Polished metallic gold plating.' },
    cyber_cyan: { id: 'cyber_cyan', name: 'Cyber Cyan', rarity: 'rare', color: '#38e8ff', filter: 'hue-rotate(155deg) saturate(1.9) contrast(1.22) brightness(1.06)', glow: '#38e8ff', desc: 'Electric neon Flipside armor.' },
    shadow_void: { id: 'shadow_void', name: 'Shadow Void', rarity: 'rare', color: '#b87cff', filter: 'brightness(0.45) contrast(1.55) saturate(1.4) drop-shadow(0 0 6px #9c4dff)', glow: '#9c4dff', desc: 'Silhouette wrapped in dark violet aura.' },
    toxic_slime: { id: 'toxic_slime', name: 'Toxic Slime', rarity: 'rare', color: '#7dff4a', filter: 'hue-rotate(78deg) saturate(2.15) contrast(1.18) brightness(1.06)', glow: '#7dff4a', desc: 'Radioactive arcade green sheen.' },
    // Epic (13%)
    neon_synth: { id: 'neon_synth', name: 'Neon Synthwave', rarity: 'epic', color: '#ff4fd8', filter: 'hue-rotate(265deg) saturate(2.4) contrast(1.3) brightness(1.08)', glow: '#ff4fd8', desc: 'High-contrast magenta vaporwave glow.' },
    inferno_lava: { id: 'inferno_lava', name: 'Inferno Lava', rarity: 'epic', color: '#ff5d2e', filter: 'sepia(0.75) hue-rotate(-32deg) saturate(3.1) contrast(1.28) brightness(1.05)', glow: '#ff5d2e', desc: 'Blazing magma embers & orange aura.' },
    frost_prism: { id: 'frost_prism', name: 'Frost Prism', rarity: 'epic', color: '#9cf6ff', filter: 'hue-rotate(175deg) saturate(1.6) brightness(1.24) contrast(1.15)', glow: '#9cf6ff', desc: 'Icy crystalline shimmer & cool mist.' },
    // Legendary (4%)
    rainbow_glitch: { id: 'rainbow_glitch', name: 'Rainbow Glitch', rarity: 'legendary', color: '#ffd45c', filter: 'saturate(2.2) contrast(1.28) brightness(1.1)', animatedHue: true, glow: '#ff5be0', desc: 'Animated shifting rainbow prism effect!' },
    omega_gold: { id: 'omega_gold', name: 'Omega Gold', rarity: 'legendary', color: '#ffe57f', filter: 'sepia(1) saturate(3.4) brightness(1.22) contrast(1.3) drop-shadow(0 0 9px #ffd45c)', glow: '#ffe57f', desc: 'Radiant gilded aura with blinding shine.' },
    hyperflip_cosmic: { id: 'hyperflip_cosmic', name: 'Hyperflip Cosmic', rarity: 'legendary', color: '#70f3ff', filter: 'invert(0.88) hue-rotate(180deg) saturate(2.2) contrast(1.25)', animatedHue: true, glow: '#70f3ff', desc: 'Inverted cosmic Flipside glitch energy!' },
    diamond_holo: { id: 'diamond_holo', name: 'Diamond Holo', rarity: 'legendary', color: '#e6f7ff', filter: 'grayscale(0.35) brightness(1.35) contrast(1.35) saturate(1.5) drop-shadow(0 0 9px #a8f0ff)', glow: '#a8f0ff', desc: 'Prismatic crystalline diamond finish.' }
  };

  const GACHA_CONFIG = {
    singleCost: 50,
    tenCost: 450,
    pityMax: 10,
    rarities: {
      common: { label: 'Common', chance: 0.55, color: '#9cb0d1', refund: 15 },
      rare: { label: 'Rare', chance: 0.28, color: '#5be0ff', refund: 35 },
      epic: { label: 'Epic', chance: 0.13, color: '#d07cff', refund: 80 },
      legendary: { label: 'Legendary', chance: 0.04, color: '#ffd45c', refund: 200 }
    }
  };

  window.FW2.Data = {
    MOVE_TYPES,
    CHARACTERS,
    ITEMS,
    CHIPS,
    BYTES,
    ENEMIES,
    MEMORY_LOGS,
    CLOCK_INFO,
    SIDE_QUESTS,
    COLISEUM_WAVES,
    ACHIEVEMENTS,
    SKILL_TREE,
    DIALOGUES,
    ENDINGS,
    RECRUIT_QUOTES,
    ZONE_ORDER,
    SKINS,
    GACHA_CONFIG
  };
})();
