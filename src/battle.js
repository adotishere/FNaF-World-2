/* Complete ATB Battle Engine with Status Effects, Bytes, Chips, Boss Phases, Projectiles & VFX */
(function () {
  window.FW2 = window.FW2 || {};

  const Engine = window.FW2.Engine;
  const Battle = {
    active: false,
    allies: [],
    enemies: [],
    bytes: [],
    selectedAlly: -1,
    targetEnemy: 0,
    bossMeta: null,
    isBoss: false,
    canRun: true,
    itemsOpen: false,
    autoGiftUsed: false,
    banner: '',
    bannerTimer: 0,
    shake: 0,
    hitstop: 0,
    introWipe: 0,
    introLabel: '',
    teamIndex: 0,
    swappedOnce: false,
    particles: [],
    floats: [],
    projectiles: [],
    time: 0,
    endingPhase: null,
    endingTimer: 0,
    onComplete: null,
    phaseTriggered: {},

    isHardDifficulty(state) {
      return state.difficulty === 'hard' || state.difficulty === 'hardcore' || state.difficulty === 'hc_nuz';
    },

    isNuzlocke(state) {
      return state.difficulty === 'nuzlocke' || state.difficulty === 'hc_nuz';
    },

    buildAlly(id, idx, state, startAtbPct = null) {
      const { CHARACTERS } = window.FW2.Data;
      const base = CHARACTERS[id];
      const st = state.roster[id];
      const stats = window.FW2.getCharStats(id, state);
      const isPermDead = this.isNuzlocke(state) && (state.deadChars || []).includes(id);
      const startHp = isPermDead ? 0 : (st.hp > 0 ? st.hp : Math.max(1, Math.round(stats.maxHp * 0.25)));
      const initStatuses = {};
      const skills = state.skills || [];
      if (state.equippedChips.includes('auto_shield') || skills.includes('def4')) initStatuses.shield = 2;
      if (state.equippedChips.includes('auto_mimic')) initStatuses.mimic = 2;
      if (state.equippedChips.includes('cursed_power')) initStatuses.atkUp = 3;
      const hasQuick = state.equippedChips.includes('quick_start');
      return {
        id, name: base.name, role: base.role, slot: idx,
        maxHp: stats.maxHp, hp: Math.min(stats.maxHp, startHp),
        atk: stats.atk, def: stats.def, spd: stats.spd,
        atb: startAtbPct !== null ? startAtbPct : (hasQuick ? 55 + Math.random() * 15 : 15 + Math.random() * 25),
        guarding: false,
        statuses: initStatuses,
        flash: 0, lunge: 0,
        moves: base.moves,
        homeX: 255 - (idx % 2) * 64,
        homeY: 160 + idx * 80
      };
    },

    syncAlliesHp(state) {
      const nuz = this.isNuzlocke(state);
      for (const a of this.allies) {
        if (!state.roster[a.id]) continue;
        state.roster[a.id].hp = Math.max(0, a.hp);
        if (nuz && a.hp <= 0) {
          state.deadChars = state.deadChars || [];
          if (!state.deadChars.includes(a.id)) state.deadChars.push(a.id);
          state.activeParty = state.activeParty.filter(id => id !== a.id);
        }
      }
    },

    getBackupTeam(state) {
      const dead = this.isNuzlocke(state) ? (state.deadChars || []) : [];
      const currentIds = new Set(this.allies.map(a => a.id));
      const aliveReserve = id =>
        !currentIds.has(id) &&
        !dead.includes(id) &&
        !!(state.roster[id] && state.roster[id].hp > 0);
      // Prioritize Team 1 (activeParty) so wiping/swapping on Team 2 always returns to Team 1 first
      const team1First = state.activeParty.filter(aliveReserve);
      const others = state.unlockedChars.filter(id => aliveReserve(id) && !team1First.includes(id));
      return team1First.concat(others).slice(0, 4);
    },

    swapTeam(state) {
      if (!this.active || this.endingPhase) return;
      const backup = this.getBackupTeam(state);
      if (!backup.length) {
        this.setBanner('No living reserve heroes to swap in!');
        window.FW2.Audio.sfx('cancel');
        return;
      }
      // Save current squad HP (and Nuzlocke permadeath) back to state
      this.syncAlliesHp(state);
      const returningToTeam1 = backup.some(id => state.activeParty.includes(id));
      this.teamIndex = returningToTeam1 ? 0 : 1 - this.teamIndex;
      this.allies = backup.map((id, idx) => this.buildAlly(id, idx, state, 62 + Math.random() * 18));
      this.selectedAlly = -1;
      this.itemsOpen = false;
      for (const a of this.allies) this.spawnBurst(a.homeX, a.homeY, '#5be0ff', 10);
      this.setBanner(`TAG TEAM! Switched to ${this.allies.map(a => a.name).join(' / ')}!`);
      window.FW2.Audio.sfx('swap');
      if (window.FW2.Game.unlockAchievement) window.FW2.Game.unlockAchievement('team_swap');
      this.selectNextReadyAlly();
      window.FW2.UI.refreshBattle(this, state);
    },

    start(state, enemyIds, opts = {}, onComplete = null) {
      const { ENEMIES, BYTES } = window.FW2.Data;
      this.active = true;
      this.time = 0;
      this.particles = [];
      this.floats = [];
      this.projectiles = [];
      this.effects=[];this.clockUsed=false;this.clockFreeze=0;this.isChallenger=!!opts.isChallenger;
      this.itemsOpen = false;
      this.endingPhase = null;
      this.endingTimer = 0;
      this.bossMeta = opts.bossMeta || null;
      this.isBoss = !!opts.isBoss;
      this.canRun = !this.isBoss && !opts.isChallenger;
      this.autoGiftUsed = false;
      this.phaseTriggered = {};
      this.onComplete = onComplete;
      this.teamIndex = 0;
      this.introWipe = 1.0;
      this.introLabel = opts.isChallenger ? 'NEW CHALLENGER!' : (this.isBoss ? 'BOSS BATTLE!' : '');

      const dead = this.isNuzlocke(state) ? (state.deadChars || []) : [];
      let startParty = state.activeParty.filter(id => !dead.includes(id));
      if (startParty.length === 0) {
        startParty = state.unlockedChars.filter(id => !dead.includes(id)).slice(0, 4);
      }
      this.allies = startParty.map((id, idx) => this.buildAlly(id, idx, state));

      const hard = this.isHardDifficulty(state);
      this.enemies = enemyIds.map((eid, idx) => {
        const ch = window.FW2.Data.CHARACTERS[eid];
        const e = ENEMIES[eid] || (opts.isChallenger && ch ? {
          id: ch.id, name: ch.name, boss: true, challenger: true,
          hp: Math.round(ch.hp * 2.6 + (state.roster.freddy?.level || 1) * 45),
          atk: Math.round(ch.atk * 1.1 + (state.roster.freddy?.level || 1) * 2),
          def: ch.def, spd: ch.spd, xp: 140, tokens: 110,
          color: ch.accent || '#ffd45c', style: 'rat',
          moves: [{ name: ch.moves[0].name, power: 1.12 }, { name: ch.moves[1].name, power: 0.85, aoe: true }],
          phaseLine: `${ch.name}: "You're tough! Let's go all out!"`
        } : ENEMIES.gear_rat);
        const isBoss = !!e.boss;
        const stats = Engine.enemyStats(e, hard, isBoss);
        const count = enemyIds.length;
        const gap = count >= 3 ? 96 : 112;
        const spread = count === 1 ? 0 : (idx - (count - 1) / 2) * gap;
        return {
          ...e,
          uid: eid + '_' + idx,
          ...stats,
          atb: hard ? 28 + Math.random() * 34 : 10 + Math.random() * 28,
          statuses: {},
          flash: 0, lunge: 0,
          phase2: false,
          homeX: 695 + (idx % 2) * 58,
          homeY: 255 + spread
        };
      });

      const byteFlags = Engine.bits(state.equippedChips.includes('freddle_boost'), (state.skills || []).includes('flp3'));
      const byteLevels = state.byteLevels || {};
      this.bytes = state.equippedBytes
        .filter(id => BYTES[id])
        .map((id, idx) => {
          const lvl = byteLevels[id] || 1;
          return {
            ...BYTES[id],
            level: lvl,
            ...Engine.byteStats(BYTES[id], lvl, byteFlags, idx),
            x: 102 + (idx % 2) * 32,
            y: 160 + idx * 62
          };
        });

      this.selectedAlly = -1;
      this.targetEnemy = 0;
      const hardBadge = hard ? ' [★ HARD]' : '';
      this.setBanner(this.isBoss ? `BOSS: ${this.enemies[0].name}!${hardBadge}` : `Battle Start!${hardBadge}`);
      window.FW2.Audio.sfx('encounter');
      window.FW2.Audio.playMusic(this.isBoss ? 'boss' : 'battle');
      window.FW2.UI.showBattle(this, state);
    },

    setBanner(text, dur = 2.6) {
      this.banner = text;
      this.bannerTimer = dur;
      const el = document.getElementById('battle-banner');
      if (el) el.textContent = text;
    },

    spawnFloat(x, y, text, color = '#fff', size = 18) {
      this.floats.push({ x, y, text, color, size, life: 1.05, vy: -46 });
    },

    spawnBurst(x, y, color = '#ffd45c', count = 14) {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 60 + Math.random() * 140;
        this.particles.push({
          x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
          r: 2.5 + Math.random() * 3.5, color, life: 0.45 + Math.random() * 0.25
        });
      }
    },

    spawnProjectile(x1, y1, x2, y2, color) {
      this.effect("Byte projectile",{x:x1,y:y1},{x:x2,y:y2},"damage",color);
      this.projectiles.push({ x1, y1, x2, y2, t: 0, dur: 0.22, color });
    },

    addStatus(unit, key, turns, isAlly, state) {
      if (isAlly && (key === 'stun' || key === 'poison') && state && state.equippedChips.includes('glitch_guard')) {
        this.spawnFloat(unit.homeX, unit.homeY - 34, 'BLOCKED!', '#5cf29b', 14);
        return;
      }
      unit.statuses[key] = Math.max(unit.statuses[key] || 0, turns);
    },

    tickStatuses(unit, isAlly, state) {
      if (unit.hp <= 0) return;
      const tick = Engine.statusTick(unit, isAlly, state);
      unit.hp = tick.hp;
      if (unit.statuses.regen){this.effect('Regeneration',unit,unit,'heal','#5cf29b');this.spawnFloat(unit.homeX, unit.homeY - 26, `+${tick.regen}`, '#5cf29b', 15);}
      if (unit.statuses.poison) {
        this.effect('Poison',unit,unit,'damage','#72ff48');
        unit.flash = 0.7;
        this.spawnFloat(unit.homeX, unit.homeY - 28, `-${tick.poison} PSN`, '#b87cff', 15);
        this.spawnBurst(unit.homeX, unit.homeY, '#b87cff', 8);
      }
      for (const k of Object.keys(unit.statuses)) {
        if (k === 'mimic') continue; // consumed on attack
        unit.statuses[k]--;
        if (unit.statuses[k] <= 0) delete unit.statuses[k];
      }
    },

    calcDamage(attacker, defender, power, opts = {}, state) {
      const skills = state.skills || [];
      const chips = state.equippedChips;
      const ally = !!opts.allyAttacking;
      const flags = Engine.bits(attacker.statuses.atkUp, attacker.statuses.atkDown,
        defender.statuses.defUp, defender.statuses.defDown, opts.ignoreDef, ally,
        ally && chips.includes('pizza_fury'), ally && skills.includes('atk2'), ally && skills.includes('flp4'),
        this.isHardDifficulty(state), ally && chips.includes('hyper_core'), ally && skills.includes('atk3'),
        !ally && chips.includes('endo_armor'), defender.guarding, defender.statuses.shield);
      return Engine.damage(attacker.atk, defender.def, power, opts.critBonus || 0, flags, Math.random(), Math.random());
    },

    livingEnemies() {
      return this.enemies.filter(e => e.hp > 0);
    },

    livingAllies() {
      return this.allies.filter(a => a.hp > 0);
    },

    ensureValidTarget() {
      if (this.enemies[this.targetEnemy] && this.enemies[this.targetEnemy].hp > 0) return;
      const idx = this.enemies.findIndex(e => e.hp > 0);
      this.targetEnemy = idx >= 0 ? idx : 0;
    },

    selectNextReadyAlly() {
      if (this.selectedAlly >= 0 && this.allies[this.selectedAlly] && this.allies[this.selectedAlly].hp > 0 && this.allies[this.selectedAlly].atb >= 100) {
        return;
      }
      const next = this.allies.findIndex(a => a.hp > 0 && a.atb >= 100 && !a.statuses.stun);
      this.selectedAlly = next;
    },

    effect(name,source,target,kind='damage',color='#5be0ff'){
      this.effects ||= [];const q=name.toLowerCase();let icon=kind==='heal'||kind==='reviveHeal'?8:kind==='buff'?10:kind==='guard'?9: /ice|frost|snow|blizzard/.test(q)?5:/fire|lava|inferno|ember/.test(q)?4:/poison|toxic|slime/.test(q)?6:/laser|beam/.test(q)?12:/lightning|shock|electric/.test(q)?2:/glitch|void|temporal|memory/.test(q)?3:/slash|claw|bite|cleave/.test(q)?0:/cosmic|judgment|eternity/.test(q)?11:/gear|saw|mechan/.test(q)?15:Math.abs([...q].reduce((a,c)=>a*31+c.charCodeAt(0)|0,0))%16;
      const mode=window.FW2.AttackFX?.mode(q,kind,icon);this.effects.push({x1:source.homeX??source.x,y1:source.homeY??source.y,x2:target.homeX??target.x,y2:target.homeY??target.y,color,icon,kind,name:q,mode,seed:Math.abs([...q].reduce((a,c)=>a*31+c.charCodeAt(0)|0,0))%628/100,t:0,dur:mode==='micro'?0.5:1.15});
      if(this.effects.length>48)this.effects.shift();
    },
    clockPower(state){if(!this.active||this.endingPhase||this.clockUsed||!(state.clocks||[]).length)return;this.clockUsed=true;this.clockFreeze=2+Math.min(6,state.clocks.length*.25);for(const e of this.livingEnemies()){e.atb=Math.max(0,e.atb-35);this.effect('Temporal freeze',e,e,'buff','#88eaff');}this.setBanner('TIME STOP! Enemies frozen for '+this.clockFreeze.toFixed(1)+'s');window.FW2.Audio.sfx('clock');},
    playerMove(moveIndex, state) {
      if (!this.active || this.endingPhase) return;
      const ally = this.allies[this.selectedAlly];
      if (!ally || ally.hp <= 0 || ally.atb < 100) return;
      const move = ally.moves[moveIndex];
      if (!move) return;

      this.itemsOpen = false;
      ally.guarding = false;
      this.ensureValidTarget();
      ally.lunge = 26;
      this.tickStatuses(ally, true, state);
      if (ally.hp <= 0) {
        this.checkEnd(state);
        return;
      }

      const mimicActive = !!ally.statuses.mimic;
      const colorMap = { red: '#ff5b6e', pink: '#ff6fb5', green: '#5cf29b', orange: '#ffa23a', purple: '#b87cff', cyan: '#5be0ff' };
      const fxCol = colorMap[move.color] || '#fff';

      const fxTargets=move.kind==='damage'?(move.target==='allEnemies'?this.livingEnemies():[this.enemies[this.targetEnemy]]):move.kind==='mystery'?[...this.livingEnemies(),...this.livingAllies()]:this.livingAllies();
      for(const t of fxTargets)if(t)this.effect(move.name,ally,t,move.kind,fxCol);
      if (move.kind === 'damage') {
        const targets = move.target === 'allEnemies' ? this.livingEnemies() : [this.enemies[this.targetEnemy]];
        const hits = (move.hits || 1) + (mimicActive ? 1 : 0);
        if (mimicActive) delete ally.statuses.mimic;

        this.setBanner(`${ally.name} uses ${move.name}${mimicActive ? ' (ECHO!)' : ''}!`);
        for (const foe of targets) {
          if (!foe || foe.hp <= 0) continue;
          let total = 0;
          let anyCrit = false;
          for (let h = 0; h < hits; h++) {
            const { dmg, isCrit } = this.calcDamage(ally, foe, move.power * (h > 0 && mimicActive ? 0.72 : 1), {
              ignoreDef: move.ignoreDef, critBonus: move.critBonus, allyAttacking: true
            }, state);
            foe.hp = Math.max(0, foe.hp - dmg);
            total += dmg;
            if (isCrit) anyCrit = true;
            this.spawnProjectile(ally.homeX + 18, ally.homeY, foe.homeX - 18, foe.homeY, fxCol);
          }
          foe.flash = 1;
          this.shake = anyCrit ? 9 : 5;
          this.hitstop = anyCrit ? 0.05 : 0.025;
          this.spawnBurst(foe.homeX, foe.homeY, fxCol, anyCrit ? 22 : 12);
          this.spawnFloat(foe.homeX + 42, foe.homeY - 8, anyCrit ? `CRIT ${total}!` : `${total}`, anyCrit ? '#ffd45c' : '#fff', anyCrit ? 22 : 19);
          window.FW2.Audio.sfx(anyCrit ? 'crit' : (move.sfx || 'hit'));
          if (move.status && foe.hp > 0) {
            const chance = move.status === 'stun' ? (foe.boss ? 0.42 : 0.72) : 0.85;
            if (Math.random() < chance) {
              this.addStatus(foe, move.status, move.turns || 2, false, state);
              this.spawnFloat(foe.homeX + 46, foe.homeY + 14, move.status.toUpperCase(), fxCol, 13);
            }
          }
          this.checkBossPhase(foe, state);
        }
        if (move.recoil) {
          const rec = Math.max(1, Math.round(ally.maxHp * move.recoil));
          ally.hp = Math.max(1, ally.hp - rec);
          this.spawnFloat(ally.homeX, ally.homeY - 24, `-${rec}`, '#ff8a96', 13);
        }
      } else if (move.kind === 'heal') {
        const targets = move.target === 'allAllies'
          ? this.livingAllies()
          : [this.livingAllies().sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0]];
        this.setBanner(`${ally.name} uses ${move.name}!`);
        window.FW2.Audio.sfx('heal');
        for (const t of targets) {
          if (!t) continue;
          const amt = Math.round(t.maxHp * move.power);
          t.hp = Math.min(t.maxHp, t.hp + amt);
          this.spawnBurst(t.homeX, t.homeY, '#ff6fb5', 12);
          this.spawnFloat(t.homeX, t.homeY - 32, `+${amt}`, '#5cf29b', 18);
        }
      } else if (move.kind === 'reviveHeal') {
        const nuz = this.isNuzlocke(state);
        this.setBanner(`${ally.name} opens ${move.name}!`);
        window.FW2.Audio.sfx('heal');
        for (const t of this.allies) {
          if (nuz && t.hp <= 0) {
            this.spawnFloat(t.homeX, t.homeY - 32, '☠ DEAD', '#ff5b6e', 14);
            continue;
          }
          const amt = Math.round(t.maxHp * move.power);
          const revived = t.hp <= 0;
          t.hp = Math.min(t.maxHp, Math.max(0, t.hp) + amt);
          this.spawnBurst(t.homeX, t.homeY, '#ffd45c', 12);
          this.spawnFloat(t.homeX, t.homeY - 32, revived ? `REVIVE +${amt}` : `+${amt}`, revived ? '#ffd45c' : '#5cf29b', 16);
        }
      } else if (move.kind === 'buff') {
        this.setBanner(`${ally.name} casts ${move.name}!`);
        window.FW2.Audio.sfx('buff');
        for (const t of this.livingAllies()) {
          for (const b of move.buff) {
            this.addStatus(t, b, move.turns || 3, true, state);
          }
          if (move.healPct) {
            const h = Math.round(t.maxHp * move.healPct);
            t.hp = Math.min(t.maxHp, t.hp + h);
            this.spawnFloat(t.homeX, t.homeY - 26, `+${h}`, '#5cf29b', 16);
          } else {
            this.spawnFloat(t.homeX, t.homeY - 28, move.buff.join(' ').toUpperCase(), '#5cf29b', 13);
          }
          this.spawnBurst(t.homeX, t.homeY, '#5cf29b', 10);
        }
      } else if (move.kind === 'mystery') {
        const roll = Math.random();
        if (roll < 0.34) {
          this.setBanner('Mystery Box: FULL PARTY SHIELD & HASTE!');
          window.FW2.Audio.sfx('buff');
          for (const t of this.livingAllies()) {
            this.addStatus(t, 'shield', 3, true, state);
            this.addStatus(t, 'spdUp', 3, true, state);
            this.spawnFloat(t.homeX, t.homeY - 28, 'MIRACLE!', '#5be0ff', 15);
          }
        } else if (roll < 0.68) {
          this.setBanner('Mystery Box: GLITCH LIGHTNING!');
          window.FW2.Audio.sfx('crit');
          for (const foe of this.livingEnemies()) {
            const dmg = Math.round(ally.atk * 3.1);
            foe.hp = Math.max(0, foe.hp - dmg);
            foe.flash = 1;
            this.spawnBurst(foe.homeX, foe.homeY, '#5be0ff', 18);
            this.spawnFloat(foe.homeX, foe.homeY - 34, `${dmg}!`, '#5be0ff', 20);
            this.checkBossPhase(foe, state);
          }
        } else {
          this.setBanner('Mystery Box: GOLDEN HEAL!');
          window.FW2.Audio.sfx('heal');
          for (const t of this.allies) {
            const h = Math.round(t.maxHp * 0.55);
            t.hp = Math.min(t.maxHp, t.hp + h);
            this.spawnFloat(t.homeX, t.homeY - 30, `+${h}`, '#ffd45c', 17);
          }
        }
      }

      ally.atb = 0;
      this.selectedAlly = -1;
      this.selectNextReadyAlly();
      this.checkEnd(state);
      window.FW2.UI.refreshBattle(this, state);
    },

    playerGuard(state) {
      if (!this.active || this.endingPhase) return;
      const ally = this.allies[this.selectedAlly];
      if (!ally || ally.hp <= 0 || ally.atb < 100) return;
      this.effect("Guard",ally,ally,"guard","#5be0ff");
      ally.guarding = true;
      ally.atb = 40; // Fast recovery
      const heal = Math.round(ally.maxHp * 0.1);
      ally.hp = Math.min(ally.maxHp, ally.hp + heal);
      this.spawnFloat(ally.homeX, ally.homeY - 28, `GUARD +${heal}`, '#5be0ff', 14);
      this.setBanner(`${ally.name} guards tightly!`);
      window.FW2.Audio.sfx('select');
      this.selectedAlly = -1;
      this.selectNextReadyAlly();
      window.FW2.UI.refreshBattle(this, state);
    },

    useItem(itemId, state) {
      const item = window.FW2.Data.ITEMS[itemId];
      if (!item || (state.inventory[itemId] || 0) <= 0) return;
      const ally = this.allies[this.selectedAlly];
      if (!ally || ally.atb < 100) return;

      this.effect(item.name,ally,ally,item.kind,"#5cf29b");
      state.inventory[itemId]--;
      this.itemsOpen = false;
      if (item.kind === 'heal' && item.target === 'ally') {
        const target = this.livingAllies().sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
        if (target) {
          target.hp = Math.min(target.maxHp, target.hp + item.amount);
          this.spawnFloat(target.homeX, target.homeY - 30, `+${item.amount}`, '#5cf29b', 18);
          this.spawnBurst(target.homeX, target.homeY, '#5cf29b', 10);
        }
      } else if (item.kind === 'heal' && item.target === 'allAllies') {
        for (const t of this.livingAllies()) {
          t.hp = Math.min(t.maxHp, t.hp + item.amount);
          this.spawnFloat(t.homeX, t.homeY - 30, `+${item.amount}`, '#5cf29b', 16);
        }
      } else if (item.kind === 'revive') {
        if (this.isNuzlocke(state)) {
          this.setBanner('NUZLOCKE: Fallen animatronics cannot be revived!');
          state.inventory[itemId]++; // Refund item
          window.FW2.Audio.sfx('cancel');
          window.FW2.UI.refreshBattle(this, state);
          return;
        }
        const ko = this.allies.find(a => a.hp <= 0) || this.livingAllies().sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
        if (ko) {
          const amt = Math.round(ko.maxHp * item.amount);
          ko.hp = Math.min(ko.maxHp, Math.max(ko.hp, 0) + amt);
          this.spawnFloat(ko.homeX, ko.homeY - 30, `REVIVE +${amt}`, '#ffd45c', 17);
        }
      } else if(item.kind==='damage'){for(const t of this.livingEnemies()){t.hp=Math.max(0,t.hp-item.amount);t.flash=1;this.effect(item.name,ally,t,'damage','#ffd45c');this.spawnFloat(t.homeX,t.homeY-30,'-'+item.amount,'#ffd45c',18);this.checkBossPhase(t,state);}this.checkEnd(state);
      } else if (item.kind === 'buff') {
        for (const t of this.livingAllies()) {
          for (const b of item.buff) this.addStatus(t, b, item.turns || 3, true, state);
          this.spawnFloat(t.homeX, t.homeY - 30, 'BOOST!', '#ffd45c', 15);
        }
      }
      window.FW2.Audio.sfx('heal');
      this.setBanner(`${ally.name} used ${item.name}!`);
      ally.atb = 0;
      this.selectedAlly = -1;
      this.selectNextReadyAlly();
      window.FW2.UI.refreshBattle(this, state);
    },

    tryRun(state) {
      if(!this.active||this.endingPhase)return;
      if (!this.canRun) {
        this.setBanner("You can't flee from a boss battle!");
        window.FW2.Audio.sfx('cancel');
        return;
      }
      const fleeChance = this.isHardDifficulty(state) ? 0.45 : 0.8;
      if (Math.random() < fleeChance) {
        this.setBanner('Got away safely!');
        window.FW2.Audio.sfx('confirm');
        this.endingPhase = 'fled';
        this.endingTimer = 0.5;
      } else {
        this.setBanner("Couldn't escape!");
        window.FW2.Audio.sfx('cancel');
        if (this.selectedAlly >= 0 && this.allies[this.selectedAlly]) {
          this.allies[this.selectedAlly].atb = 20;
          this.selectedAlly = -1;
        }
      }
      window.FW2.UI.refreshBattle(this, state);
    },

    checkBossPhase(foe, state) {
      if (!foe.boss || foe.hp <= 0 || this.phaseTriggered[foe.uid]) return;
      const hard = state && this.isHardDifficulty(state);
      const phase = Engine.bossPhase(foe, hard);
      if (phase) {
        this.phaseTriggered[foe.uid] = true;
        foe.phase2 = true;
        foe.atk = phase.atk;
        foe.spd = phase.spd;
        if (hard) {
          const heal = phase.heal;
          foe.hp = phase.hp;
          this.spawnFloat(foe.homeX + 42, foe.homeY - 26, `OVERDRIVE +${heal}`, '#ff5b6e', 16);
          // Instant Hard Mode Phase 2 shockwave!
          for (const ally of this.livingAllies()) {
            const { dmg } = this.calcDamage(foe, ally, 0.72, { allyAttacking: false }, state);
            ally.hp = Math.max(0, ally.hp - dmg);
            ally.flash = 1;
            this.addStatus(ally, 'defDown', 2, true, state);
            this.spawnFloat(ally.homeX, ally.homeY - 28, `-${dmg}`, '#ff3b6b', 16);
          }
          this.checkEnd(state);
        }
        this.shake = hard ? 16 : 12;
        this.effect('Overdrive',foe,foe,'buff','#ff3b6b');this.spawnBurst(foe.homeX, foe.homeY, '#ff3b6b', hard ? 34 : 28);
        this.setBanner(foe.phaseLine || `${foe.name} enters Overdrive!`, 4.0);
        window.FW2.Audio.sfx('glitch');
      }
    },

    enemyAct(foe, state) {
      if (foe.hp <= 0) return;
      this.tickStatuses(foe, false, state);
      if (foe.hp <= 0) {
        this.checkEnd(state);
        return;
      }
      if (foe.statuses.stun) {
        this.spawnFloat(foe.homeX, foe.homeY - 34, 'STUNNED!', '#b87cff', 15);
        foe.atb = 0;
        return;
      }
      const alive = this.livingAllies();
      if (!alive.length) return;
      const move = foe.moves[Math.floor(Math.random() * foe.moves.length)];
      foe.lunge = -26;
      this.setBanner(`${foe.name} uses ${move.name}!`);

      const targets = move.aoe ? alive : [alive[Math.floor(Math.random() * alive.length)]];
      for (const ally of targets) {
        this.effect(move.name,foe,ally,"damage","#ff6b7d");
        const { dmg, isCrit } = this.calcDamage(foe, ally, move.power, { allyAttacking: false }, state);
        ally.hp = Math.max(0, ally.hp - dmg);
        ally.flash = 1;
        this.spawnProjectile(foe.homeX - 20, foe.homeY, ally.homeX + 18, ally.homeY, '#ff5b6e');
        this.spawnBurst(ally.homeX, ally.homeY, '#ff5b6e', 10);
        this.spawnFloat(ally.homeX, ally.homeY - 32, isCrit ? `CRIT -${dmg}` : `-${dmg}`, '#ff6b7d', isCrit ? 20 : 17);
        this.shake = Math.max(this.shake, foe.boss ? 8 : 5);
        window.FW2.Audio.sfx(isCrit ? 'crit' : 'hit');

        const stChance = this.isHardDifficulty(state) ? 0.72 : 0.45;
        if (move.status && ally.hp > 0 && Math.random() < stChance) {
          this.addStatus(ally, move.status, 2, true, state);
        }
        // Counter-Pulse chip
        if (state.equippedChips.includes('counter_pulse') && foe.hp > 0) {
          const ref = Math.max(2, Math.round(dmg * 0.18));this.effect('Counter pulse',ally,foe,'damage','#ffd45c');
          foe.hp = Math.max(0, foe.hp - ref);
          this.spawnFloat(foe.homeX, foe.homeY - 22, `-${ref}`, '#ffd45c', 12);
        }
        // Auto-Gift chip (disabled on Nuzlocke!)
        if (ally.hp <= 0 && !this.isNuzlocke(state) && state.equippedChips.includes('auto_gift') && !this.autoGiftUsed) {
          this.autoGiftUsed = true;
          ally.hp = Math.round(ally.maxHp * 0.48);
          this.spawnFloat(ally.homeX, ally.homeY - 46, 'AUTO-GIFT!', '#ffd45c', 15);
          window.FW2.Audio.sfx('heal');
        }
        // Nuzlocke permadeath mark
        if (ally.hp <= 0 && this.isNuzlocke(state)) {
          state.deadChars = state.deadChars || [];
          if (!state.deadChars.includes(ally.id)) {
            state.deadChars.push(ally.id);
            this.spawnFloat(ally.homeX, ally.homeY - 48, '☠ PERMADEATH!', '#ff2244', 16);
          }
        }
      }
      foe.atb = (this.isHardDifficulty(state) && foe.boss && foe.phase2 && Math.random() < 0.3) ? 68 : 0;
      this.checkEnd(state);
    },

    tickBytes(dt, state) {
      for (const b of this.bytes) {
        b.timer -= dt;
        if (b.timer > 0) continue;
        b.timer = b.interval;
        if (b.kind === 'dmg' || b.kind === 'slow') {
          const foes = this.livingEnemies();
          if (!foes.length) continue;
          const foe = foes[Math.floor(Math.random() * foes.length)];
          foe.hp = Math.max(0, foe.hp - b.power);
          foe.flash = 0.65;
          if (b.kind === 'slow') foe.atb = Math.max(0, foe.atb - 28);
          this.spawnProjectile(b.x, b.y, foe.homeX, foe.homeY, b.color);
          this.spawnFloat(foe.homeX, foe.homeY - 22, `${b.power}`, b.color, 13);
          this.checkBossPhase(foe, state);
          this.checkEnd(state);
        } else if (b.kind === 'aoe') {
          for (const foe of this.livingEnemies()) {
            foe.hp = Math.max(0, foe.hp - b.power);
            foe.flash = 0.6;
            this.spawnProjectile(b.x, b.y, foe.homeX, foe.homeY, b.color);
            this.spawnFloat(foe.homeX, foe.homeY - 22, `${b.power}`, b.color, 13);
            this.checkBossPhase(foe, state);
          }
          this.checkEnd(state);
        } else if (b.kind === 'heal') {
          const low = this.livingAllies().sort((a, c) => (a.hp / a.maxHp) - (c.hp / c.maxHp))[0];
          if (low && low.hp < low.maxHp) {
            this.effect('Byte heal',b,low,'heal',b.color);
            low.hp = Math.min(low.maxHp, low.hp + b.power);
            this.spawnFloat(low.homeX, low.homeY - 24, `+${b.power}`, b.color, 14);
          }
        } else if (b.kind === 'healAll') {
          for (const a of this.livingAllies()) {
            if (a.hp < a.maxHp) {
              this.effect('Byte heal',b,a,'heal',b.color);
            a.hp = Math.min(a.maxHp, a.hp + b.power);
              this.spawnFloat(a.homeX, a.homeY - 24, `+${b.power}`, b.color, 13);
            }
          }
        } else if (b.kind === 'drain') {
          const foes = this.livingEnemies();
          if (foes.length) {
            const foe = foes[Math.floor(Math.random() * foes.length)];
            foe.hp = Math.max(0, foe.hp - b.power);
            foe.flash = 0.6;
            this.spawnProjectile(b.x, b.y, foe.homeX, foe.homeY, b.color);
            this.spawnFloat(foe.homeX, foe.homeY - 22, `${b.power}`, b.color, 13);
            const low = this.livingAllies().sort((a, c) => (a.hp / a.maxHp) - (c.hp / c.maxHp))[0];
            if (low) {
              const h = Math.round(b.power * 0.7);
              low.hp = Math.min(low.maxHp, low.hp + h);
              this.spawnFloat(low.homeX, low.homeY - 24, `+${h}`, '#5cf29b', 13);
            }
            this.checkBossPhase(foe, state);
            this.checkEnd(state);
          }
        } else if (b.kind === 'shield') {
          for (const a of this.livingAllies()){this.effect('Byte shield',b,a,'guard',b.color);this.addStatus(a, 'shield', 2, true, state);}
          this.spawnFloat(220, 140, 'BYTE SHIELD', b.color, 12);
        }
      }
    },

    checkEnd(state) {
      if (this.endingPhase) return;
      if (this.livingEnemies().length === 0) {
        this.endingPhase = 'win';
        this.endingTimer = 1.45;
        let xp = this.enemies.reduce((sum,e)=>sum+(e.boss&&(state.bossWins?.[e.id]||state.defeatedBosses?.includes(e.id))?0:(e.xp||30)),0);
        let tokens = this.enemies.reduce((s, e) => s + (e.tokens || 18), 0);
        if (state.equippedChips.includes('lucky_coin')) {
          xp = Math.round(xp * 1.45);
          tokens = Math.round(tokens * 1.45);
        }
        if ((state.skills || []).includes('flp2')) {
          xp = Math.round(xp * 1.25);
          tokens = Math.round(tokens * 1.25);
        }
        if (this.isHardDifficulty(state)) {
          xp = Math.round(xp * 2.0);
          tokens = Math.round(tokens * 2.0);
        }
        if(this.bossMeta?.rematch)xp=0;
        state.bossWins||={};for(const e of this.enemies)if(e.boss&&!this.isChallenger)state.bossWins[e.id]=(state.bossWins[e.id]||0)+1;
        const loot=window.FW2.Progression?.drop(state,this.enemies,this.isChallenger)||[];
        if(loot.length)window.FW2.UI.toast('Loot: '+loot.join(', '),'gold');
        state.battlesWon = (state.battlesWon || 0) + 1;
        state.seenEnemies = state.seenEnemies || [];
        for (const e of this.enemies) {
          if (!state.seenEnemies.includes(e.id)) state.seenEnemies.push(e.id);
        }
        state.tokens += tokens;
        const leveled = [];
        for (const id of state.unlockedChars) {
          const isActive = state.activeParty.includes(id);
          const gain = isActive ? xp : Math.round(xp * 0.75);
          if (gain>0 && window.FW2.awardXp(id, gain, state)) leveled.push(window.FW2.Data.CHARACTERS[id].name);
        }
        // Sync back HP (and permadeath removal in Nuzlocke!)
        const nuz = this.isNuzlocke(state);
        for (const a of this.allies) {
          if (nuz && (a.hp <= 0 || (state.deadChars || []).includes(a.id))) {
            state.roster[a.id].hp = 0;
            state.deadChars = state.deadChars || [];
            if (!state.deadChars.includes(a.id)) state.deadChars.push(a.id);
            state.activeParty = state.activeParty.filter(id => id !== a.id);
          } else {
            state.roster[a.id].hp = Math.max(1, a.hp);
          }
        }
        // In non-Nuzlocke, revive any KO'd reserve heroes at 1 HP after victory so they stay swappable
        if (!nuz) {
          for (const id of state.unlockedChars) {
            if (state.roster[id] && state.roster[id].hp <= 0) state.roster[id].hp = 1;
          }
        }
        if (nuz && state.activeParty.length === 0) {
          const alive = state.unlockedChars.filter(id => !(state.deadChars || []).includes(id));
          if (alive.length) state.activeParty.push(alive[0]);
        }
        this.setBanner(
          `VICTORY! +${xp} XP · +${tokens} T${leveled.length ? ` · LEVEL UP: ${leveled.join(', ')}!` : ''}`,
          4.0
        );
        window.FW2.Audio.sfx(leveled.length ? 'levelup' : 'victory');
      } else if (this.livingAllies().length === 0) {
        this.syncAlliesHp(state);
        const reserve = this.getBackupTeam(state);
        if (reserve.length > 0) {
          const wasTeam2 = this.teamIndex === 1;
          const returningToTeam1 = reserve.some(id => state.activeParty.includes(id));
          this.teamIndex = returningToTeam1 ? 0 : 1 - this.teamIndex;
          this.allies = reserve.map((id, idx) => this.buildAlly(id, idx, state, 62 + Math.random() * 18));
          this.selectedAlly = -1;
          this.itemsOpen = false;
          for (const a of this.allies) this.spawnBurst(a.homeX, a.homeY, '#5be0ff', 14);
          this.shake = Math.max(this.shake, 10);
          this.setBanner(
            `${wasTeam2 ? 'TEAM 2 WIPED!' : 'TEAM 1 WIPED!'} Swapping ${wasTeam2 ? 'back to' : 'in'} ${this.allies.map(a => a.name).join(' / ')}!`,
            3.2
          );
          window.FW2.Audio.sfx('swap');
          this.selectNextReadyAlly();
          window.FW2.UI.refreshBattle(this, state);
          return;
        }
        this.endingPhase = 'lose';
        this.endingTimer = 1.4;
        this.setBanner('Your party was overwhelmed... retreating to safety!', 3.0);
        window.FW2.Audio.sfx('defeat');
      }
    },

    update(dt, state) {
      if (!this.active) return;
      this.time += dt;
      this.clockFreeze=Math.max(0,(this.clockFreeze||0)-dt);
      this.effects=(this.effects||[]).filter(f=>(f.t+=dt)<f.dur);
      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 28);
      if (this.introWipe > 0) this.introWipe = Math.max(0, this.introWipe - dt * 1.45);
      if (this.hitstop > 0) { this.hitstop -= dt; return; }

      for (const p of this.particles) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94; p.vy *= 0.94; p.life -= dt;
      }
      this.particles = this.particles.filter(p => p.life > 0);
      for (const f of this.floats) {
        f.y += f.vy * dt; f.vy *= 0.92; f.life -= dt;
      }
      this.floats = this.floats.filter(f => f.life > 0);
      for (const pr of this.projectiles) pr.t += dt;
      this.projectiles = this.projectiles.filter(pr => pr.t < pr.dur);

      for (const a of this.allies) {
        a.flash = Math.max(0, a.flash - dt * 4);
        a.lunge *= 0.82;
      }
      for (const e of this.enemies) {
        e.flash = Math.max(0, e.flash - dt * 4);
        e.lunge *= 0.82;
      }

      if (this.endingPhase) {
        this.endingTimer -= dt;
        if (this.endingTimer <= 0) {
          this.active = false;
          const result = this.endingPhase;
          const meta = this.bossMeta;
          window.FW2.UI.hideBattle();
          if (this.onComplete) this.onComplete(result, meta);
        }
        return;
      }

      // Active ATB by default (real-time like original FNaF World!), or Wait mode if toggled in Menu
      const waitMode = state.battleMode === 'wait';
      const waitingOnPlayer = waitMode && this.selectedAlly >= 0 && this.allies[this.selectedAlly] && this.allies[this.selectedAlly].atb >= 100 && this.allies[this.selectedAlly].hp > 0;
      if (!waitingOnPlayer) {
        for (const a of this.allies) {
          if (a.hp <= 0) continue;
          a.atb = Engine.atb(a.atb, a.spd, dt, Engine.bits(false, a.statuses.spdUp));
        }
        const hard = this.isHardDifficulty(state);
        for (const e of this.enemies) {
          if (e.hp <= 0 || this.clockFreeze>0) continue;
          e.atb = Engine.atb(e.atb, e.spd, dt, Engine.bits(true, false, e.statuses.spdDown, hard));
          if (e.atb >= 100) {
            this.enemyAct(e, state);
            if (this.endingPhase) return;
          }
        }
        this.tickBytes(dt, state);
        if (this.selectedAlly >= 0 && this.allies[this.selectedAlly] && this.allies[this.selectedAlly].hp <= 0) {
          this.selectedAlly = -1;
        }
        this.selectNextReadyAlly();
      }
      window.FW2.UI.refreshBattle(this, state);
    },

    render(ctx, width, height, biome) {
      const { drawHero, drawEnemy, drawByte } = window.FW2.Sprites;
      ctx.save();
      if (this.shake > 0) {
        ctx.translate((Math.random() - 0.5) * this.shake * 2, (Math.random() - 0.5) * this.shake * 2);
      }

      // Use painted biome backdrop JPG first, fallback to procedural gradient!
      if (!window.FW2.Sprites.drawBackdrop(ctx, biome, width, height)) {
        const palettes = {
          hills: ['#3ca8ff', '#62d1ff', '#45b84b'],
          woods: ['#142e28', '#205232', '#2f6e3c'],
          subtunnel: ['#041208', '#082814', '#0e3d1e'],
          dusting: ['#3e6e9e', '#8ec5eb', '#e6f5ff'],
          lake: ['#1c527a', '#2ca0bf', '#35a67f'],
          redlake: ['#1f0308', '#4f0915', '#871326'],
          funhouse: ['#2b134f', '#6b2896', '#b83c99'],
          circus: ['#1e0e3d', '#4c1e75', '#d9488c'],
          yard: ['#18122b', '#30224d', '#4a3569'],
          mine: ['#0c152b', '#1b2d52', '#2a4475'],
          flipside: ['#080412', '#1c0e36', '#33124d'],
          geist: ['#1a0826', '#4d1966', '#2b1038']
        };
        const pal = palettes[biome] || palettes.hills;
        const sky = ctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, pal[0]);
        sky.addColorStop(0.52, pal[1]);
        sky.addColorStop(1, pal[2]);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);
      }

      // Bytes hovering behind party (clean painted backdrop — no clunky dark oval pads!)
      for (const b of this.bytes) {
        drawByte(ctx, b, b.x, b.y, this.time);
      }

      // Allies
      for (const a of this.allies) {
        if (a.hp <= 0) ctx.globalAlpha = 0.25;
        if (a.slot === this.selectedAlly) {
          ctx.save();
          ctx.strokeStyle = '#ffd45c';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(a.homeX + a.lunge, a.homeY + 18, 28, 11, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
        drawHero(ctx, a.id, a.homeX + a.lunge, a.homeY, 46, {
          time: this.time + a.slot * 0.5,
          facing: 1,
          flash: a.flash,
          glow: a.statuses.shield ? '#5cf29b' : a.statuses.mimic ? '#5be0ff' : null
        });
        ctx.globalAlpha = 1;
      }

      // Enemies
      this.enemies.forEach((e, idx) => {
        if (e.hp <= 0) return;
        const x = e.homeX + e.lunge;
        const y = e.homeY;
        if (idx === this.targetEnemy) {
          ctx.save();
          ctx.strokeStyle = '#ff5b6e';
          ctx.lineWidth = 3;
          const pulse = Math.sin(this.time * 8) * 3;
          ctx.beginPath(); ctx.ellipse(x, y + (e.boss ? 42 : 24), (e.boss ? 58 : 34) + pulse, 14, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#ffd45c';
          ctx.beginPath(); ctx.moveTo(x, y - (e.boss ? 84 : 64)); ctx.lineTo(x - 7, y - (e.boss ? 96 : 76)); ctx.lineTo(x + 7, y - (e.boss ? 96 : 76)); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        drawEnemy(ctx, e, x, y, e.boss ? 62 : 52, { time: this.time, flash: e.flash, phase2: e.phase2 });

        // Enemy HP Bar
        const bw = e.boss ? 150 : 88;
        const bx = x - bw / 2;
        const by = y - (e.boss ? 66 : 44);
        ctx.fillStyle = 'rgba(0,0,0,0.72)';
        ctx.fillRect(bx - 1, by - 1, bw + 2, 10);
        const pct = Math.max(0, e.hp / e.maxHp);
        ctx.fillStyle = e.phase2 ? '#ff3b6b' : '#ff6b6b';
        ctx.fillRect(bx, by, bw * pct, 8);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        ctx.lineWidth = 3;
        ctx.strokeText(`${e.name} ${e.hp}/${e.maxHp}`, x, by - 5);
        ctx.fillText(`${e.name} ${e.hp}/${e.maxHp}`, x, by - 5);
      });

      // Projectiles
      for (const pr of this.projectiles) {
        const k = pr.t / pr.dur;
        const x = pr.x1 + (pr.x2 - pr.x1) * k;
        const y = pr.y1 + (pr.y2 - pr.y1) * k - Math.sin(k * Math.PI) * 28;
        ctx.fillStyle = pr.color;
        ctx.shadowColor = pr.color;
        ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Particles
      for (const p of this.particles) {
        ctx.globalAlpha = Math.max(0, p.life * 2);
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Floating numbers
      for (const f of this.floats) {
        ctx.globalAlpha = Math.min(1, f.life * 1.6);
        ctx.font = `900 ${f.size}px "Segoe UI", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        ctx.strokeText(f.text, f.x, f.y);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
      }
      ctx.globalAlpha = 1;

      // Classic diagonal battle wipe flash + slanted Boss / New Challenger banner!
      if (this.introWipe > 0) {
        ctx.save();
        const wprog = this.introWipe;
        ctx.fillStyle = `rgba(255,255,255,${wprog * 0.65})`;
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = `rgba(12,16,38,${Math.min(0.9, wprog * 1.1)})`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(width * wprog * 1.25, 0);
        ctx.lineTo(width * Math.max(0, wprog * 1.25 - 0.25), height);
        ctx.lineTo(0, height);
        ctx.closePath();
        ctx.fill();
        if (this.introLabel) {
          ctx.translate(width / 2, height * 0.42);
          ctx.rotate(-0.06);
          ctx.font = '900 44px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.lineWidth = 8;
          ctx.strokeStyle = '#080b1c';
          ctx.strokeText(this.introLabel, 0, 0);
          ctx.fillStyle = this.introLabel.includes('CHALLENGER') ? '#ffd45c' : '#ff5b6e';
          ctx.fillText(this.introLabel, 0, 0);
        }
        ctx.restore();
      }

      for (const f of this.effects||[]) window.FW2.AttackFX?.draw(ctx,f);
      ctx.restore();
    },

    handleCanvasClick(px, py) {
      if (!this.active) return;
      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        if (e.hp <= 0) continue;
        const r = e.boss ? 68 : 48;
        if (Math.hypot(px - e.homeX, py - e.homeY) < r) {
          this.targetEnemy = i;
          window.FW2.Audio.sfx('select');
          return;
        }
      }
    }
  };

  window.FW2.Battle = Battle;
})();
