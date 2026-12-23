/* Main Game Loop, Overworld Exploration, Story Events, Puzzles, Save/Load & State Orchestration */
(function () {
  window.FW2 = window.FW2 || {};

  const Engine = window.FW2.Engine;
  const SAVE_PREFIX = 'fw2_save_slot_';
  const { TILE, COLS, ROWS } = window.FW2.Maps;

  function getCharStats(id, state) {
    const base = window.FW2.Data.CHARACTERS[id];
    const level = (state.roster[id] && state.roster[id].level) || 1;
    const sk = state.skills || [];
    const flags = Engine.bits(...['flp4','def1','def4','atk1','atk4','def2','flp1'].map(k => sk.includes(k)), (state.equippedChips || []).includes('find_chars'));
    const stats=Engine.charStats(base, level, flags); return window.FW2.Progression?.stats(state,id,stats)||stats;
  }

  function awardXp(id, amount, state) {
    const r = state.roster[id];
    if (!r) return false;
    const leveled = Engine.awardXp(r, amount);
    if (leveled) r.hp = getCharStats(id, state).maxHp;
    return leveled;
  }

  window.FW2.getCharStats = getCharStats;
  window.FW2.awardXp = awardXp;

  function createFreshState() {
    const roster = {};
    for (const id of Object.keys(window.FW2.Data.CHARACTERS)) {
      roster[id] = { level: 1, xp: 0, hp: window.FW2.Data.CHARACTERS[id].hp };
    }
    return {
      currentMap: 'hills',
      player: { x: 4.5, y: 7.5, facing: 1, direction: 'down' },
      unlockedChars: ['freddy', 'bonnie', 'chica'],
      activeParty: ['freddy', 'bonnie', 'chica'],
      roster,
      tokens: 60,
      inventory: { pizza: 3, cupcake_box: 1, faz_revive: 1 },
      ownedChips: [],
      equippedChips: [],
      ownedBytes: ['bee_byte'],
      equippedBytes: ['bee_byte'],
      openedChests: [],
      defeatedBosses: [],
      clocks: [],
      logs: [],
      visitedMaps: ['hills'],
      seenFlags: [],
      beaconProgress: 0,
      beaconsSolved: false,
      fishCount: 0,
      endingsSeen: [],
      endingVariants: [],
      seenEnemies: [],
      achievements: [],
      coliseumWave: 0,
      battlesWon: 0,
      byteLevels: {},
      claimedQuests: [],
      difficulty: 'normal',
      randomEncounters: true,
      arcadeBest: 0,
      skills: [],
      skillPoints: 2,
      eventTheme: 'both',
      noAds: false,
      deadChars: [],
      ownedSkins: [],
      equippedSkins: {},
      gachaPulls: 0,
      gachaPity: 0
    };
  }

  function hydrateState(s) {
    if (!s) return createFreshState();
    s.player.direction ||= s.player.facing===-1?'left':'down';
    s.roster = s.roster || {};
    for (const id of Object.keys(window.FW2.Data.CHARACTERS)) {
      if (!s.roster[id]) s.roster[id] = { level: 1, xp: 0, hp: window.FW2.Data.CHARACTERS[id].hp };
    }
    s.seenEnemies = s.seenEnemies || [];
    s.achievements = s.achievements || [];
    s.coliseumWave = s.coliseumWave || 0;
    s.endingsSeen = s.endingsSeen || [];
    s.endingVariants = s.endingVariants || [];
    s.battlesWon = s.battlesWon || 0;
    s.byteLevels = s.byteLevels || {};
    s.claimedQuests = s.claimedQuests || [];
    s.difficulty = s.difficulty || 'normal';
    if (s.randomEncounters === undefined) s.randomEncounters = true;
    s.arcadeBest = s.arcadeBest || 0;
    s.skills = s.skills || [];
    if (s.skillPoints === undefined) s.skillPoints = 2;
    s.eventTheme = s.eventTheme || 'both';
    s.noAds = !!s.noAds;
    s.deadChars = s.deadChars || [];
    s.ownedSkins = s.ownedSkins || [];
    s.equippedSkins = s.equippedSkins || {};
    s.gachaPulls = s.gachaPulls || 0;
    s.gachaPity = s.gachaPity || 0;
    // Automatically purge permanently dead Nuzlocke heroes from activeParty on load
    if (s.difficulty === 'nuzlocke' || s.difficulty === 'hc_nuz') {
      const dead = s.deadChars || [];
      s.activeParty = (s.activeParty || []).filter(id => !dead.includes(id));
      if (s.activeParty.length === 0) {
        const alive = (s.unlockedChars || []).find(id => !dead.includes(id));
        if (alive) s.activeParty.push(alive);
      }
    }
    window.FW2.GachaEconomy?.init(s);window.FW2.Progression?.hydrate(s); if(s.fakeBought&&s.noAds)window.FW2.Store?.buy('noads');window.FW2.Store?.apply(s);
    return s;
  }

  // Secret Glitch Tree shortcuts (classic FNaF World hidden warps!)
  const GLITCH_TREES = {
    hills: { x: 15, y: 2, to: 'subtunnel', tx: 12, ty: 7, label: 'GLITCH' },
    woods: { x: 20, y: 10, to: 'redlake', tx: 19, ty: 7, label: 'GLITCH' },
    dusting: { x: 20, y: 10, to: 'circus', tx: 4, ty: 7, label: 'GLITCH' }
  };

  const ARCADE_SPOT = { funhouse: { x: 16, y: 12 } };

  const Game = {
    canvas: null,
    ctx: null,
    maps: null,
    state: null,
    mode: 'title', // title | overworld | battle
    keys: {},
    walkTarget: null,
    interactCooldown: 0,
    enemyCooldown: 0,
    patrols: {},
    time: 0,
    lastFrame: 0,
    transitionAlpha: 0,
    selectedDifficulty: 'normal',
    activeSlot: 1,
    glitchRoutes: GLITCH_TREES,
    sprinting: false,

    init() {
      this.canvas = document.getElementById('game-canvas');
      this.ctx = this.canvas.getContext('2d');
      this.maps = window.FW2.Maps.create();
      window.FW2.Completion?.importSlots();
      window.FW2.UI.init();
      window.FW2.UI.setScreen('title');

      this.bindInputs();
      const reloadEntitlements=()=>{if(this.state&&window.FW2.Store?.sync(this.state,this.activeSlot)){this.autoSave();window.FW2.UI.updateHUD(this.state,this.maps[this.state.currentMap]);}};window.addEventListener('pageshow',reloadEntitlements);window.addEventListener('storage',e=>{if(e.key===window.FW2.Store?.KEY||e.key===SAVE_PREFIX+this.activeSlot)reloadEntitlements();});
      this.lastFrame = performance.now();
      requestAnimationFrame((t) => this.loop(t));
    },

    bindInputs() {
      window.addEventListener('keydown', (e) => {
        const key = e.key.toLowerCase();
        if(window.FW2.UI.gachaActive){if(key==='f'&&!e.repeat){e.preventDefault();window.FW2.UI.skipGacha?.();}else if((key==='enter'||key===' ')&&!e.repeat&&!e.target?.closest?.('button,[role=button]')){e.preventDefault();window.FW2.UI.nextGacha?.();}return;}
        if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
          if (!window.FW2.UI.isAnyModalOpen()) e.preventDefault();
        }
        this.keys[key] = true;

        if (this.mode === 'battle' && window.FW2.Battle.active) {
          if (key === '1') window.FW2.Battle.playerMove(0, this.state);
          else if (key === 'r' && !e.repeat) window.FW2.Battle.tryRun(this.state);
          else if (key === 'c' && !e.repeat) window.FW2.Battle.clockPower(this.state);
          else if (key === '2') window.FW2.Battle.playerMove(1, this.state);
          else if (key === '3') window.FW2.Battle.playerMove(2, this.state);
          else if (key === 'tab' || key === 'q') { e.preventDefault(); window.FW2.Battle.swapTeam(this.state); }
          else if (key === 'arrowleft' || key === 'a') this.cycleTarget(-1);
          else if (key === 'arrowright' || key === 'd') this.cycleTarget(1);
          return;
        }

        if (window.FW2.UI.isDialogueOpen()) {
          if (key === ' ' || key === 'enter' || key === 'e') window.FW2.UI.advanceDialogue();
          else if (key === 'escape' && window.FW2.UI.dialogueLocked) {
            e.preventDefault();
            const rem = Math.max(0, window.FW2.UI.dialogueQueue.length - window.FW2.UI.dialogueIndex);
            window.FW2.UI.toast(`🔒 Can't escape! ${rem} line${rem === 1 ? '' : 's'} left!`, 'red');
            window.FW2.Audio.sfx('cancel');
          }
          return;
        }

        if (this.mode === 'overworld' && !window.FW2.UI.isAnyModalOpen()) {
          if (key === ' ' || key === 'enter' || key === 'e') this.tryInteract();
          else if (key === 'p') window.FW2.UI.openPartyDialog('roster');
          else if (key === 'g') window.FW2.UI.openGacha();
          else if (key === 'b') window.FW2.UI.openPartyDialog('backpack');
          else if (key === 'i') window.FW2.UI.openPartyDialog('items');
          else if (key === 'm') window.FW2.UI.openMapDialog();
          else if (key === 'f') window.FW2.UI.toggleFullscreen();
          else if (key === 'f9') { e.preventDefault(); window.FW2.UI.openCheatDialog(); }
          else if (key === 'escape') window.FW2.UI.openPauseDialog();
        }
      });

      window.addEventListener('keyup', (e) => {
        this.keys[e.key.toLowerCase()] = false;
      });

      this.canvas.addEventListener('pointerdown', (e) => {
        window.FW2.Audio.init();
        const rect = this.canvas.getBoundingClientRect();
        const px = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const py = (e.clientY - rect.top) * (this.canvas.height / rect.height);

        if (this.mode === 'battle') {
          window.FW2.Battle.handleCanvasClick(px, py);
          return;
        }
        if (this.mode === 'overworld' && !window.FW2.UI.isDialogueOpen() && !window.FW2.UI.isAnyModalOpen()) {
          const tx = px / TILE;
          const ty = py / TILE;
          this.walkTarget = { x: tx, y: ty, interact: true };
        }
      });

      // Touch D-pad
      document.querySelectorAll('[data-dir]').forEach(btn => {
        const dirMap = { up: 'arrowup', down: 'arrowdown', left: 'arrowleft', right: 'arrowright' };
        const k = dirMap[btn.dataset.dir];
        const down = (e) => { e.preventDefault(); this.keys[k] = true; };
        const up = () => { this.keys[k] = false; };
        btn.addEventListener('pointerdown', down);
        btn.addEventListener('pointerup', up);
        btn.addEventListener('pointerleave', up);
        btn.addEventListener('pointercancel', up);
      });
      const touchAct = document.getElementById('touch-interact');
      if (touchAct) {
        touchAct.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (window.FW2.UI.isDialogueOpen()) window.FW2.UI.advanceDialogue();
          else if (this.mode === 'overworld') this.tryInteract();
        });
      }
    },

    cycleTarget(dir) {
      const b = window.FW2.Battle;
      const alive = b.enemies.map((e, i) => e.hp > 0 ? i : -1).filter(i => i >= 0);
      if (!alive.length) return;
      const pos = Math.max(0, alive.indexOf(b.targetEnemy));
      b.targetEnemy = alive[(pos + dir + alive.length) % alive.length];
      window.FW2.Audio.sfx('select');
    },

    startNewGame() {
      window.FW2.Audio.init();
      if (this.state) window.FW2.Completion?.capture(this.state);
      window.FW2.Completion?.importSlots();
      this.activeSlot=1;this.state = hydrateState(createFreshState());
      window.FW2.Completion?.idFor(this.state);
      this.state.difficulty = this.selectedDifficulty || 'normal';
      this.initMapPatrols('hills');
      this.mode = 'overworld';
      window.FW2.UI.setScreen('overworld');
      window.FW2.UI.updateHUD(this.state, this.maps.hills);
      window.FW2.Audio.playMusic('hills');
      window.FW2.UI.startDialogue(window.FW2.Data.DIALOGUES.fredbear_intro, () => {
        if (!this.state.seenFlags.includes('intro')) this.state.seenFlags.push('intro');
        this.autoSave();
      });
    },

    continueLatest() {
      for (let s = 1; s <= 3; s++) {
        if (this.getSaveMeta(s)) { this.loadSlot(s); return; }
      }
      this.startNewGame();
    },

    returnToTitle() {
      if (this.state) window.FW2.Completion?.capture(this.state);
      window.FW2.Battle.active = false;
      window.FW2.UI.closeDialogue(false);
      this.mode = 'title';
      window.FW2.UI.setScreen('title');
      window.FW2.Audio.playMusic('title');
    },

    hasAnySave() {
      return !!(this.getSaveMeta(1) || this.getSaveMeta(2) || this.getSaveMeta(3));
    },

    getSaveMeta(slot) {
      try {
        const raw = localStorage.getItem(SAVE_PREFIX + slot);
        if (!raw) return null;
        const d = JSON.parse(raw);
        return {
          zone: (this.maps[d.state.currentMap] || this.maps.hills).name,
          clocks: d.state.clocks.length,
          logs: d.state.logs.length,
          tokens: d.state.tokens,
          time: d.savedAt || ''
        };
      } catch (_) { return null; }
    },

    saveSlot(slot) {
      try {
        window.FW2.Store?.sync(this.state,this.activeSlot); window.FW2.Progression?.scan(this.state); window.FW2.Store?.apply(this.state);
        window.FW2.Completion?.captureSlot(slot);
        window.FW2.Completion?.capture(this.state);
        const payload = {
          state: this.state,
          savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        localStorage.setItem(SAVE_PREFIX + slot, JSON.stringify(payload));
        window.FW2.Audio.sfx('confirm');
      } catch (_) {
        window.FW2.UI.toast('Save failed (storage full?)', 'red');
      }
    },

    autoSave() {
      if (this.state) this.saveSlot(this.activeSlot||1);
    },

    loadSlot(slot) {
      try {
        const raw = localStorage.getItem(SAVE_PREFIX + slot);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (this.state) window.FW2.Completion?.capture(this.state);
        this.activeSlot=Number(slot);this.state = hydrateState(parsed.state);
        window.FW2.Completion?.idFor(this.state, slot);
        window.FW2.Completion?.capture(this.state, slot);
        window.FW2.Audio.init();
        this.mode = 'overworld';
        this.initMapPatrols(this.state.currentMap);
        window.FW2.UI.setScreen('overworld');
        window.FW2.UI.updateHUD(this.state, this.maps[this.state.currentMap]);
        window.FW2.Audio.playMusic(this.maps[this.state.currentMap].music);
        window.FW2.UI.toast(`Loaded Slot ${slot}!`, 'green');
      } catch (_) {
        window.FW2.UI.toast('Failed to load save!', 'red');
      }
    },

    initMapPatrols(mapId) {
      const m = this.maps[mapId];
      this.patrols = {};
      if (!m) return;
      for (const e of m.enemies) {
        this.patrols[e.id] = { x: e.x + 0.5, y: e.y + 0.5, dir: 1, hidden: false };
      }
    },

    warpTo(mapId, tx, ty) {
      if (!this.maps[mapId]) return;
      this.state.currentMap = mapId;
      this.state.player.x = tx + 0.5;
      this.state.player.y = ty + 0.5;
      this.walkTarget = null;
      this.enemyCooldown = 1.1;
      this.transitionAlpha = 0.85;
      if (!this.state.visitedMaps.includes(mapId)) {
        this.state.visitedMaps.push(mapId);
        window.FW2.UI.toast(`Discovered ${this.maps[mapId].name}!`, 'gold');
      }
      this.initMapPatrols(mapId);
      window.FW2.UI.updateHUD(this.state, this.maps[mapId]);
      window.FW2.Audio.playMusic(this.maps[mapId].music);
      this.autoSave();
    },

    getObjectiveText() {
      const s = this.state;
      if (!s) return '';
      const totalClocks = Object.keys(window.FW2.Data.CLOCK_INFO).length;
      if (s.clocks.filter(id=>!id.startsWith('time_')).length < 8) {
        const next = Object.values(window.FW2.Data.CLOCK_INFO).find(c => !c.id.startsWith('time_') && !s.clocks.includes(c.id));
        return `Recover ${next.name} (${next.zone})`;
      }
      if(s.endingsSeen.includes('true')||s.endingsSeen.includes('normal'))return 'Explore, forge equipment and complete the archive!';
      if (s.currentMap !== 'flipside') return 'Enter Flipside Core Portal (Deep Mine)';
      if (!s.defeatedBosses.includes('boss_malware')) return 'Defeat Malware Chica';
      const final=s.logs.length>=(window.FW2.Progression?.logThreshold||16)?'boss_chronarch':'boss_nullbear';if(!s.defeatedBosses.includes(final))return 'Defeat '+window.FW2.Data.ENEMIES[final].name+'!';if(s.clocks.length<totalClocks)return 'Recover remaining clocks and complete the archive!';
      return 'Animatronica Saved — Explore Secrets!';
    },

    getQuestProgress(q) {
      const s = this.state;
      if (!s) return 0;
      switch (q.metric) {
        case 'battlesWon': return s.battlesWon || 0;
        case 'fishCount': return s.fishCount || 0;
        case 'heroCount': return s.unlockedChars.length;
        case 'logCount': return s.logs.length;
        case 'clockCount': return s.clocks.length;
        case 'coliseumWave': return s.coliseumWave || 0;
        default: return 0;
      }
    },

    claimQuest(q) {
      const s = this.state;
      s.claimedQuests = s.claimedQuests || [];
      if (s.claimedQuests.includes(q.id) || this.getQuestProgress(q) < q.target) return;
      s.claimedQuests.push(q.id);
      const rw = q.reward || {};
      if (rw.tokens) s.tokens += rw.tokens;
      if (rw.chip && !s.ownedChips.includes(rw.chip)) {
        s.ownedChips.push(rw.chip);
        if (s.equippedChips.length < 4) s.equippedChips.push(rw.chip);
      }
      if (rw.byte && !s.ownedBytes.includes(rw.byte)) {
        s.ownedBytes.push(rw.byte);
        if (s.equippedBytes.length < 4) s.equippedBytes.push(rw.byte);
      }
      if (rw.items) {
        for (const [iid, qty] of Object.entries(rw.items)) s.inventory[iid] = (s.inventory[iid] || 0) + qty;
      }
      s.skillPoints = (s.skillPoints || 0) + 1;
      window.FW2.Audio.sfx('clock');
      window.FW2.UI.toast(`Quest Complete: ${q.rewardLabel} + 1 SP!`, 'gold');
      this.autoSave();
    },

    isSolid(mapDef, cx, cy) {
      return Engine.solid(mapDef, cx, cy);
    },

    healWholeParty() {
      const nuz = this.state.difficulty === 'nuzlocke' || this.state.difficulty === 'hc_nuz';
      const dead = nuz ? (this.state.deadChars || []) : [];
      for (const id of this.state.unlockedChars) {
        if (dead.includes(id)) continue;
        this.state.roster[id].hp = getCharStats(id, this.state).maxHp;
      }
      window.FW2.Audio.sfx('heal');
      window.FW2.UI.toast(nuz ? 'Surviving party restored! (Dead stay dead)' : 'Party fully restored!', 'green');
      window.FW2.UI.updateHUD(this.state, this.maps[this.state.currentMap]);
    },

    unlockAchievement(id) {
      const s = this.state;
      if (!s) return;
      s.achievements = s.achievements || [];
      if (s.achievements.includes(id)) return;
      const meta = (window.FW2.Data.ACHIEVEMENTS || []).find(a => a.id === id);
      if (!meta) return;
      s.achievements.push(id);
      window.FW2.Completion?.capture(s);
      window.FW2.UI.toast(`Trophy: ${meta.name}!`, 'gold');
    },

    checkAchievements() {
      const s = this.state;
      if (!s) return;
      window.FW2.Progression?.scan(s);
      if ((s.seenEnemies || []).length >= 1) this.unlockAchievement('first_win');
      if (s.unlockedChars.length >= 8) this.unlockAchievement('recruit_8');
      if (s.unlockedChars.length >= 16) this.unlockAchievement('recruit_16');
      if (s.unlockedChars.length >= Object.keys(window.FW2.Data.CHARACTERS).length) this.unlockAchievement('recruit_24');
      if (s.clocks.filter(id=>!id.startsWith('time_')).length>=8) this.unlockAchievement('clocks_5');
      if (s.logs.length >= 5) this.unlockAchievement('logs_5');
      if ((s.inventory.red_pearl || 0) > 0) this.unlockAchievement('pearl');
      if (s.endingsSeen.includes('true')) this.unlockAchievement('ending_true');
      if (s.endingsSeen.includes('secret')) this.unlockAchievement('ending_secret');
      if (window.FW2.Endings) {
        const newly = window.FW2.Endings.evaluate(s);
        newly.forEach(en => {
          window.FW2.UI.toast(`Ending #${en.num}: ${en.title}!`, 'gold');
        });
      }
      window.FW2.Completion?.capture(s);
    },

    startColiseumWave(waveIdx = 0) {
      const waves = window.FW2.Data.COLISEUM_WAVES;
      const wave = waves[waveIdx];
      if (!wave) return;
      this.mode = 'battle';
      window.FW2.Audio.sfx('challenger');
      window.FW2.Battle.start(this.state, wave.enemies, { isBoss: true, bossMeta: { coliseumWave: waveIdx, id: 'col_' + waveIdx } }, (res) => {
        if (res === 'win') {
          this.state.tokens += wave.tokens;
          this.state.coliseumWave = Math.max(this.state.coliseumWave || 0, waveIdx + 1);
          window.FW2.UI.toast(`Cleared ${wave.name}! +${wave.tokens}T`, 'gold');
          if (waveIdx + 1 < waves.length) {
            this.healWholeParty();
            this.mode = 'overworld';
            window.FW2.UI.setScreen('overworld');
            window.FW2.UI.startDialogue([
              { speaker: 'Lolbit Arena', sprite: 'lolbit', tag: 'Boss Rush', text: `${wave.name} cleared! Ready for ${waves[waveIdx + 1].name}?`,
                choices: [
                  { label: 'Next Round!', onChoose: () => this.startColiseumWave(waveIdx + 1) },
                  { label: 'Rest First', onChoose: () => { window.FW2.Audio.playMusic('circus'); } }
                ]
              }
            ]);
            return;
          } else {
            this.state.inventory.golden_ticket = 1;
            this.unlockAchievement('coliseum');
            window.FW2.Audio.sfx('clock');
            window.FW2.UI.toast('CHAMPION! Earned the Coliseum Pass!', 'gold');
          }
        }
        this.onBattleComplete(res, null, null);
      });
    },

    tryInteract() {
      if (this.interactCooldown > 0) return;
      const mapDef = this.maps[this.state.currentMap];
      const px = this.state.player.x;
      const py = this.state.player.y;
      const dist = (x, y) => Math.hypot(px - (x + 0.5), py - (y + 0.5));

      if(mapDef.id==='hills'&&dist(11,3)<1.6){this.interactCooldown=0.5;const n=this.state.clocks.length;window.FW2.UI.startDialogue([{speaker:'Grand Clock',sprite:'fredbear',tag:'Temporal resonance',text:n?('Your '+n+' recovered clocks grant '+(n*1.2).toFixed(1)+'% HP and '+(n*.8).toFixed(1)+'% ATK. Press C in battle to freeze enemies for '+(2+Math.min(6,n*.25)).toFixed(1)+' seconds once per fight. The tower also restores your party.'): 'Recover your first timepiece to awaken the Grand Clock.'}],()=>{if(n)this.healWholeParty();});return;}
      // Cupcake Dash Arcade Cabinet (Pinwheel Funhouse)
      const arc = ARCADE_SPOT[this.state.currentMap];
      if (arc && dist(arc.x, arc.y) < 1.9) {
        this.interactCooldown = 0.4;
        window.FW2.UI.openArcadeDialog();
        return;
      }

      // Glitch Tree Secret Shortcuts
      const gt = GLITCH_TREES[this.state.currentMap];
      if (gt && dist(gt.x, gt.y) < 1.9) {
        this.interactCooldown = 0.5;
        window.FW2.Audio.sfx('warp');
        window.FW2.UI.toast(`Glitch Tree warp -> ${this.maps[gt.to].name}!`, 'pink');
        this.warpTo(gt.to, gt.tx, gt.ty);
        return;
      }

      // Fountains
      for (const f of mapDef.fountains || []) {
        if (dist(f.x, f.y) < 1.9) {
          this.interactCooldown = 0.4;
          this.healWholeParty();
          return;
        }
      }

      // Chests
      for (const c of mapDef.chests || []) {
        if (!this.state.openedChests.includes(c.id) && dist(c.x, c.y) < 1.8) {
          this.interactCooldown = 0.4;
          this.state.openedChests.push(c.id);
          const rw = c.reward;
          if (rw.tokens) this.state.tokens += rw.tokens;
          if (rw.chip && !this.state.ownedChips.includes(rw.chip)) {
            this.state.ownedChips.push(rw.chip);
            if (this.state.equippedChips.length < 4) this.state.equippedChips.push(rw.chip);
          }
          if (rw.byte && !this.state.ownedBytes.includes(rw.byte)) {
            this.state.ownedBytes.push(rw.byte);
            if (this.state.equippedBytes.length < 4) this.state.equippedBytes.push(rw.byte);
          }
          if (rw.items) {
            for (const [iid, qty] of Object.entries(rw.items)) {
              this.state.inventory[iid] = (this.state.inventory[iid] || 0) + qty;
            }
          }
          window.FW2.Audio.sfx('chest');
          window.FW2.UI.toast(`Found: ${c.label}`, 'gold');
          window.FW2.UI.updateHUD(this.state, mapDef);
          this.autoSave();
          return;
        }
      }

      // Collectible clock timepieces
      for(const c of mapDef.clocks||[]){if(!this.state.clocks.includes(c.id)&&dist(c.x,c.y)<1.8){this.state.clocks.push(c.id);window.FW2.Audio.sfx("clock");window.FW2.UI.toast("Recovered "+window.FW2.Data.CLOCK_INFO[c.id].name+"! Passive HP/ATK boost and battle time power.","gold");this.checkAchievements();this.autoSave();window.FW2.UI.updateHUD(this.state,mapDef);return;}}
      // Memory Logs
      for (const lg of mapDef.logs || []) {
        if (dist(lg.x, lg.y) < 1.8) {
          this.interactCooldown = 0.4;
          const info = window.FW2.Data.MEMORY_LOGS[lg.id];
          const isNew = !this.state.logs.includes(lg.id);
          if (isNew) {
            this.state.logs.push(lg.id);
            window.FW2.Audio.sfx('clock');
            window.FW2.UI.toast(`Decrypted ${info.title}!`, 'pink');
          }
          window.FW2.UI.startDialogue([
            { speaker: info.title, sprite: 'shadow_bonnie', tag: `Memory Log (${this.state.logs.length}/${Object.keys(window.FW2.Data.MEMORY_LOGS).length})`, text: info.text }
          ], () => {
            window.FW2.UI.updateHUD(this.state, mapDef);
            this.autoSave();
          });
          return;
        }
      }

      // Beacons (Deep Mine 3-beacon puzzle)
      for (const bc of mapDef.beacons || []) {
        if (dist(bc.x, bc.y) < 1.7) {
          this.interactCooldown = 0.45;
          if (this.state.beaconsSolved) {
            window.FW2.UI.toast('The Seal is already open!', 'green');
            return;
          }
          if (bc.id === this.state.beaconProgress + 1) {
            this.state.beaconProgress++;
            window.FW2.Audio.sfx('beacon');
            if (this.state.beaconProgress >= 3) {
              this.state.beaconsSolved = true;
              window.FW2.UI.toast('All 3 Beacons lit! Dread-Endo’s barrier dropped!', 'gold');
              window.FW2.Audio.sfx('clock');
            } else {
              window.FW2.UI.toast(`Beacon #${bc.id} lit! (${this.state.beaconProgress}/3)`, 'green');
            }
          } else {
            this.state.beaconProgress = 0;
            window.FW2.Audio.sfx('cancel');
            window.FW2.UI.toast('Wrong order! Press 1 → 2 → 3.', 'red');
          }
          return;
        }
      }

      // Portals
      for (const p of mapDef.portals || []) {
        if (dist(p.x, p.y) < 1.9) {
          this.interactCooldown = 0.5;
          if (p.secret) {
            if ((this.state.inventory.red_pearl || 0) <= 0) {
              window.FW2.UI.startDialogue([
                { speaker: 'Sub-Level 4 Door', sprite: 'omc', tag: 'Sealed', text: 'A crimson keyhole pulses here. Old Man Consequences spoke of a Red Pearl hidden at Lilygear Lake.' }
              ]);
              return;
            }
            window.FW2.Audio.sfx('warp');
            this.warpTo(p.to || 'sublevel4', p.tx || 3, p.ty || 7);
            return;
          }
          if (p.reqClocks && this.state.clocks.filter(id=>!id.startsWith('time_')).length < p.reqClocks) {
            window.FW2.UI.toast(`Need ${p.reqClocks} boss Core Clocks (${this.state.clocks.filter(id=>!id.startsWith("time_")).length}/${p.reqClocks})`, 'red');
            window.FW2.Audio.sfx('cancel');
            return;
          }
          this.warpTo(p.to, p.tx, p.ty);
          return;
        }
      }

      // Bosses
      for (const b of mapDef.bosses || []) {
        if (dist(b.x, b.y) < 2.2) {
          this.interactCooldown = 0.5;
          if (b.requiresBeacons && !this.state.beaconsSolved) {
            window.FW2.UI.toast('Light Beacons 1 → 2 → 3 first to break the seal!', 'red');
            window.FW2.Audio.sfx('cancel');
            return;
          }
          const alternate=b.finalBoss&&this.state.logs.length>=(window.FW2.Progression?.logThreshold||16);
          const introLine = alternate ? [{speaker:'The Chronarch',sprite:'boss_chronarch',tag:'Alternate Final Boss',text:'You have decoded the forbidden archive. The ordinary guardian can no longer stand in your way. Face the keeper of time!'}] : b.finalBoss
            ? [{ speaker: 'NULL-BEAR', sprite: 'boss_nullbear', tag: 'Final Boss', text: 'Welcome to the Flipside Core. You came to erase the scraps again? Come then — prove this world deserves to stay!' }]
            : [{ speaker: b.name, sprite: b.sprite, tag: 'Boss Encounter', text: `You challenge ${b.name}! Prepare your party!` }];
          if(alternate&&this.state.defeatedBosses.includes(b.id)){introLine[0].choices=[{label:'Challenge the Chronarch',onChoose:()=>this.startBossBattle(b)},{label:'Rematch NULL-BEAR',onChoose:()=>this.startBossBattle({...b,forceNormal:true})},{label:'Leave',onChoose:()=>{}}];window.FW2.UI.startDialogue(introLine);}else window.FW2.UI.startDialogue(introLine, () => this.startBossBattle(b));
          return;
        }
      }

      // NPCs
      for (const n of mapDef.npcs || []) {
        if (n.kind === 'recruit' && this.state.unlockedChars.includes(n.charId)) continue;
        if (dist(n.x, n.y) < 2.0) {
          this.interactCooldown = 0.4;
          if (n.kind === 'fredbear') {
            const lines = this.state.clocks.filter(id=>!id.startsWith('time_')).length>=8
              ? window.FW2.Data.DIALOGUES.fredbear_ready
              : this.state.seenFlags.includes('intro')
                ? window.FW2.Data.DIALOGUES.fredbear_progress
                : window.FW2.Data.DIALOGUES.fredbear_intro;
            window.FW2.UI.startDialogue(lines);
          } else if (n.kind === 'shop') {
            window.FW2.UI.openShopDialog();
          } else if (n.kind === 'coliseum') {
            const waves = window.FW2.Data.COLISEUM_WAVES;
            window.FW2.UI.startDialogue([
              { speaker: 'Lolbit Arena', sprite: 'lolbit', tag: 'Boss Rush',
                text: `Welcome to the Pinwheel Coliseum! Fight 4 escalating boss rounds for massive Faz Tokens and the Coliseum Pass!`,
                choices: [
                  { label: 'Enter Round 1', onChoose: () => this.startColiseumWave(0) },
                  { label: 'Visit Shop', onChoose: () => window.FW2.UI.openShopDialog() },
                  { label: 'Maybe Later', onChoose: () => {} }
                ]
              }
            ]);
          } else if (n.kind === 'fishing') {
            window.FW2.UI.startDialogue(window.FW2.Data.DIALOGUES.deedee_lake, () => {
              window.FW2.UI.openFishingDialog();
            });
          } else if (n.kind === 'omc') {
            const hasPearl = (this.state.inventory.red_pearl || 0) > 0;
            window.FW2.UI.startDialogue(hasPearl ? window.FW2.Data.DIALOGUES.omc_has_pearl : window.FW2.Data.DIALOGUES.omc_lake);
          } else if (n.kind === 'ramble') {
            window.FW2.UI.startDialogue(window.FW2.Data.DIALOGUES.ramble_200, () => {
              const firstTime = !this.state.seenFlags.includes('ramble_200');
              if (firstTime) {
                this.state.seenFlags.push('ramble_200');
                this.state.tokens += 500;
                this.state.skillPoints = (this.state.skillPoints || 0) + 1;
                window.FW2.Audio.sfx('clock');
                window.FW2.UI.toast('SURVIVED ALL 200 LINES! +500 T & +1 SP!', 'gold');
              } else {
                window.FW2.UI.toast('You listened to all 200 lines... AGAIN?!', 'pink');
              }
              window.FW2.UI.updateHUD(this.state, mapDef);
              this.autoSave();
            }, { locked: true });
          } else if (n.kind === 'recruit') {
            const ch = window.FW2.Data.CHARACTERS[n.charId];
            window.FW2.UI.triggerChallengerFlash(ch.id, () => {
              window.FW2.UI.startDialogue([
                { speaker: ch.name, sprite: ch.id, tag: 'New Ally!', text: window.FW2.Data.RECRUIT_QUOTES[ch.id] || 'Let’s save Animatronica!' }
              ], () => {
                this.state.unlockedChars.push(ch.id);
                const avgLvl = Math.max(1, Math.round(this.state.activeParty.reduce((a, id) => a + this.state.roster[id].level, 0) / Math.max(1, this.state.activeParty.length)));
                this.state.roster[ch.id].level = avgLvl;
                this.state.roster[ch.id].hp = getCharStats(ch.id, this.state).maxHp;
                if (this.state.activeParty.length < 4) this.state.activeParty.push(ch.id);
                window.FW2.Audio.sfx('levelup');
                window.FW2.UI.toast(`${ch.name} joined your squad!`, 'gold');
                this.checkAchievements();
                window.FW2.UI.updateHUD(this.state, mapDef);
                this.autoSave();
              });
            });
          }
          return;
        }
      }
    },

    startBossBattle(bossMeta) {
      if(bossMeta.finalBoss && !bossMeta.forceNormal && window.FW2.Progression && this.state.logs.length>=window.FW2.Progression.logThreshold) bossMeta={...bossMeta,id:"boss_chronarch",group:["boss_chronarch"],name:"The Chronarch",alternate:true};
      bossMeta={...bossMeta,rematch:this.state.defeatedBosses.includes(bossMeta.id)};
      this.mode = 'battle';
      window.FW2.Battle.start(this.state, bossMeta.group, { isBoss: true, bossMeta }, (res, meta) => {
        this.onBattleComplete(res, meta, null);
      });
    },

    startChallengerBattle(charId) {
      const ch = window.FW2.Data.CHARACTERS[charId];
      if (!ch) return;
      this.mode = 'battle';
      window.FW2.Audio.sfx('siren');
      window.FW2.Battle.start(this.state, [charId], { isBoss: true, isChallenger: true, bossMeta: { challengerId: charId } }, (res) => {
        if (res === 'win') {
          if (!this.state.unlockedChars.includes(charId)) {
            this.state.unlockedChars.push(charId);
            const avgLvl = Math.max(1, Math.round(this.state.activeParty.reduce((a, id) => a + this.state.roster[id].level, 0) / this.state.activeParty.length));
            this.state.roster[charId].level = avgLvl;
            this.state.roster[charId].hp = getCharStats(charId, this.state).maxHp;
            if (this.state.activeParty.length < 4) this.state.activeParty.push(charId);
            this.unlockAchievement('challenger_win');
            window.FW2.Audio.sfx('levelup');
            window.FW2.UI.toast(`DEFEATED & UNLOCKED: ${ch.name}!`, 'gold');
          }
          this.autoSave();
        }
        this.onBattleComplete(res, null, null);
      });
    },

    startRandomEncounter() {
      const mapDef = this.maps[this.state.currentMap];
      if (!mapDef || !mapDef.enemies || !mapDef.enemies.length) return;
      const sample = mapDef.enemies[Math.floor(Math.random() * mapDef.enemies.length)];
      const group = Math.random() < 0.14 ? ['gold_endo', sample.group[0]] : sample.group;
      window.FW2.Audio.sfx('wipe');
      this.mode = 'battle';
      window.FW2.Battle.start(this.state, group, { isBoss: false }, (res) => {
        if (res === 'win') this.unlockAchievement('random_ambush');
        this.onBattleComplete(res, null, null);
      });
    },

    startMobBattle(enemyDef) {
      window.FW2.Audio.sfx('wipe');
      this.mode = 'battle';
      window.FW2.Battle.start(this.state, enemyDef.group, { isBoss: false }, (res) => {
        this.onBattleComplete(res, null, enemyDef.id);
      });
    },

    onBattleComplete(result, bossMeta, mobId) {
      const mapDef = this.maps[this.state.currentMap];
      if (result === 'lose') {
        const isHardcore = this.state.difficulty === 'hardcore' || this.state.difficulty === 'hc_nuz';
        if (isHardcore) {
          window.FW2.UI.showWasted('HARDCORE WIPE — Save Permanently Deleted!', () => {
            window.FW2.Completion?.capture(this.state, null, 'Hardcore wipe');
            window.FW2.Completion?.captureSlot(this.activeSlot||1);
            try { localStorage.removeItem(SAVE_PREFIX + (this.activeSlot||1)); } catch (_) {}
            this.state = null;
            this.mode = 'title';
            window.FW2.UI.setScreen('title');
            window.FW2.Audio.playMusic('title');
            window.FW2.UI.toast('HARDCORE GAME OVER — Save Deleted!', 'red');
          });
          return;
        }
        const isNuz = this.state.difficulty === 'nuzlocke' || this.state.difficulty === 'hc_nuz';
        const deadList = isNuz ? (this.state.deadChars || []) : [];
        const anyAlive = this.state.unlockedChars.some(id => !deadList.includes(id));
        if (isNuz && !anyAlive) {
          window.FW2.UI.showWasted('NUZLOCKE WIPE — All Animatronics Fell!', () => {
            window.FW2.Completion?.capture(this.state, null, 'Nuzlocke wipe');
            this.state = null;
            this.mode = 'title';
            window.FW2.UI.setScreen('title');
            window.FW2.Audio.playMusic('title');
            window.FW2.UI.toast('NUZLOCKE GAME OVER — All heroes lost!', 'red');
          });
          return;
        }
        window.FW2.UI.showWasted('Respawning in Fazbear Hills...', () => {
          this.enemyCooldown = 2.0;
          this.healWholeParty();
          this.mode = 'overworld';
          window.FW2.UI.setScreen('overworld');
          this.warpTo('hills', 4, 7);
          window.FW2.UI.toast('Returned to Fazbear Hills — party restored!', 'red');
        });
        return;
      } else if (result === 'win') {
        window.FW2.Completion?.capture(this.state);
        if (!bossMeta && (this.state.battlesWon || 0) > 0 && (this.state.battlesWon % 3) === 0) {
          this.state.skillPoints = (this.state.skillPoints || 0) + 1;
          window.FW2.UI.toast('+1 Skill Point! (Party → Skill Tree)', 'pink');
        }
        if (mobId && this.patrols[mobId]) {
          this.patrols[mobId].hidden = true;
          this.patrols[mobId].respawn = 14;
        }
        if (!bossMeta) {
          // Authentic FNaF World "A NEW CHALLENGER!" duel (works on both roaming mobs & random encounters!)
          const locked = Object.keys(window.FW2.Data.CHARACTERS).filter(id => !this.state.unlockedChars.includes(id) && id!=="god");
          const chance = this.state.equippedChips.includes('find_chars') ? 0.65 : 0.2;
          if (locked.length > 0 && Math.random() < chance && !window.FW2.UI.isDialogueOpen()) {
            const pickId = locked[Math.floor(Math.random() * locked.length)];
            const ch = window.FW2.Data.CHARACTERS[pickId];
            this.autoSave();
            this.mode = 'overworld';
            window.FW2.UI.setScreen('overworld');
            window.FW2.UI.triggerChallengerFlash(pickId, () => {
              window.FW2.UI.startDialogue([
                { speaker: 'NEW CHALLENGER!', sprite: pickId, tag: 'Duel!', text: `${ch.name} leaps out to test your squad! "Defeat me and I'll join your team!"` }
              ], () => this.startChallengerBattle(pickId));
            });
            return;
          }
        }
        if (bossMeta && !bossMeta.challengerId) {
          if (!this.state.defeatedBosses.includes(bossMeta.id)) {
            this.state.defeatedBosses.push(bossMeta.id);
            const bonusSp = this.state.difficulty === 'hard' ? 2 : 1;
            this.state.skillPoints = (this.state.skillPoints || 0) + bonusSp;
            window.FW2.UI.toast(`Boss Bonus: +${bonusSp} Skill Point${bonusSp > 1 ? 's' : ''}!`, 'pink');
          }
          if (bossMeta.seasonal === 'halloween') {
            this.state.inventory.pumpkin_crown = 1;
            this.unlockAchievement('halloween_clear');
          }
          if (bossMeta.seasonal === 'christmas') {
            this.state.inventory.star_ornament = 1;
            this.unlockAchievement('christmas_clear');
          }
          if (bossMeta.clock && !this.state.clocks.includes(bossMeta.clock)) {
            this.state.clocks.push(bossMeta.clock);
            this.state.skillPoints = (this.state.skillPoints || 0) + 1;
            window.FW2.Audio.sfx('clock');
            window.FW2.UI.toast(`Recovered ${window.FW2.Data.CLOCK_INFO[bossMeta.clock].name}! (${this.state.clocks.length}/${Object.keys(window.FW2.Data.CLOCK_INFO).length}) +1 SP!`, 'gold');
          }
          this.autoSave();
          if (bossMeta.secretBoss && !bossMeta.rematch) {
            if (!this.state.endingsSeen.includes('secret')) this.state.endingsSeen.push('secret');
            this.mode = 'overworld';
            window.FW2.UI.setScreen('overworld');
            window.FW2.UI.updateHUD(this.state, mapDef);
            window.FW2.UI.showEnding('secret');
            return;
          }
          if (bossMeta.finalBoss && !bossMeta.rematch) {
            if (this.state.difficulty === 'hard') this.unlockAchievement('hard_clear');
            const key = bossMeta.alternate ? 'true' : 'normal';
            if (!this.state.endingsSeen.includes(key)) this.state.endingsSeen.push(key);
            this.mode = 'overworld';
            window.FW2.UI.setScreen('overworld');
            window.FW2.UI.updateHUD(this.state, mapDef);
            window.FW2.UI.showEnding(key);
            return;
          }
        }
      }
      this.enemyCooldown = 2.0;
      this.checkAchievements();
      this.mode = 'overworld';
      window.FW2.UI.setScreen('overworld');
      window.FW2.UI.updateHUD(this.state, mapDef);
      window.FW2.Audio.playMusic(mapDef.music);
      this.autoSave();
    },

    afterEndingContinue() {
      const mapDef = this.maps[this.state.currentMap];
      window.FW2.Audio.playMusic(mapDef.music);
      this.autoSave();
    },

    updateOverworld(dt) {
      if (window.FW2.UI.isAnyModalOpen() || window.FW2.UI.isDialogueOpen()) { this.playerMoving=false; return; }
      const mapDef = this.maps[this.state.currentMap];
      if (this.interactCooldown > 0) this.interactCooldown -= dt;
      if (this.enemyCooldown > 0) this.enemyCooldown -= dt;
      if (this.transitionAlpha > 0) this.transitionAlpha = Math.max(0, this.transitionAlpha - dt * 2.5);

      let dx = 0, dy = 0;
      if (this.keys['arrowleft'] || this.keys['a']) dx -= 1;
      if (this.keys['arrowright'] || this.keys['d']) dx += 1;
      if (this.keys['arrowup'] || this.keys['w']) dy -= 1;
      if (this.keys['arrowdown'] || this.keys['s']) dy += 1;

      if (dx !== 0 || dy !== 0) {
        this.walkTarget = null;
      } else if (this.walkTarget) {
        const tx = this.walkTarget.x - this.state.player.x;
        const ty = this.walkTarget.y - this.state.player.y;
        const d = Math.hypot(tx, ty);
        if (d < 0.25) {
          const shouldInt = this.walkTarget.interact;
          this.walkTarget = null;
          if (shouldInt) this.tryInteract();
        } else {
          dx = tx / d;
          dy = ty / d;
        }
      }

      this.playerMoving=false;
      if (dx !== 0 || dy !== 0) {
        const p=this.state.player,oldX=p.x,oldY=p.y;
        p.direction=window.FW2.OverworldSprites?.direction(dx,dy,p.direction)||p.direction||'down';
        Engine.move(mapDef, p, dx, dy, dt, this.sprinting || this.keys['shift']);
        this.playerMoving=Math.hypot(p.x-oldX,p.y-oldY)>0.0001;
        if(this.playerMoving)p.direction=window.FW2.OverworldSprites?.direction(p.x-oldX,p.y-oldY,p.direction)||p.direction;

        // Authentic FNaF World random walking chance encounters!
        if (this.state.randomEncounters !== false && this.enemyCooldown <= 0 && mapDef.enemies && mapDef.enemies.length) {
          this.stepAccum = (this.stepAccum || 0) + dt;
          if (this.stepAccum > 1.35) {
            this.stepAccum = 0;
            if (Math.random() < 0.14) {
              this.startRandomEncounter();
              return;
            }
          }
        }
      }

      // Auto-heal subtle sparkle when standing right on a fountain
      for (const f of mapDef.fountains || []) {
        if (Engine.near(this.state.player.x, this.state.player.y, f.x + 0.5, f.y + 0.5, 0.65)) {
          let needed = false;
          for (const id of this.state.unlockedChars) {
            if (this.state.roster[id].hp < getCharStats(id, this.state).maxHp) needed = true;
          }
          if (needed) this.healWholeParty();
        }
      }

      // Check exits
      for (const ex of mapDef.exits || []) {
        const px = this.state.player.x;
        const py = this.state.player.y;
        if (px >= ex.x - 0.1 && px <= ex.x + ex.w + 0.1 && py >= ex.y - 0.1 && py <= ex.y + ex.h + 0.1) {
          this.warpTo(ex.to, ex.tx, ex.ty);
          return;
        }
      }

      // Roaming enemies
      for (const e of mapDef.enemies || []) {
        const p = this.patrols[e.id];
        if (!p) continue;
        if (p.hidden) {
          p.respawn -= dt;
          if (p.respawn <= 0) p.hidden = false;
          continue;
        }
        Engine.patrol(p, e, dt);

        if (this.enemyCooldown <= 0 && Engine.near(this.state.player.x, this.state.player.y, p.x, p.y, 0.72)) {
          this.startMobBattle(e);
          return;
        }
      }
    },

    terrainLayer(mapDef) {
      const revision = window.FW2.Sprites.getPropRevision() + (window.FW2.Scenery.getTextureRevision?.() || 0);
      if (this.terrainCache && this.terrainCache.map === mapDef && this.terrainCache.revision === revision) return this.terrainCache;
      const canvas = this.terrainCache ? this.terrainCache.canvas : document.createElement('canvas');
      canvas.width = COLS * TILE;
      canvas.height = ROWS * TILE;
      const ctx = canvas.getContext('2d');
      const water = [];
      // Two passes preserve scenery silhouettes and eliminate cut-off bush edges.
      const scenery = window.FW2.Scenery;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const ch = mapDef.grid[r][c];
          scenery.ground(ctx, mapDef, c, r, ch, TILE);
          if (ch === 'W') water.push([c, r]);
        }
      }
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          scenery.obstacle(ctx, mapDef, c, r, mapDef.grid[r][c], TILE);
        }
      }

      this.terrainCache = { map: mapDef, revision, canvas, water };
      return this.terrainCache;
    },

    renderOverworld(mapDef, isTitleAttract = false) {
      const ctx = this.ctx;
      const { drawHero, drawEnemy } = window.FW2.Sprites;

      const terrain = this.terrainLayer(mapDef);
      ctx.drawImage(terrain.canvas, 0, 0);
      for (const [c, r] of terrain.water) {
        const shimmer = Math.sin(this.time * 2.5 + r + c) * 0.08;
        ctx.fillStyle = `rgba(255,255,255,${0.12 + shimmer})`;
        ctx.fillRect(c * TILE + 6, r * TILE + 14 + Math.sin(this.time * 3 + c) * 3, 28, 3);
      }

      // Red glow on OMC corner of Lilygear Lake
      if (mapDef.id === 'lake') {
        const rg = ctx.createRadialGradient(3.5 * TILE, 3.5 * TILE, 10, 3.5 * TILE, 3.5 * TILE, 130);
        rg.addColorStop(0, 'rgba(255, 38, 68, 0.36)');
        rg.addColorStop(1, 'rgba(255, 38, 68, 0)');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, 260, 260);
      }

      // Exit directional labels
      ctx.font = 'bold 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      for (const ex of mapDef.exits || []) {
        const cx = (ex.x + ex.w / 2) * TILE;
        const cy = (ex.y + ex.h / 2) * TILE;
        ctx.fillStyle = 'rgba(91,224,255,0.32)';
        ctx.fillRect(ex.x * TILE, ex.y * TILE, ex.w * TILE, ex.h * TILE);
        const lx = Math.max(58, Math.min(COLS * TILE - 58, cx));
        const ly = Math.max(60, Math.min(ROWS * TILE - 18, cy));
        ctx.fillStyle = 'rgba(10,14,32,0.78)';
        ctx.fillRect(lx - 54, ly - 10, 108, 18);
        ctx.fillStyle = '#5be0ff';
        ctx.fillText(ex.label, lx, ly + 3);
      }

      // Fountains (glossy PNG prop!)
      for (const f of mapDef.fountains || []) {
        const x = (f.x + 0.5) * TILE, y = (f.y + 0.5) * TILE;
        if (!window.FW2.Sprites.drawProp(ctx, 'fountain', x, y, 52, 52)) {
          ctx.strokeStyle = '#5cf29b'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.fillStyle = '#b9ffd6'; ctx.font = 'bold 9px monospace';
        ctx.fillText('HEAL', x, y + 26);
      }

      // Seasonal Halloween & Christmas decorations right in Fazbear Hills & event maps!
      const theme = (this.state && this.state.eventTheme) || 'both';
      if (mapDef.id === 'hills') {
        if (theme === 'both' || theme === 'halloween') {
          window.FW2.Sprites.drawProp(ctx, 'pumpkin', 3.4 * TILE, 5.2 * TILE, 36, 36);
          window.FW2.Sprites.drawProp(ctx, 'pumpkin', 7.3 * TILE, 9.5 * TILE, 34, 34);
        }
        if (theme === 'both' || theme === 'christmas') {
          window.FW2.Sprites.drawProp(ctx, 'xmas_tree', 15.6 * TILE, 5.1 * TILE, 46, 54);
          window.FW2.Sprites.drawProp(ctx, 'xmas_tree', 21.4 * TILE, 5.1 * TILE, 44, 52);
        }
      } else if (mapDef.id === 'halloween') {
        window.FW2.Sprites.drawProp(ctx, 'pumpkin', 6.5 * TILE, 4.5 * TILE, 40, 40);
        window.FW2.Sprites.drawProp(ctx, 'pumpkin', 17.5 * TILE, 4.5 * TILE, 40, 40);
        window.FW2.Sprites.drawProp(ctx, 'pumpkin', 6.5 * TILE, 11.5 * TILE, 38, 38);
        window.FW2.Sprites.drawProp(ctx, 'pumpkin', 17.5 * TILE, 11.5 * TILE, 38, 38);
      } else if (mapDef.id === 'christmas') {
        window.FW2.Sprites.drawProp(ctx, 'xmas_tree', 6.5 * TILE, 4.2 * TILE, 48, 56);
        window.FW2.Sprites.drawProp(ctx, 'xmas_tree', 17.5 * TILE, 4.2 * TILE, 48, 56);
        window.FW2.Sprites.drawProp(ctx, 'xmas_tree', 6.5 * TILE, 11.5 * TILE, 44, 52);
        window.FW2.Sprites.drawProp(ctx, 'xmas_tree', 17.5 * TILE, 11.5 * TILE, 44, 52);
      }

      // Grand Fazbear Hills Clocktower showing all 8 recovered Core Clocks!
      if (mapDef.id === 'hills') {
        const tx = 11.5 * TILE, ty = 3.6 * TILE;
        window.FW2.Sprites.drawProp(ctx, 'clocktower', tx, ty, 78, 100);
        if (this.state) {
          for (let i = 0; i < Object.keys(window.FW2.Data.CLOCK_INFO).length; i++) {
            const ang = (Math.PI * 2 * i) / Object.keys(window.FW2.Data.CLOCK_INFO).length - Math.PI / 2;
            const ox = tx + Math.cos(ang) * 28;
            const oy = ty - 2 + Math.sin(ang) * 24;
            const lit = this.state.clocks.length > i;
            ctx.fillStyle = lit ? '#ffd45c' : 'rgba(20,24,44,0.7)';
            ctx.strokeStyle = lit ? '#fff' : 'rgba(255,255,255,0.35)';
            ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.arc(ox, oy, 2.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
        }
      }

      if (isTitleAttract) {
        // Showcase AI 3D vinyl toy cast flanking the title card cleanly!
        drawHero(ctx, 'freddy', 130, 210, 56, { time: this.time });
        drawHero(ctx, 'bonnie', 110, 380, 54, { time: this.time + 0.7 });
        drawHero(ctx, 'chica', 835, 390, 54, { time: this.time + 1.4 });
        drawHero(ctx, 'foxy', 825, 200, 52, { time: this.time + 2.1 });
        drawHero(ctx, 'boss_nullbear', 480, 88, 44, { time: this.time + 0.4, glow: '#ff3b6b' });
        return;
      }

      const st = this.state;

      // Beacons (Deep Mine)
      for (const bc of mapDef.beacons || []) {
        const x = (bc.x + 0.5) * TILE, y = (bc.y + 0.5) * TILE;
        const lit = st.beaconsSolved || st.beaconProgress >= bc.id;
        ctx.fillStyle = lit ? bc.color : '#28304d';
        ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = bc.color;
        ctx.lineWidth = lit ? 4 : 2;
        ctx.stroke();
        ctx.fillStyle = lit ? '#081020' : '#fff';
        ctx.font = '900 14px monospace';
        ctx.fillText(bc.label, x, y + 5);
      }

      // Portals (glossy PNG prop!)
      for (const p of mapDef.portals || []) {
        const x = (p.x + 0.5) * TILE, y = (p.y + 0.5) * TILE;
        const unlocked = p.secret ? (st.inventory.red_pearl > 0) : (st.clocks.filter(id=>!id.startsWith('time_')).length >= (p.reqClocks || 0));
        ctx.save();
        ctx.globalAlpha = unlocked ? 1 : 0.48;
        const pulse = Math.sin(this.time * 5) * 3;
        window.FW2.Sprites.drawProp(ctx, p.secret ? 'portal_secret' : 'portal_core', x, y, 52 + pulse, 52 + pulse);
        ctx.restore();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 10px "Segoe UI", sans-serif';
        ctx.fillText(p.secret ? 'SUB-4' : 'CORE', x, y - 24);
      }

      // Glitch Tree secret warp shortcuts!
      const gtree = GLITCH_TREES[mapDef.id];
      if (gtree) {
        const x = (gtree.x + 0.5) * TILE, y = (gtree.y + 0.5) * TILE;
        const jx = Math.sin(this.time * 24) > 0.8 ? (Math.random() - 0.5) * 4 : 0;
        window.FW2.Sprites.drawProp(ctx, 'glitch_tree', x + jx, y - 4, 52, 60);
        ctx.fillStyle = '#33ff88';
        ctx.font = 'bold 9px monospace';
        ctx.fillText('WARP?', x, y - 30);
      }

      // Cupcake Dash Arcade Cabinet (Pinwheel Funhouse)
      const arcSpot = ARCADE_SPOT[mapDef.id];
      if (arcSpot) {
        const x = (arcSpot.x + 0.5) * TILE, y = (arcSpot.y + 0.5) * TILE;
        window.FW2.Sprites.drawProp(ctx, 'arcade', x, y - 4, 48, 56);
        ctx.fillStyle = '#ffd45c';
        ctx.font = 'bold 9px monospace';
        ctx.fillText('ARCADE', x, y - 30);
      }

      // Chests (glossy PNG prop!)
      for (const c of mapDef.chests || []) {
        const opened = st.openedChests.includes(c.id);
        const x = (c.x + 0.5) * TILE, y = (c.y + 0.5) * TILE;
        window.FW2.Sprites.drawProp(ctx, opened ? 'chest_open' : 'chest', x, y, 42, 42);
      }

      // Memory Log Terminals (glossy PNG prop!)
      for (const lg of mapDef.logs || []) {
        const x = (lg.x + 0.5) * TILE, y = (lg.y + 0.5) * TILE;
        const got = st.logs.includes(lg.id);
        window.FW2.Sprites.drawProp(ctx, got ? 'terminal_done' : 'terminal', x, y - 2, 44, 48);
        ctx.fillStyle = got ? '#5cf29b' : '#5be0ff';
        ctx.font = 'bold 9px monospace';
        ctx.fillText(got ? 'LOG✓' : 'LOG!', x, y - 24);
      }

      // NPCs
      for (const n of mapDef.npcs || []) {
        if (n.kind === 'recruit' && st.unlockedChars.includes(n.charId)) continue;
        const x = (n.x + 0.5) * TILE, y = (n.y + 0.5) * TILE;
        drawHero(ctx, n.sprite, x, y, 30, { time: this.time + n.x });
        const marker = n.kind === 'shop' ? 'SHOP' : n.kind === 'recruit' ? 'JOIN!' : n.kind === 'fishing' ? 'FISH' : n.kind === 'ramble' ? '200!' : '!';
        ctx.fillStyle = n.kind === 'recruit' ? '#ffd45c' : n.kind === 'ramble' ? '#ff6fb5' : '#5be0ff';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(marker, x, y - 24 + Math.sin(this.time * 5) * 2);
      }

      // Roaming Enemies
      for (const e of mapDef.enemies || []) {
        const p = this.patrols[e.id];
        if (!p || p.hidden) continue;
        const def = window.FW2.Data.ENEMIES[e.group[0]];
        drawEnemy(ctx, def, p.x * TILE, p.y * TILE, 26, { time: this.time });
      }

      // Bosses
      for (const b of mapDef.bosses || []) {
        // Defeated bosses remain available for rematches.
        const x = (b.x + 0.5) * TILE, y = (b.y + 0.5) * TILE;
        if (b.requiresBeacons && !st.beaconsSolved) {
          ctx.strokeStyle = '#ff5b6e';
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 4]);
          ctx.beginPath(); ctx.arc(x, y, 32, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
        }
        const alt=b.finalBoss&&st.logs.length>=(window.FW2.Progression?.logThreshold||16);drawEnemy(ctx, window.FW2.Data.ENEMIES[alt?'boss_chronarch':b.enemyId], x, y, 34, { time: this.time });
        ctx.fillStyle = '#ffd45c';
        ctx.font = 'bold 10px "Segoe UI", sans-serif';
        ctx.fillText(alt?'The Chronarch':b.name, x, y - 34);
      }

      // Walk Target indicator
      if (this.walkTarget) {
        ctx.strokeStyle = 'rgba(255,212,92,0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(this.walkTarget.x * TILE, this.walkTarget.y * TILE, 10, 0, Math.PI * 2); ctx.stroke();
      }

      // Player Lead Character (+ faint follower offset!)
      for(const c of mapDef.clocks||[]){if(!st.clocks.includes(c.id)){const x=(c.x+0.5)*TILE,y=(c.y+0.5)*TILE;window.FW2.Sprites.drawProp(ctx,'clocktower',x,y,37,42);ctx.fillStyle='#fff4af';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.fillText('CLOCK',x,y-22);}}
      const lead = st.activeParty[0] || 'freddy',dir=st.player.direction||'down',moving=!!this.playerMoving;
      const vec=window.FW2.OverworldSprites?.vectors[dir]||({left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[dir]||[0,1]);
      const renderWalker=(id,x,y,size,t)=>{
        if(window.FW2.OverworldSprites)window.FW2.OverworldSprites.draw(ctx,id,x*TILE,y*TILE,size,dir,moving,t,this.sprinting||this.keys['shift']);
        else drawHero(ctx,id,x*TILE,y*TILE,size,{time:t,facing:dir.includes('left')?-1:1});
      };
      const follower=st.activeParty[1],fx=st.player.x-vec[0]*.67,fy=st.player.y-vec[1]*.67;
      if(follower&&vec[1]>=0)renderWalker(follower,fx,fy,26,this.time+.15);
      renderWalker(lead,st.player.x,st.player.y,32,this.time);
      if(follower&&vec[1]<0)renderWalker(follower,fx,fy,26,this.time+.15);
      // Interaction prompt
      if (this.isNearInteractable(mapDef)) {
        const px = st.player.x * TILE, py = st.player.y * TILE - 34;
        ctx.fillStyle = 'rgba(10,14,32,0.88)';
        ctx.fillRect(px - 22, py - 10, 44, 18);
        ctx.strokeStyle = '#ffd45c';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(px - 22, py - 10, 44, 18);
        ctx.fillStyle = '#ffd45c';
        ctx.font = 'bold 11px monospace';
        ctx.fillText('[E]', px, py + 3);
      }

      // Screen warp fade
      if (this.transitionAlpha > 0) {
        ctx.fillStyle = `rgba(6,8,18,${this.transitionAlpha})`;
        ctx.fillRect(0, 0, COLS * TILE, ROWS * TILE);
      }

      // Authentic FNaF World + Seasonal ambient atmosphere (Halloween embers & Xmas snow!)
      ctx.save();
      const ev = (this.state && this.state.eventTheme) || 'both';
      if (mapDef.biome === 'dusting' || mapDef.biome === 'christmas' || ev === 'christmas' || ev === 'both') {
        ctx.fillStyle = 'rgba(255,255,255,0.78)';
        const cnt = (mapDef.biome === 'christmas' || mapDef.biome === 'dusting') ? 22 : 10;
        for (let i = 0; i < cnt; i++) {
          const sx = (i * 61 + this.time * (18 + (i % 4) * 5)) % (COLS * TILE);
          const sy = (i * 39 + this.time * (32 + (i % 3) * 10)) % (ROWS * TILE);
          ctx.beginPath(); ctx.arc(sx, sy, 2 + (i % 2), 0, Math.PI * 2); ctx.fill();
        }
      }
      if (mapDef.biome === 'halloween' || ev === 'halloween' || ev === 'both') {
        ctx.fillStyle = 'rgba(255,148,42,0.58)';
        const cnt = mapDef.biome === 'halloween' ? 18 : 8;
        for (let i = 0; i < cnt; i++) {
          const ex = (i * 83 + Math.sin(this.time * 1.6 + i) * 22) % (COLS * TILE);
          const ey = (ROWS * TILE) - ((i * 57 + this.time * 22) % (ROWS * TILE));
          ctx.beginPath(); ctx.arc(ex, ey, 2.3, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (mapDef.biome === 'subtunnel') {
        ctx.fillStyle = 'rgba(51,255,136,0.06)';
        for (let y = 0; y < ROWS * TILE; y += 6) {
          ctx.fillRect(0, y, COLS * TILE, 2);
        }
      } else if (mapDef.biome === 'redlake') {
        ctx.fillStyle = 'rgba(255,70,95,0.45)';
        for (let i = 0; i < 14; i++) {
          const rx = (i * 77 + Math.sin(this.time + i) * 20) % (COLS * TILE);
          const ry = (ROWS * TILE) - ((i * 51 + this.time * 24) % (ROWS * TILE));
          ctx.beginPath(); ctx.arc(rx, ry, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      } else if (mapDef.biome === 'hills' || mapDef.biome === 'woods' || mapDef.biome === 'circus') {
        ctx.fillStyle = mapDef.biome === 'circus' ? 'rgba(255,212,92,0.55)' : 'rgba(255,250,170,0.42)';
        for (let i = 0; i < 12; i++) {
          const fx = (i * 89 + Math.sin(this.time * 1.4 + i) * 24) % (COLS * TILE);
          const fy = (i * 53 + Math.cos(this.time * 1.1 + i * 2) * 18) % (ROWS * TILE);
          ctx.beginPath(); ctx.arc(fx, fy, 2.1, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    },

    isNearInteractable(mapDef) {
      const px = this.state.player.x, py = this.state.player.y;
      const near = (x, y, r = 1.9) => Math.hypot(px - (x + 0.5), py - (y + 0.5)) < r;
      if(mapDef.id==='hills'&&near(11,3,1.6))return true;
      if ((mapDef.chests || []).some(c => !this.state.openedChests.includes(c.id) && near(c.x, c.y, 1.8))) return true;
      if (GLITCH_TREES[mapDef.id] && near(GLITCH_TREES[mapDef.id].x, GLITCH_TREES[mapDef.id].y, 1.9)) return true;
      if (ARCADE_SPOT[mapDef.id] && near(ARCADE_SPOT[mapDef.id].x, ARCADE_SPOT[mapDef.id].y, 1.9)) return true;
      if ((mapDef.logs || []).some(l => near(l.x, l.y, 1.8))) return true;
      if ((mapDef.beacons || []).some(b => near(b.x, b.y, 1.7))) return true;
      if ((mapDef.portals || []).some(p => near(p.x, p.y, 1.9))) return true;
      if ((mapDef.clocks || []).some(c=>!this.state.clocks.includes(c.id)&&near(c.x,c.y,1.8))) return true;
      if ((mapDef.bosses || []).some(b => near(b.x, b.y, 2.2))) return true;
      if ((mapDef.npcs || []).some(n => !(n.kind === 'recruit' && this.state.unlockedChars.includes(n.charId)) && near(n.x, n.y, 2.0))) return true;
      return false;
    },

    loop(now) {
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
      this.lastFrame = now;
      this.time += dt;

      if (this.mode === 'title') {
        this.renderOverworld(this.maps.hills, true);
      } else if (this.mode === 'overworld') {
        this.updateOverworld(dt);
        this.renderOverworld(this.maps[this.state.currentMap], false);
      } else if (this.mode === 'battle') {
        window.FW2.Battle.update(dt, this.state);
        window.FW2.Battle.render(this.ctx, this.canvas.width, this.canvas.height, this.maps[this.state.currentMap].biome);
      }

      requestAnimationFrame((t) => this.loop(t));
    }
  };

  window.FW2.Game = Game;
  window.addEventListener('DOMContentLoaded', () => Game.init());
})();



