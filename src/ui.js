/* UI Controller: HUD, Dialogue Box, Battle Panel, Native <dialog> Modals & Fishing Mini-Game */
(function () {
  window.FW2 = window.FW2 || {};

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  const UI = {
    dialogueQueue: [],
    dialogueIndex: 0,
    dialogueDone: null,
    dialogueLocked: false,
    typeTimer: null,
    fullLine: '',
    currentPartyTab: 'roster',
    currentShopTab: 'items',
    fishingRAF: null,
    fishingState: null,

    init() {
      // Reset returnValue on every native dialog close (modern-web-guidance)
      document.querySelectorAll('dialog.game-dialog').forEach(dlg => {
        dlg.addEventListener('close', () => {
          dlg.returnValue = '';
          if (dlg.id === 'fishing-dialog') this.stopFishingLoop();
        });
      });

      // Title buttons
      document.getElementById('btn-new-game').addEventListener('click', () => window.FW2.Game.startNewGame());
      document.getElementById('btn-continue').addEventListener('click', () => window.FW2.Game.continueLatest());
      document.getElementById('btn-load-slot').addEventListener('click', () => this.openSaveDialog('load'));
      const titleDiffSel = document.getElementById('title-diff-select');
      if (titleDiffSel) {
        titleDiffSel.value = window.FW2.Game.selectedDifficulty || 'normal';
        titleDiffSel.addEventListener('change', () => {
          window.FW2.Game.selectedDifficulty = titleDiffSel.value;
          const pSel = document.getElementById('pause-diff-select');
          if (pSel) pSel.value = titleDiffSel.value;
          window.FW2.Audio.sfx('select');
        });
      }
      const pauseDiffSel = document.getElementById('pause-diff-select');
      if (pauseDiffSel) {
        pauseDiffSel.addEventListener('change', () => {
          const s = window.FW2.Game.state;
          window.FW2.Game.selectedDifficulty = pauseDiffSel.value;
          if (titleDiffSel) titleDiffSel.value = pauseDiffSel.value;
          if (s) {
            s.difficulty = pauseDiffSel.value;
            this.updateHUD(s, window.FW2.Game.maps[s.currentMap]);
            window.FW2.Game.autoSave();
            this.toast(`Difficulty: ${pauseDiffSel.options[pauseDiffSel.selectedIndex].text.replace('Diff: ', '')}`, 'gold');
          }
          window.FW2.Audio.sfx('select');
        });
      }
      document.getElementById('btn-title-mute').addEventListener('click', () => this.toggleMuteUI());

      // HUD buttons
      document.getElementById('hud-party-btn').addEventListener('click', () => this.openPartyDialog('roster'));
      document.getElementById('hud-sprint-btn').addEventListener('click', () => {
        window.FW2.Game.sprinting = !window.FW2.Game.sprinting;
        const sb = document.getElementById('hud-sprint-btn');
        sb.textContent = window.FW2.Game.sprinting ? 'Sprint: ON' : 'Sprint';
        sb.setAttribute('aria-pressed', window.FW2.Game.sprinting ? 'true' : 'false');
        window.FW2.Audio.sfx('select');
      });
      document.getElementById('hud-store-btn').addEventListener('click', () => this.openStoreDialog());
      document.getElementById('hud-map-btn').addEventListener('click', () => this.openMapDialog());
      document.getElementById('hud-save-btn').addEventListener('click', () => this.openSaveDialog('both'));
      document.getElementById('hud-mute-btn').addEventListener('click', () => this.toggleMuteUI());
      document.getElementById('hud-full-btn').addEventListener('click', () => this.toggleFullscreen());
      document.getElementById('hud-menu-btn').addEventListener('click', () => this.openPauseDialog());

      // Dialogue next
      document.getElementById('dialogue-next-btn').addEventListener('click', () => this.advanceDialogue());

      // Battle actions
      document.getElementById('battle-item-btn').addEventListener('click', () => {
        const b = window.FW2.Battle;
        b.itemsOpen = !b.itemsOpen;
        this.refreshBattle(b, window.FW2.Game.state);
      });
      document.getElementById('battle-swap-btn').addEventListener('click', () => {
        window.FW2.Battle.swapTeam(window.FW2.Game.state);
      });
      document.getElementById('battle-guard-btn').addEventListener('click', () => {
        window.FW2.Battle.playerGuard(window.FW2.Game.state);
      });
      document.getElementById('battle-run-btn').addEventListener('click', () => {
        window.FW2.Battle.tryRun(window.FW2.Game.state);
      });

      // Party tabs
      document.querySelectorAll('[data-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.currentPartyTab = btn.dataset.tab;
          document.querySelectorAll('[data-tab]').forEach(b => {
            const act = b === btn;
            b.classList.toggle('is-active', act);
            b.setAttribute('aria-selected', act ? 'true' : 'false');
          });
          this.renderPartyTab();
        });
      });

      // Shop tabs
      document.querySelectorAll('[data-shop-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.currentShopTab = btn.dataset.shopTab;
          document.querySelectorAll('[data-shop-tab]').forEach(b => {
            const act = b === btn;
            b.classList.toggle('is-active', act);
            b.setAttribute('aria-selected', act ? 'true' : 'false');
          });
          this.renderShopTab();
        });
      });

      // Pause dialog buttons
      document.getElementById('pause-party-btn').addEventListener('click', () => {
        document.getElementById('pause-dialog').close();
        this.openPartyDialog('roster');
      });
      document.getElementById('pause-map-btn').addEventListener('click', () => {
        document.getElementById('pause-dialog').close();
        this.openMapDialog();
      });
      document.getElementById('pause-save-btn').addEventListener('click', () => {
        document.getElementById('pause-dialog').close();
        this.openSaveDialog('both');
      });
      document.getElementById('pause-heal-hint').addEventListener('click', () => {
        const box = document.getElementById('pause-tips');
        box.hidden = !box.hidden;
      });
      document.getElementById('pause-mute-btn').addEventListener('click', () => this.toggleMuteUI());
      document.getElementById('pause-atb-btn').addEventListener('click', () => {
        const s = window.FW2.Game.state;
        if (!s) return;
        s.battleMode = s.battleMode === 'wait' ? 'active' : 'wait';
        const btn = document.getElementById('pause-atb-btn');
        btn.textContent = s.battleMode === 'wait' ? 'ATB: Wait' : 'ATB: Active';
        window.FW2.Audio.sfx('select');
        this.toast(`Battle mode: ${s.battleMode === 'wait' ? 'Wait (pauses on turn)' : 'Active (real-time)'}`, 'green');
        window.FW2.Game.autoSave();
      });
      document.getElementById('pause-enc-btn').addEventListener('click', () => {
        const s = window.FW2.Game.state;
        if (!s) return;
        s.randomEncounters = s.randomEncounters === false ? true : false;
        const btn = document.getElementById('pause-enc-btn');
        btn.textContent = s.randomEncounters === false ? 'Encounters: Off' : 'Encounters: On';
        window.FW2.Audio.sfx('select');
        this.toast(`Random Encounters: ${s.randomEncounters === false ? 'Off' : 'On'}`, 'green');
        window.FW2.Game.autoSave();
      });
      document.getElementById('pause-ads-btn').addEventListener('click', () => {
        const s = window.FW2.Game.state;
        if (!s) return;
        s.noAds = !s.noAds;
        const btn = document.getElementById('pause-ads-btn');
        btn.textContent = s.noAds ? 'Ads: Off' : 'Ads: On (5s)';
        window.FW2.Audio.sfx('select');
        this.toast(`Button-Press Ads: ${s.noAds ? 'OFF' : 'ON (Every Click!)'}`, 'gold');
        window.FW2.Game.autoSave();
      });
      // Every button press triggers the 5s ad while ads are enabled (exempting ad controls & Settings/Cheat toggles!)
      const adExemptIds = new Set([
        'ad-skip-btn', 'ad-remove-link', 'ad-mute-btn', 'pause-ads-btn', 'hud-menu-btn', 'hud-sprint-btn', 'hud-full-btn',
        'pause-cheat-btn', 'cheat-unlock-btn', 'btn-title-mute', 'btn-title-mode',
        'btn-new-game', 'btn-continue', 'btn-load-slot', 'ending-continue-btn', 'ending-title-btn'
      ]);
      document.addEventListener('click', (e) => {
        const btn = e.target && e.target.closest ? e.target.closest('button') : null;
        if (!btn || btn.disabled) return;
        if (adExemptIds.has(btn.id)) return;
        if (btn.closest('#ad-dialog') || btn.closest('#cheat-dialog') || btn.closest('#store-dialog') || btn.closest('#pause-dialog')) return;
        const s = window.FW2.Game.state;
        if (!s || s.noAds || this.dialogueLocked || document.getElementById('ad-dialog').open) return;
        if (!document.getElementById('challenger-flash').hidden || !document.getElementById('wasted-overlay').hidden) return;
        // Call synchronously inside user click gesture so browsers allow real video AUDIO unmuted!
        this.showParodyAd();
      });
      document.getElementById('pause-event-btn').addEventListener('click', () => {
        const s = window.FW2.Game.state;
        if (!s) return;
        const order = ['both', 'halloween', 'christmas', 'off'];
        const next = order[(order.indexOf(s.eventTheme || 'both') + 1) % order.length];
        s.eventTheme = next;
        const labels = { both: 'Event: Both', halloween: 'Event: Halloween', christmas: 'Event: Xmas', off: 'Event: Off' };
        document.getElementById('pause-event-btn').textContent = labels[next];
        window.FW2.Audio.sfx('select');
        this.toast(`Seasonal Theme: ${next.toUpperCase()}`, 'gold');
        window.FW2.Game.autoSave();
      });
      document.getElementById('pause-arcade-btn').addEventListener('click', () => {
        document.getElementById('pause-dialog').close();
        this.openArcadeDialog();
      });
      document.getElementById('pause-full-btn').addEventListener('click', () => {
        this.toggleFullscreen();
      });
      document.getElementById('pause-store-btn').addEventListener('click', () => {
        document.getElementById('pause-dialog').close();
        this.openStoreDialog();
      });
      document.getElementById('pause-cheat-btn').addEventListener('click', () => {
        document.getElementById('pause-dialog').close();
        this.openCheatDialog();
      });
      document.getElementById('cheat-unlock-btn').addEventListener('click', () => this.tryUnlockCheat());
      document.getElementById('cheat-password-input').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') this.tryUnlockCheat();
      });
      document.getElementById('ad-dialog').addEventListener('cancel', (e) => {
        if (this._adRemaining > 0) e.preventDefault();
      });
      document.getElementById('ad-skip-btn').addEventListener('click', () => {
        if (this._adRemaining <= 0) {
          const vid = document.getElementById('ad-video-el');
          if (vid) { try { vid.pause(); } catch (_) {} }
          document.getElementById('ad-dialog').close();
          if (this._savedMusicTrack) {
            window.FW2.Audio.playMusic(this._savedMusicTrack);
            this._savedMusicTrack = null;
          }
        }
      });
      document.getElementById('ad-mute-btn').addEventListener('click', () => {
        const vid = document.getElementById('ad-video-el');
        const mb = document.getElementById('ad-mute-btn');
        if (!vid) return;
        vid.muted = !vid.muted;
        vid.volume = 1.0;
        if (!vid.muted) vid.play().catch(() => {});
        mb.textContent = vid.muted ? '🔇 Unmute Ad' : '🔊 Audio On';
      });
      document.getElementById('ad-remove-link').addEventListener('click', () => {
        if (this._adRemaining <= 0) {
          document.getElementById('ad-dialog').close();
          this.openStoreDialog();
        } else {
          this.toast('Wait for the 5s ad to finish first! 😂', 'gold');
        }
      });
      document.getElementById('arcade-start-btn').addEventListener('click', () => this.startArcadeRun());
      document.getElementById('arcade-dialog').addEventListener('close', () => this.stopArcadeLoop());
      document.getElementById('pause-title-btn').addEventListener('click', () => {
        document.getElementById('pause-dialog').close();
        window.FW2.Game.returnToTitle();
      });

      // Ending dialog buttons
      document.getElementById('ending-continue-btn').addEventListener('click', () => {
        document.getElementById('ending-dialog').close();
        window.FW2.Game.afterEndingContinue();
      });
      document.getElementById('ending-title-btn').addEventListener('click', () => {
        document.getElementById('ending-dialog').close();
        window.FW2.Game.returnToTitle();
      });

      // Fishing button
      document.getElementById('fishing-action-btn').addEventListener('click', () => this.fishingAction());

      // Touch controls visibility on coarse pointer devices
      if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
        document.getElementById('touch-controls').hidden = false;
      }

      this.syncMuteButtons();
    },

    toggleMuteUI() {
      window.FW2.Audio.init();
      window.FW2.Audio.toggleMute();
      this.syncMuteButtons();
    },

    syncMuteButtons() {
      const m = window.FW2.Audio.muted;
      const b1 = document.getElementById('btn-title-mute');
      const b2 = document.getElementById('hud-mute-btn');
      if (b1) { b1.textContent = m ? 'Sound: Off' : 'Sound: On'; b1.setAttribute('aria-pressed', m ? 'true' : 'false'); }
      if (b2) { b2.textContent = m ? 'Mute' : 'SFX'; b2.setAttribute('aria-pressed', m ? 'true' : 'false'); }
    },

    toast(text, tone = '') {
      const wrap = document.getElementById('toast-container');
      const t = el('div', 'toast' + (tone ? ' ' + tone : ''), text);
      wrap.appendChild(t);
      setTimeout(() => {
        t.style.opacity = '0';
        t.style.transition = 'opacity 0.3s ease';
        setTimeout(() => t.remove(), 320);
      }, 2800);
    },

    isAnyModalOpen() {
      return !!document.querySelector('dialog[open]');
    },

    updateHUD(state, mapDef) {
      if (!state || !mapDef) return;
      const totalClocks = Object.keys(window.FW2.Data.CLOCK_INFO).length;
      const modeBadges = { normal: '', hard: ' ★', hardcore: ' 💀', nuzlocke: ' ☠', hc_nuz: ' 💀☠' };
      document.getElementById('hud-zone').textContent = mapDef.name + (modeBadges[state.difficulty] || '');
      document.getElementById('hud-clocks').textContent = `Clocks ${state.clocks.length}/${totalClocks}`;
      document.getElementById('hud-logs').textContent = `Logs ${state.logs.length}/${Object.keys(window.FW2.Data.MEMORY_LOGS).length}`;
      document.getElementById('hud-tokens').textContent = `${state.tokens} T`;
      document.getElementById('hud-objective').textContent = window.FW2.Game.getObjectiveText();

      const strip = document.getElementById('overworld-party-strip');
      strip.innerHTML = '';
      for (const id of state.activeParty) {
        const ch = window.FW2.Data.CHARACTERS[id];
        const stats = window.FW2.getCharStats(id, state);
        const hp = state.roster[id].hp;
        const pct = Math.max(0, Math.min(100, (hp / stats.maxHp) * 100));
        const card = el('div', 'mini-card');
        const head = el('div', 'mini-card-head');
        head.append(el('span', '', ch.name), el('span', '', `Lv${state.roster[id].level}`));
        const bar = el('div', 'mini-hp-bar');
        const fill = el('div', 'mini-hp-fill' + (pct < 32 ? ' low' : ''));
        fill.style.width = `${pct}%`;
        bar.appendChild(fill);
        card.append(head, bar);
        strip.appendChild(card);
      }
    },

    setScreen(mode) {
      const title = document.getElementById('title-overlay');
      const hud = document.getElementById('overworld-hud');
      const strip = document.getElementById('overworld-party-strip');
      const battle = document.getElementById('battle-ui');

      title.hidden = mode !== 'title';
      hud.hidden = mode !== 'overworld';
      strip.hidden = mode !== 'overworld';
      battle.hidden = mode !== 'battle';

      if (mode === 'title') {
        document.getElementById('btn-continue').hidden = !window.FW2.Game.hasAnySave();
      }
    },

    // --- DIALOGUE ---
    startDialogue(lines, onDone = null, opts = null) {
      if (!lines || !lines.length) { if (onDone) onDone(); return; }
      this.dialogueQueue = lines;
      this.dialogueIndex = 0;
      this.dialogueDone = onDone;
      this.dialogueLocked = !!(opts && opts.locked);
      const box = document.getElementById('dialogue-box');
      box.hidden = false;
      box.classList.toggle('dialogue-locked', this.dialogueLocked);
      document.body.classList.toggle('dialogue-lock-active', this.dialogueLocked);
      document.getElementById('overworld-party-strip').hidden = true;
      this.showDialogueLine();
    },

    showDialogueLine() {
      const line = this.dialogueQueue[this.dialogueIndex];
      if (!line) return this.closeDialogue();
      document.getElementById('dialogue-speaker').textContent = line.speaker || '';
      document.getElementById('dialogue-tag').textContent = line.tag || '';
      window.FW2.Sprites.drawPortrait(document.getElementById('dialogue-portrait'), line.sprite);
      const choicesWrap = document.getElementById('dialogue-choices');
      choicesWrap.innerHTML = '';
      const nextBtn = document.getElementById('dialogue-next-btn');

      if (line.choices && line.choices.length) {
        nextBtn.hidden = true;
        line.choices.forEach(c => {
          const b = el('button', 'btn btn-small btn-secondary', c.label);
          b.type = 'button';
          b.addEventListener('click', () => {
            window.FW2.Audio.sfx('confirm');
            this.closeDialogue(false);
            if (c.onChoose) c.onChoose();
          });
          choicesWrap.appendChild(b);
        });
      } else {
        nextBtn.hidden = false;
        nextBtn.textContent = this.dialogueIndex === this.dialogueQueue.length - 1 ? 'Done ▸' : 'Next ▸';
      }

      if (this.typeTimer) clearInterval(this.typeTimer);
      this.fullLine = line.text || '';
      const txtEl = document.getElementById('dialogue-text');
      txtEl.textContent = '';
      let i = 0;
      this.typeTimer = setInterval(() => {
        i += 2;
        txtEl.textContent = this.fullLine.slice(0, i);
        if (i >= this.fullLine.length) {
          clearInterval(this.typeTimer);
          this.typeTimer = null;
        }
      }, 16);
      window.FW2.Audio.sfx('select');
    },

    advanceDialogue() {
      const box = document.getElementById('dialogue-box');
      if (box.hidden) return;
      const line = this.dialogueQueue[this.dialogueIndex];
      if (this.typeTimer) {
        clearInterval(this.typeTimer);
        this.typeTimer = null;
        document.getElementById('dialogue-text').textContent = this.fullLine;
        return;
      }
      if (line && line.choices && line.choices.length) return;
      this.dialogueIndex++;
      if (this.dialogueIndex >= this.dialogueQueue.length) {
        this.closeDialogue(true, true);
      } else {
        this.showDialogueLine();
      }
    },

    closeDialogue(runCallback = true, force = false) {
      if (this.dialogueLocked && !force) {
        this.toast('🔒 Locked! Finish all remaining lines!', 'red');
        window.FW2.Audio.sfx('cancel');
        return;
      }
      if (this.typeTimer) { clearInterval(this.typeTimer); this.typeTimer = null; }
      this.dialogueLocked = false;
      const box = document.getElementById('dialogue-box');
      box.hidden = true;
      box.classList.remove('dialogue-locked');
      document.body.classList.remove('dialogue-lock-active');
      if (window.FW2.Game.mode === 'overworld') {
        document.getElementById('overworld-party-strip').hidden = false;
      }
      const cb = this.dialogueDone;
      this.dialogueDone = null;
      if (runCallback && cb) cb();
    },

    isDialogueOpen() {
      return !document.getElementById('dialogue-box').hidden;
    },

    // --- BATTLE UI ---
    battleCardsKey: '',
    battleMovesKey: '',
    battleDrawerKey: '',

    showBattle(battle, state) {
      this.battleCardsKey = '';
      this.battleMovesKey = '';
      this.battleDrawerKey = '';
      this.setScreen('battle');
      this.refreshBattle(battle, state);
    },

    hideBattle() {
      document.getElementById('battle-ui').hidden = true;
      document.getElementById('battle-items-drawer').hidden = true;
      this.battleCardsKey = '';
      this.battleMovesKey = '';
      this.battleDrawerKey = '';
    },

    refreshBattle(battle, state) {
      const cards = document.getElementById('battle-party-cards');
      const active = battle.allies[battle.selectedAlly];
      const canAct = !!(active && active.hp > 0 && active.atb >= 100 && !battle.endingPhase);

      // Update party cards smoothly without destroying DOM unnecessarily
      const cardsLayoutKey = battle.allies.map((a, i) => `${a.id}:${i}`).join('|');
      if (cardsLayoutKey !== this.battleCardsKey) {
        this.battleCardsKey = cardsLayoutKey;
        cards.innerHTML = '';
        battle.allies.forEach((a, idx) => {
          const c = el('div', 'b-card');
          c.dataset.slot = String(idx);
          const nameRow = el('div', 'b-card-name');
          nameRow.append(el('span', 'b-nm', a.name), el('span', 'b-gd', ''));
          const hpTxt = el('div', 'b-hp-text');
          const hpBar = el('div', 'b-bar');
          hpBar.appendChild(el('div', 'b-bar-hp'));
          const atbBar = el('div', 'b-bar');
          atbBar.appendChild(el('div', 'b-bar-atb'));
          const statuses = el('div', 'b-statuses');
          c.append(nameRow, hpTxt, hpBar, atbBar, statuses);
          cards.appendChild(c);
        });
      }

      battle.allies.forEach((a, idx) => {
        const c = cards.children[idx];
        if (!c) return;
        c.classList.toggle('is-dead', a.hp <= 0);
        c.classList.toggle('is-selected', a.hp > 0 && idx === battle.selectedAlly);
        c.classList.toggle('is-ready', a.hp > 0 && idx !== battle.selectedAlly && a.atb >= 100);
        c.querySelector('.b-gd').textContent = a.guarding ? '🛡' : '';
        c.querySelector('.b-hp-text').textContent = `${a.hp}/${a.maxHp} HP`;
        const hpFill = c.querySelector('.b-bar-hp');
        const hpPct = Math.max(0, (a.hp / a.maxHp) * 100);
        hpFill.style.width = `${hpPct}%`;
        hpFill.classList.toggle('low', a.hp / a.maxHp < 0.32);
        const atbFill = c.querySelector('.b-bar-atb');
        atbFill.style.width = `${Math.max(0, Math.min(100, a.atb))}%`;
        atbFill.classList.toggle('full', a.atb >= 100);
        const statusWrap = c.querySelector('.b-statuses');
        const skey = Object.keys(a.statuses).join(',');
        if (statusWrap.dataset.key !== skey) {
          statusWrap.dataset.key = skey;
          statusWrap.innerHTML = '';
          Object.keys(a.statuses).forEach(sk => {
            statusWrap.appendChild(el('span', 'status-chip', sk.replace('Up', '↑').replace('Down', '↓')));
          });
        }
      });

      // Only rebuild move buttons when active fighter or battle phase actually changes (prevents click drops!)
      const movesKey = `${canAct ? battle.selectedAlly : -1}|${battle.endingPhase || ''}`;
      if (movesKey !== this.battleMovesKey) {
        this.battleMovesKey = movesKey;
        const movesWrap = document.getElementById('battle-moves');
        movesWrap.innerHTML = '';
        if (canAct && active) {
          document.getElementById('battle-active-name').textContent = `${active.name}'s Turn`;
          document.getElementById('battle-turn-hint').textContent = 'Keys 1 / 2 / 3';
          active.moves.forEach((m, mi) => {
            const b = el('button', `move-btn move-${m.color}`);
            b.type = 'button';
            b.title = m.desc;
            const tag = m.target === 'allEnemies' ? 'ALL FOES' : m.target === 'allAllies' ? 'PARTY' : m.kind === 'heal' ? 'HEAL' : '1 FOE';
            b.append(el('span', '', `${mi + 1}. ${m.name}`), el('span', 'move-tag', tag));
            b.addEventListener('click', () => battle.playerMove(mi, state));
            movesWrap.appendChild(b);
          });
        } else {
          document.getElementById('battle-active-name').textContent = battle.endingPhase ? 'Battle Ending...' : 'Charging ATB...';
          document.getElementById('battle-turn-hint').textContent = '';
          for (let i = 0; i < 3; i++) {
            const placeholder = el('button', 'move-btn move-purple', '—');
            placeholder.disabled = true;
            movesWrap.appendChild(placeholder);
          }
        }
      }

      const itemBtn = document.getElementById('battle-item-btn');
      const swapBtn = document.getElementById('battle-swap-btn');
      const guardBtn = document.getElementById('battle-guard-btn');
      const runBtn = document.getElementById('battle-run-btn');
      itemBtn.disabled = !canAct;
      if (swapBtn) swapBtn.disabled = !!battle.endingPhase || battle.getBackupTeam(state).length === 0;
      guardBtn.disabled = !canAct;
      runBtn.disabled = !canAct || !battle.canRun;

      const drawer = document.getElementById('battle-items-drawer');
      const invKey = Object.entries(state.inventory).map(([k, v]) => `${k}:${v}`).join('|');
      const drawerKey = `${battle.itemsOpen && canAct ? 1 : 0}|${invKey}`;
      if (drawerKey !== this.battleDrawerKey) {
        this.battleDrawerKey = drawerKey;
        if (battle.itemsOpen && canAct) {
          drawer.hidden = false;
          drawer.innerHTML = '';
          let any = false;
          for (const [id, qty] of Object.entries(state.inventory)) {
            const item = window.FW2.Data.ITEMS[id];
            if (!item || item.key || qty <= 0) continue;
            any = true;
            const b = el('button', 'btn btn-small btn-secondary', `${item.name} ×${qty}`);
            b.type = 'button';
            b.addEventListener('click', () => battle.useItem(id, state));
            drawer.appendChild(b);
          }
          if (!any) drawer.appendChild(el('span', 'dialog-subtitle', 'No recovery items left!'));
        } else {
          drawer.hidden = true;
        }
      }
    },

    // --- PARTY / CHIPS / BYTES / ITEMS / LOGS ---
    openPartyDialog(tab = 'roster') {
      this.currentPartyTab = tab;
      document.querySelectorAll('[data-tab]').forEach(b => {
        const act = b.dataset.tab === tab;
        b.classList.toggle('is-active', act);
        b.setAttribute('aria-selected', act ? 'true' : 'false');
      });
      this.renderPartyTab();
      const dlg = document.getElementById('party-dialog');
      if (!dlg.open) dlg.showModal();
    },

    renderPartyTab() {
      const state = window.FW2.Game.state;
      const { CHARACTERS, CHIPS, BYTES, ITEMS, MEMORY_LOGS, CLOCK_INFO } = window.FW2.Data;
      const wrap = document.getElementById('party-dialog-content');
      wrap.innerHTML = '';

      if (this.currentPartyTab === 'roster') {
        wrap.appendChild(el('p', 'dialog-subtitle', `Active Party (${state.activeParty.length}/4) · Unlocked ${state.unlockedChars.length}/${Object.keys(CHARACTERS).length} animatronics. Reserve heroes earn 75% XP!`));
        const grid = el('div', 'card-grid');
        Object.values(CHARACTERS).forEach(ch => {
          const unlocked = state.unlockedChars.includes(ch.id);
          const active = state.activeParty.includes(ch.id);
          const isPermDead = (state.difficulty === 'nuzlocke' || state.difficulty === 'hc_nuz') && (state.deadChars || []).includes(ch.id);
          const card = el('div', 'info-card' + (active ? ' active-slot' : '') + ((!unlocked || isPermDead) ? ' locked' : ''));
          const row = el('div', 'roster-row');
          const url = window.FW2.Sprites.getSpriteUrl(ch.id);
          if (url) {
            const img = document.createElement('img');
            img.src = url;
            img.alt = ch.name;
            img.className = 'roster-thumb';
            if (!unlocked || isPermDead) {
              img.style.filter = 'brightness(0.25) contrast(1.4)';
            } else {
              const skFilter = window.FW2.Sprites.getSkinCssFilter(ch.id, 0, state);
              if (skFilter) img.style.filter = skFilter;
            }
            row.appendChild(img);
          }
          const headCol = el('div', '');
          headCol.style.flex = '1';
          headCol.style.minWidth = '0';
          const head = el('div', 'info-card-head');
          head.append(el('span', '', ch.name), el('span', 'badge' + (isPermDead ? ' pink' : active ? ' gold' : ''), isPermDead ? '☠ DEAD' : active ? 'ACTIVE' : unlocked ? ch.role : 'LOCKED'));
          headCol.append(head, el('div', 'info-meta', ch.group || 'Hero'));
          row.appendChild(headCol);
          card.appendChild(row);
          if (unlocked && !isPermDead) {
            const st = state.roster[ch.id] || { level: 1, hp: ch.hp };
            const stats = window.FW2.getCharStats(ch.id, state);
            card.appendChild(el('div', 'stat-row', `Lv${st.level} · HP ${st.hp}/${stats.maxHp} · ATK ${stats.atk} · SPD ${stats.spd}`));
            card.appendChild(el('div', 'info-meta', ch.moves.map(m => m.name).join(' / ')));
            const btn = el('button', 'btn btn-small ' + (active ? 'btn-ghost' : 'btn-primary'), active ? 'Move to Reserve' : 'Add to Party');
            btn.type = 'button';
            btn.addEventListener('click', () => {
              if (active) {
                if (state.activeParty.length <= 1) { this.toast('Keep at least 1 hero active!', 'red'); return; }
                state.activeParty = state.activeParty.filter(i => i !== ch.id);
              } else {
                if (state.activeParty.length >= 4) { this.toast('Party is full (4/4). Bench someone first!', 'red'); return; }
                state.activeParty.push(ch.id);
              }
              window.FW2.Audio.sfx('select');
              this.renderPartyTab();
              this.updateHUD(state, window.FW2.Game.maps[state.currentMap]);
            });
            card.appendChild(btn);
          } else if (unlocked && isPermDead) {
            card.appendChild(el('div', 'info-meta', '☠ Fallen in Nuzlocke — cannot battle or be revived.'));
            if (active) {
              const remBtn = el('button', 'btn btn-small btn-danger', 'Remove from Party');
              remBtn.type = 'button';
              remBtn.addEventListener('click', () => {
                state.activeParty = state.activeParty.filter(i => i !== ch.id);
                if (state.activeParty.length === 0) {
                  const dead = state.deadChars || [];
                  const living = state.unlockedChars.find(id => !dead.includes(id));
                  if (living) state.activeParty.push(living);
                }
                window.FW2.Audio.sfx('select');
                this.toast(`Removed fallen ${ch.name} from party.`, 'pink');
                this.renderPartyTab();
                this.updateHUD(state, window.FW2.Game.maps[state.currentMap]);
                window.FW2.Game.autoSave();
              });
              card.appendChild(remBtn);
            }
          } else {
            card.appendChild(el('div', 'info-meta', 'Explore Animatronica to recruit this animatronic.'));
          }
          grid.appendChild(card);
        });
        wrap.appendChild(grid);
      } else if (this.currentPartyTab === 'skills') {
        const tree = window.FW2.Data.SKILL_TREE || [];
        state.skills = state.skills || [];
        state.skillPoints = state.skillPoints || 0;
        if (!this._selectedSkillId) this._selectedSkillId = 'atk1';
        wrap.appendChild(el('p', 'dialog-subtitle', `Skill Points: ${state.skillPoints} SP · Unlocked: ${state.skills.length}/${tree.length} · Click any node on the tree to inspect & unlock!`));

        const stage = el('div', 'skill-tree-stage');
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'skill-tree-svg');
        svg.setAttribute('viewBox', '0 0 100 100');
        svg.setAttribute('preserveAspectRatio', 'none');

        const coords = { root: [50, 11] };
        const branchX = { Striker: 18, Guardian: 50, Flipside: 82 };
        tree.forEach(n => {
          coords[n.id] = [branchX[n.branch], 28 + (n.tier - 1) * 19.5];
        });

        // Draw SVG connector lines (lit when unlocked!)
        tree.forEach(n => {
          const from = n.req ? coords[n.req] : coords.root;
          const to = coords[n.id];
          const lit = state.skills.includes(n.id);
          const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          line.setAttribute('x1', String(from[0]));
          line.setAttribute('y1', String(from[1]));
          line.setAttribute('x2', String(to[0]));
          line.setAttribute('y2', String(to[1]));
          line.setAttribute('stroke', lit ? n.color : 'rgba(255,255,255,0.25)');
          line.setAttribute('stroke-width', lit ? '1.3' : '0.8');
          if (!lit) line.setAttribute('stroke-dasharray', '2 1.5');
          svg.appendChild(line);
        });
        stage.appendChild(svg);

        // Root node
        const rootBtn = el('div', 'skill-node is-root', '★ CORE');
        rootBtn.style.left = `${coords.root[0]}%`;
        rootBtn.style.top = `${coords.root[1]}%`;
        stage.appendChild(rootBtn);

        // Branch nodes
        tree.forEach(n => {
          const owned = state.skills.includes(n.id);
          const reqOk = !n.req || state.skills.includes(n.req);
          const canBuy = !owned && reqOk && state.skillPoints >= n.cost;
          const cls = ['skill-node'];
          if (owned) cls.push('is-unlocked');
          else if (canBuy) cls.push('is-available');
          else if (!reqOk) cls.push('is-locked');
          if (this._selectedSkillId === n.id) cls.push('is-selected');
          const btn = el('button', cls.join(' '), `${owned ? '✓ ' : ''}${n.name}`);
          btn.type = 'button';
          btn.style.left = `${coords[n.id][0]}%`;
          btn.style.top = `${coords[n.id][1]}%`;
          btn.style.borderColor = owned ? n.color : canBuy ? '#ffd45c' : 'rgba(255,255,255,0.24)';
          btn.addEventListener('click', () => {
            this._selectedSkillId = n.id;
            window.FW2.Audio.sfx('select');
            this.renderPartyTab();
          });
          stage.appendChild(btn);
        });
        wrap.appendChild(stage);

        // Selected node inspector bar
        const sel = tree.find(n => n.id === this._selectedSkillId) || tree[0];
        if (sel) {
          const owned = state.skills.includes(sel.id);
          const reqOk = !sel.req || state.skills.includes(sel.req);
          const canBuy = !owned && reqOk && state.skillPoints >= sel.cost;
          const bar = el('div', 'skill-inspector');
          const info = el('div', '');
          info.append(
            el('div', 'info-card-head', `${sel.branch} Tier ${sel.tier} · ${sel.name}`),
            el('div', 'info-meta', sel.desc)
          );
          const actionBtn = el('button', 'btn btn-small ' + (owned ? 'btn-ghost' : canBuy ? 'btn-primary' : 'btn-ghost'),
            owned ? 'Unlocked ✓' : !reqOk ? 'Locked (Prev)' : `Unlock (${sel.cost} SP)`);
          actionBtn.type = 'button';
          actionBtn.disabled = owned || !canBuy;
          actionBtn.addEventListener('click', () => {
            if (!canBuy) return;
            state.skillPoints -= sel.cost;
            state.skills.push(sel.id);
            window.FW2.Game.unlockAchievement('skill_first');
            if (state.skills.length >= 8) window.FW2.Game.unlockAchievement('skill_max');
            for (const id of state.unlockedChars) {
              state.roster[id].hp = Math.min(window.FW2.getCharStats(id, state).maxHp, state.roster[id].hp + 20);
            }
            window.FW2.Audio.sfx('levelup');
            this.toast(`Unlocked Skill: ${sel.name}!`, 'gold');
            this.renderPartyTab();
            this.updateHUD(state, window.FW2.Game.maps[state.currentMap]);
            window.FW2.Game.autoSave();
          });
          bar.append(info, actionBtn);
          wrap.appendChild(bar);
        }
      } else if (this.currentPartyTab === 'gacha') {
        const SKINS = window.FW2.Data.SKINS || {};
        const GC = window.FW2.Data.GACHA_CONFIG || { singleCost: 50, tenCost: 450, pityMax: 10, rarities: {} };
        state.ownedSkins = state.ownedSkins || [];
        state.equippedSkins = state.equippedSkins || {};
        state.gachaPulls = state.gachaPulls || 0;
        state.gachaPity = state.gachaPity || 0;

        const banner = el('div', 'gacha-banner');
        const info = el('div', '');
        const totalPossible = Object.keys(CHARACTERS).length * Object.keys(SKINS).length;
        info.append(
          el('div', 'info-card-head', `🎰 Animatronic Skin Gacha`),
          el('div', 'info-meta', `Tokens: ${state.tokens} T · Skins Owned: ${state.ownedSkins.length}/${totalPossible} · Total Pulls: ${state.gachaPulls}`),
          el('div', 'info-meta', `Pity: ${state.gachaPity}/${GC.pityMax} until guaranteed Epic+ · Rates: C 55% · R 28% · E 13% · L 4%`)
        );
        const actions = el('div', 'gacha-actions');
        const btn1 = el('button', 'btn btn-small btn-secondary', `Roll 1× (${GC.singleCost} T)`);
        const btn10 = el('button', 'btn btn-small btn-primary', `Roll 10× (${GC.tenCost} T)`);
        btn1.type = 'button';
        btn10.type = 'button';
        btn1.disabled = state.tokens < GC.singleCost;
        btn10.disabled = state.tokens < GC.tenCost;
        btn1.addEventListener('click', () => this.rollGacha(1, state));
        btn10.addEventListener('click', () => this.rollGacha(10, state));
        actions.append(btn1, btn10);
        banner.append(info, actions);
        wrap.appendChild(banner);

        if (this._lastGachaResults && this._lastGachaResults.length) {
          wrap.appendChild(el('div', 'info-card-head', 'Latest Pull Results'));
          const rGrid = el('div', 'gacha-results');
          this._lastGachaResults.forEach(res => {
            const ch = CHARACTERS[res.charId];
            const sk = SKINS[res.skinId];
            const rarMeta = GC.rarities[sk.rarity] || { label: sk.rarity, color: '#fff' };
            const card = el('div', `gacha-pull-card rarity-${sk.rarity}`);
            const url = window.FW2.Sprites.getSpriteUrl(res.charId);
            if (url) {
              const img = document.createElement('img');
              img.src = url;
              img.alt = `${sk.name} ${ch.name}`;
              img.style.filter = sk.filter || '';
              card.appendChild(img);
            }
            const rBadge = el('span', 'badge', rarMeta.label.toUpperCase());
            rBadge.style.color = rarMeta.color;
            card.append(
              rBadge,
              el('div', 'info-card-head', sk.name),
              el('div', 'info-meta', ch.name),
              el('span', 'badge ' + (res.isNew ? 'green' : 'gold'), res.isNew ? 'NEW!' : `DUPE +${res.refund}T`)
            );
            const eqBtn = el('button', 'btn btn-small btn-ghost', state.equippedSkins[res.charId] === res.skinId ? 'Equipped' : 'Equip');
            eqBtn.type = 'button';
            eqBtn.disabled = state.equippedSkins[res.charId] === res.skinId;
            eqBtn.addEventListener('click', () => {
              state.equippedSkins[res.charId] = res.skinId;
              window.FW2.Audio.sfx('confirm');
              this.toast(`Equipped ${sk.name} on ${ch.name}!`, 'gold');
              this.renderPartyTab();
              window.FW2.Game.autoSave();
            });
            card.appendChild(eqBtn);
            rGrid.appendChild(card);
          });
          wrap.appendChild(rGrid);
        }

        // Wardrobe / Equip Skin selector
        wrap.appendChild(el('div', 'info-card-head', 'Wardrobe — Equip Unlocked Skins'));
        const charIds = Object.keys(CHARACTERS);
        if (!this._wardrobeCharId || !CHARACTERS[this._wardrobeCharId]) this._wardrobeCharId = state.activeParty[0] || charIds[0];
        const eqRow = el('div', 'gacha-equip-row');
        eqRow.appendChild(el('label', 'info-meta', 'Hero:'));
        const sel = document.createElement('select');
        sel.className = 'gacha-select';
        charIds.forEach(cid => {
          const cnt = state.ownedSkins.filter(k => k.startsWith(cid + '__')).length;
          const opt = document.createElement('option');
          opt.value = cid;
          opt.textContent = `${CHARACTERS[cid].name} (${cnt}/${Object.keys(SKINS).length} skins)`;
          if (cid === this._wardrobeCharId) opt.selected = true;
          sel.appendChild(opt);
        });
        sel.addEventListener('change', () => {
          this._wardrobeCharId = sel.value;
          this.renderPartyTab();
        });
        eqRow.appendChild(sel);
        const curEquipped = state.equippedSkins[this._wardrobeCharId];
        const unequipBtn = el('button', 'btn btn-small btn-ghost', 'Use Default Skin');
        unequipBtn.type = 'button';
        unequipBtn.disabled = !curEquipped;
        unequipBtn.addEventListener('click', () => {
          delete state.equippedSkins[this._wardrobeCharId];
          window.FW2.Audio.sfx('select');
          this.renderPartyTab();
          window.FW2.Game.autoSave();
        });
        eqRow.appendChild(unequipBtn);
        wrap.appendChild(eqRow);

        const sGrid = el('div', 'card-grid');
        Object.values(SKINS).forEach(sk => {
          const key = `${this._wardrobeCharId}__${sk.id}`;
          const owned = state.ownedSkins.includes(key);
          const equipped = curEquipped === sk.id;
          const card = el('div', 'info-card' + (equipped ? ' equipped' : '') + (!owned ? ' locked' : ''));
          const head = el('div', 'info-card-head');
          const swatch = el('span', 'skin-swatch');
          swatch.style.background = sk.color;
          const nameWrap = el('span', '');
          nameWrap.append(swatch, document.createTextNode(sk.name));
          const rarBadge = el('span', 'badge', equipped ? 'ON' : owned ? sk.rarity.toUpperCase() : 'LOCKED');
          rarBadge.style.color = equipped ? '#5cf29b' : (GC.rarities[sk.rarity]?.color || '#ccc');
          head.append(nameWrap, rarBadge);
          card.append(head, el('div', 'info-meta', sk.desc));
          if (owned) {
            const url = window.FW2.Sprites.getSpriteUrl(this._wardrobeCharId);
            if (url) {
              const prev = document.createElement('img');
              prev.src = url;
              prev.alt = sk.name;
              prev.className = 'roster-thumb';
              prev.style.filter = sk.filter || '';
              card.appendChild(prev);
            }
            const b = el('button', 'btn btn-small ' + (equipped ? 'btn-ghost' : 'btn-primary'), equipped ? 'Equipped' : 'Equip');
            b.type = 'button';
            b.disabled = equipped;
            b.addEventListener('click', () => {
              state.equippedSkins[this._wardrobeCharId] = sk.id;
              window.FW2.Audio.sfx('confirm');
              this.renderPartyTab();
              window.FW2.Game.autoSave();
            });
            card.appendChild(b);
          }
          sGrid.appendChild(card);
        });
        wrap.appendChild(sGrid);
      } else if (this.currentPartyTab === 'chips') {
        wrap.appendChild(el('p', 'dialog-subtitle', `Equipped Chips (${state.equippedChips.length}/4). Passive combat upgrades for the whole squad.`));
        const grid = el('div', 'card-grid');
        Object.values(CHIPS).forEach(chip => {
          const owned = state.ownedChips.includes(chip.id);
          const eq = state.equippedChips.includes(chip.id);
          const card = el('div', 'info-card' + (eq ? ' equipped' : '') + (!owned ? ' locked' : ''));
          const head = el('div', 'info-card-head');
          head.append(el('span', '', chip.name), el('span', 'badge' + (eq ? ' green' : ''), eq ? 'ON' : owned ? 'OWNED' : 'SHOP/CHEST'));
          card.append(head, el('div', 'info-meta', chip.desc));
          if (owned) {
            const btn = el('button', 'btn btn-small ' + (eq ? 'btn-ghost' : 'btn-primary'), eq ? 'Unequip' : 'Equip');
            btn.type = 'button';
            btn.addEventListener('click', () => {
              if (eq) state.equippedChips = state.equippedChips.filter(i => i !== chip.id);
              else if (state.equippedChips.length < 4) state.equippedChips.push(chip.id);
              else { this.toast('All 4 Chip slots are full!', 'red'); return; }
              window.FW2.Audio.sfx('select');
              this.renderPartyTab();
            });
            card.appendChild(btn);
          }
          grid.appendChild(card);
        });
        wrap.appendChild(grid);
      } else if (this.currentPartyTab === 'bytes') {
        wrap.appendChild(el('p', 'dialog-subtitle', `Equipped Bytes (${state.equippedBytes.length}/4) · Upgrade owned Bytes up to Lv5 (+45% power & faster fire rate per level)!`));
        const grid = el('div', 'card-grid');
        state.byteLevels = state.byteLevels || {};
        Object.values(BYTES).forEach(bt => {
          const owned = state.ownedBytes.includes(bt.id);
          const eq = state.equippedBytes.includes(bt.id);
          const lvl = state.byteLevels[bt.id] || 1;
          const upCost = 100 + lvl * 120;
          const card = el('div', 'info-card' + (eq ? ' equipped' : '') + (!owned ? ' locked' : ''));
          const head = el('div', 'info-card-head');
          head.append(el('span', '', owned ? `${bt.name} Lv${lvl}` : bt.name), el('span', 'badge' + (eq ? ' green' : ''), eq ? 'ACTIVE' : owned ? 'OWNED' : 'SHOP/CHEST'));
          card.append(head, el('div', 'info-meta', bt.desc));
          if (owned) {
            const row = el('div', 'dialogue-choices');
            const btn = el('button', 'btn btn-small ' + (eq ? 'btn-ghost' : 'btn-primary'), eq ? 'Unequip' : 'Equip');
            btn.type = 'button';
            btn.addEventListener('click', () => {
              if (eq) state.equippedBytes = state.equippedBytes.filter(i => i !== bt.id);
              else if (state.equippedBytes.length < 4) state.equippedBytes.push(bt.id);
              else { this.toast('All 4 Byte slots are full!', 'red'); return; }
              window.FW2.Audio.sfx('select');
              this.renderPartyTab();
            });
            row.appendChild(btn);
            if (lvl < 5) {
              const ub = el('button', 'btn btn-small btn-secondary', `Up (${upCost}T)`);
              ub.type = 'button';
              ub.disabled = state.tokens < upCost;
              ub.addEventListener('click', () => {
                if (state.tokens < upCost) return;
                state.tokens -= upCost;
                state.byteLevels[bt.id] = lvl + 1;
                window.FW2.Audio.sfx('levelup');
                this.toast(`${bt.name} upgraded to Lv${lvl + 1}!`, 'gold');
                this.renderPartyTab();
                this.updateHUD(state, window.FW2.Game.maps[state.currentMap]);
              });
              row.appendChild(ub);
            }
            card.appendChild(row);
          }
          grid.appendChild(card);
        });
        wrap.appendChild(grid);
      } else if (this.currentPartyTab === 'items') {
        const grid = el('div', 'card-grid');
        Object.values(ITEMS).forEach(item => {
          const qty = state.inventory[item.id] || 0;
          if (qty <= 0 && !item.key) return;
          if (item.key && qty <= 0) return;
          const card = el('div', 'info-card');
          const head = el('div', 'info-card-head');
          head.append(el('span', '', item.name), el('span', 'badge' + (item.key ? ' pink' : ' gold'), item.key ? 'KEY ITEM' : `×${qty}`));
          card.append(head, el('div', 'info-meta', item.desc));
          if (!item.key && item.kind === 'heal') {
            const btn = el('button', 'btn btn-small btn-primary', 'Use Now');
            btn.type = 'button';
            btn.addEventListener('click', () => {
              state.inventory[item.id]--;
              for (const id of state.activeParty) {
                const max = window.FW2.getCharStats(id, state).maxHp;
                state.roster[id].hp = Math.min(max, state.roster[id].hp + item.amount);
              }
              window.FW2.Audio.sfx('heal');
              this.toast(`Used ${item.name}!`, 'green');
              this.renderPartyTab();
              this.updateHUD(state, window.FW2.Game.maps[state.currentMap]);
            });
            card.appendChild(btn);
          }
          grid.appendChild(card);
        });
        if (!grid.children.length) wrap.appendChild(el('p', 'dialog-subtitle', 'Your bag is empty. Visit Lolbit to restock!'));
        else wrap.appendChild(grid);
      } else {
        // Story & Logs + Side Quests
        const totalClocks = Object.keys(CLOCK_INFO).length;
        const cTitle = el('h3', '', `Core Clocks (${state.clocks.length}/${totalClocks})`);
        cTitle.style.margin = '4px 0';
        wrap.appendChild(cTitle);
        const cRow = el('div', 'card-grid');
        Object.values(CLOCK_INFO).forEach(cl => {
          const got = state.clocks.includes(cl.id);
          const card = el('div', 'info-card' + (got ? ' equipped' : ' locked'));
          card.append(
            el('div', 'info-card-head', got ? `✓ ${cl.name}` : `○ ${cl.name}`),
            el('div', 'info-meta', cl.zone)
          );
          cRow.appendChild(card);
        });
        wrap.appendChild(cRow);

        const quests = window.FW2.Data.SIDE_QUESTS || [];
        const claimed = state.claimedQuests || [];
        const qTitle = el('h3', '', `Side Quests (${claimed.length}/${quests.length})`);
        qTitle.style.margin = '10px 0 4px';
        wrap.appendChild(qTitle);
        const qGrid = el('div', 'card-grid');
        quests.forEach(q => {
          const prog = window.FW2.Game.getQuestProgress(q);
          const done = claimed.includes(q.id);
          const ready = !done && prog >= q.target;
          const card = el('div', 'info-card' + (ready ? ' active-slot' : done ? ' equipped' : ''));
          card.append(
            el('div', 'info-card-head', done ? `✓ ${q.title}` : `${q.title} (${Math.min(prog, q.target)}/${q.target})`),
            el('div', 'info-meta', `${q.npc}: ${q.desc} Reward: ${q.rewardLabel}`)
          );
          if (ready) {
            const cb = el('button', 'btn btn-small btn-primary', 'Claim Reward!');
            cb.type = 'button';
            cb.addEventListener('click', () => {
              window.FW2.Game.claimQuest(q);
              this.renderPartyTab();
              this.updateHUD(state, window.FW2.Game.maps[state.currentMap]);
            });
            card.appendChild(cb);
          }
          qGrid.appendChild(card);
        });
        wrap.appendChild(qGrid);

        const lTitle = el('h3', '', `Memory Logs (${state.logs.length}/${Object.keys(MEMORY_LOGS).length} — need 3+ for True Ending)`);
        lTitle.style.margin = '10px 0 4px';
        wrap.appendChild(lTitle);
        Object.values(MEMORY_LOGS).forEach(lg => {
          const got = state.logs.includes(lg.id);
          const card = el('div', 'info-card' + (got ? ' active-slot' : ' locked'));
          card.append(
            el('div', 'info-card-head', got ? lg.title : `Encrypted Log (${lg.zone})`),
            el('div', 'info-meta', got ? lg.text : 'Find the glowing terminal in this region to decrypt.')
          );
          wrap.appendChild(card);
        });

        // Trophies / Achievements
        const achs = window.FW2.Data.ACHIEVEMENTS || [];
        const gotAchs = state.achievements || [];
        const aTitle = el('h3', '', `Trophies (${gotAchs.length}/${achs.length})`);
        aTitle.style.margin = '10px 0 4px';
        wrap.appendChild(aTitle);
        const aGrid = el('div', 'card-grid');
        achs.forEach(a => {
          const done = gotAchs.includes(a.id);
          const card = el('div', 'info-card' + (done ? ' equipped' : ' locked'));
          card.append(el('div', 'info-card-head', done ? `★ ${a.name}` : `☆ ${a.name}`), el('div', 'info-meta', a.desc));
          aGrid.appendChild(card);
        });
        wrap.appendChild(aGrid);

        // 50 Endings × 5 Difficulty Variants (= 250 Total!) Tracker
        if (window.FW2.Endings) {
          const allEnd = window.FW2.Endings.ALL;
          const seenEnd = state.endingsSeen || [];
          const seenVar = state.endingVariants || [];
          const totalVar = window.FW2.Endings.TOTAL_VARIANTS || 250;
          const diffDefs = window.FW2.Endings.DIFF_VARIANTS || {};
          const eTitle = el('h3', '', `Endings (${seenEnd.length}/${allEnd.length}) · Difficulty Variants (${seenVar.length}/${totalVar})`);
          eTitle.style.margin = '10px 0 4px';
          wrap.appendChild(eTitle);
          const eGrid = el('div', 'card-grid');
          allEnd.forEach(en => {
            const got = seenEnd.includes(en.id);
            const badges = Object.keys(diffDefs).map(dk => {
              const hasV = seenVar.includes(`${en.id}__${dk}`);
              return `${hasV ? diffDefs[dk].badge : '·'}`;
            }).join(' ');
            const card = el('div', 'info-card' + (got ? ' active-slot' : ' locked'));
            card.style.borderLeft = `4px solid ${en.color}`;
            card.append(
              el('div', 'info-card-head', got ? `✓ #${en.num} ${en.title}` : `#${en.num} ${en.cat} Ending`),
              el('div', 'info-meta', `Modes: ${badges}`),
              el('div', 'info-meta', got ? en.text : `Hint: ${en.how}`)
            );
            eGrid.appendChild(card);
          });
          wrap.appendChild(eGrid);
        }

        // Bestiary
        const allEnemies = Object.values(window.FW2.Data.ENEMIES);
        const seen = state.seenEnemies || [];
        const bTitle = el('h3', '', `Enemy Bestiary (${seen.length}/${allEnemies.length})`);
        bTitle.style.margin = '10px 0 4px';
        wrap.appendChild(bTitle);
        const bGrid = el('div', 'card-grid');
        allEnemies.forEach(en => {
          const found = seen.includes(en.id) || state.defeatedBosses.includes(en.id);
          const card = el('div', 'info-card' + (found ? '' : ' locked'));
          card.append(
            el('div', 'info-card-head', found ? en.name : '???'),
            el('div', 'info-meta', found ? `HP ${en.hp} · ${en.desc || 'Animatronica foe.'}` : 'Defeat in battle to record.')
          );
          bGrid.appendChild(card);
        });
        wrap.appendChild(bGrid);
      }
    },

    // --- SHOP ---
    openShopDialog() {
      this.currentShopTab = 'items';
      document.querySelectorAll('[data-shop-tab]').forEach(b => {
        const act = b.dataset.shopTab === 'items';
        b.classList.toggle('is-active', act);
        b.setAttribute('aria-selected', act ? 'true' : 'false');
      });
      this.renderShopTab();
      const dlg = document.getElementById('shop-dialog');
      if (!dlg.open) dlg.showModal();
    },

    renderShopTab() {
      const state = window.FW2.Game.state;
      const { ITEMS, BYTES, CHIPS } = window.FW2.Data;
      document.getElementById('shop-tokens-label').textContent = `Faz Tokens: ${state.tokens} T`;
      const wrap = document.getElementById('shop-dialog-content');
      wrap.innerHTML = '';
      const grid = el('div', 'card-grid');

      const list = this.currentShopTab === 'items'
        ? Object.values(ITEMS).filter(i => !i.key)
        : this.currentShopTab === 'bytes' ? Object.values(BYTES) : Object.values(CHIPS);

      list.forEach(obj => {
        const alreadyOwned =
          (this.currentShopTab === 'bytes' && state.ownedBytes.includes(obj.id)) ||
          (this.currentShopTab === 'chips' && state.ownedChips.includes(obj.id));
        const card = el('div', 'info-card' + (alreadyOwned ? ' equipped' : ''));
        const head = el('div', 'info-card-head');
        head.append(el('span', '', obj.name), el('span', 'badge gold', alreadyOwned ? 'OWNED' : `${obj.cost} T`));
        card.append(head, el('div', 'info-meta', obj.desc));
        const btn = el('button', 'btn btn-small btn-primary', alreadyOwned ? 'Purchased' : `Buy (${obj.cost} T)`);
        btn.type = 'button';
        btn.disabled = alreadyOwned || state.tokens < obj.cost;
        btn.addEventListener('click', () => {
          if (state.tokens < obj.cost) return;
          state.tokens -= obj.cost;
          if (this.currentShopTab === 'items') {
            state.inventory[obj.id] = (state.inventory[obj.id] || 0) + 1;
          } else if (this.currentShopTab === 'bytes') {
            state.ownedBytes.push(obj.id);
            if (state.equippedBytes.length < 4) state.equippedBytes.push(obj.id);
          } else {
            state.ownedChips.push(obj.id);
            if (state.equippedChips.length < 4) state.equippedChips.push(obj.id);
          }
          window.FW2.Audio.sfx('confirm');
          this.toast(`Bought ${obj.name}!`, 'gold');
          this.renderShopTab();
          this.updateHUD(state, window.FW2.Game.maps[state.currentMap]);
        });
        card.appendChild(btn);
        grid.appendChild(card);
      });
      wrap.appendChild(grid);
    },

    // --- WORLD MAP & WARP ---
    openMapDialog() {
      const state = window.FW2.Game.state;
      const maps = window.FW2.Game.maps;
      const wrap = document.getElementById('map-dialog-content');
      wrap.innerHTML = '';
      wrap.appendChild(el('p', 'dialog-subtitle', 'Click any discovered region to fast-travel immediately!'));
      const grid = el('div', 'card-grid');
      window.FW2.Data.ZONE_ORDER.forEach(zid => {
        const m = maps[zid];
        const visited = state.visitedMaps.includes(zid);
        const here = state.currentMap === zid;
        const card = el('div', 'info-card' + (here ? ' active-slot' : '') + (!visited ? ' locked' : ''));
        const head = el('div', 'info-card-head');
        head.append(el('span', '', m.name), el('span', 'badge' + (here ? ' gold' : ''), here ? 'HERE' : m.act));
        const bossStatus = m.bosses.map(b => state.defeatedBosses.includes(b.id) ? `✓ ${b.name}` : `⚔ ${b.name}`).join(' · ') || 'No boss';
        card.append(head, el('div', 'info-meta', bossStatus));
        const btn = el('button', 'btn btn-small ' + (here ? 'btn-ghost' : 'btn-primary'), here ? 'Current Zone' : visited ? 'Warp Here' : 'Undiscovered');
        btn.type = 'button';
        btn.disabled = here || !visited;
        btn.addEventListener('click', () => {
          document.getElementById('map-dialog').close();
          window.FW2.Game.warpTo(zid, m.warpPos.x, m.warpPos.y);
          window.FW2.Audio.sfx('confirm');
        });
        card.appendChild(btn);
        grid.appendChild(card);
      });
      wrap.appendChild(grid);
      const dlg = document.getElementById('map-dialog');
      if (!dlg.open) dlg.showModal();
    },

    // --- SAVE / LOAD ---
    openSaveDialog(mode = 'both') {
      const wrap = document.getElementById('save-slots-content');
      wrap.innerHTML = '';
      for (let slot = 1; slot <= 3; slot++) {
        const meta = window.FW2.Game.getSaveMeta(slot);
        const card = el('div', 'info-card' + (meta ? ' active-slot' : ''));
        const head = el('div', 'info-card-head');
        head.append(el('span', '', `Save Slot ${slot}`), el('span', 'badge', meta ? meta.zone : 'EMPTY'));
        card.appendChild(head);
        card.appendChild(el('div', 'info-meta', meta
          ? `Clocks: ${meta.clocks}/5 · Logs: ${meta.logs}/5 · Tokens: ${meta.tokens}T · ${meta.time}`
          : 'No data saved yet.'));
        const row = el('div', 'dialogue-choices');
        if (mode !== 'load' && window.FW2.Game.state) {
          const sb = el('button', 'btn btn-small btn-primary', 'Save Here');
          sb.type = 'button';
          sb.addEventListener('click', () => {
            window.FW2.Game.saveSlot(slot);
            this.toast(`Saved to Slot ${slot}!`, 'green');
            this.openSaveDialog(mode);
          });
          row.appendChild(sb);
        }
        if (meta) {
          const lb = el('button', 'btn btn-small btn-secondary', 'Load');
          lb.type = 'button';
          lb.addEventListener('click', () => {
            document.getElementById('save-dialog').close();
            window.FW2.Game.loadSlot(slot);
          });
          row.appendChild(lb);
        }
        card.appendChild(row);
        wrap.appendChild(card);
      }
      const dlg = document.getElementById('save-dialog');
      if (!dlg.open) dlg.showModal();
    },

    openPauseDialog() {
      document.getElementById('pause-tips').hidden = true;
      const s = window.FW2.Game.state;
      const ab = document.getElementById('pause-atb-btn');
      if (ab && s) ab.textContent = s.battleMode === 'wait' ? 'ATB: Wait' : 'ATB: Active';
      const eb = document.getElementById('pause-enc-btn');
      if (eb && s) eb.textContent = s.randomEncounters === false ? 'Encounters: Off' : 'Encounters: On';
      const adb = document.getElementById('pause-ads-btn');
      if (adb && s) adb.textContent = s.noAds ? 'Ads: Off' : 'Ads: On (5s)';
      const evb = document.getElementById('pause-event-btn');
      const labels = { both: 'Event: Both', halloween: 'Event: Halloween', christmas: 'Event: Xmas', off: 'Event: Off' };
      if (evb && s) evb.textContent = labels[s.eventTheme || 'both'] || 'Event: Both';
      const pds = document.getElementById('pause-diff-select');
      if (pds && s) pds.value = s.difficulty || 'normal';
      const mv = document.getElementById('pause-music-vol');
      const mvVal = document.getElementById('pause-music-vol-val');
      if (mv && mvVal) {
        const pct = Math.round((window.FW2.Audio.musicVolume ?? 0.44) * 100);
        mv.value = String(pct);
        mvVal.textContent = `${pct}%`;
        if (!mv._bound) {
          mv._bound = true;
          mv.addEventListener('input', () => {
            const p = Number(mv.value);
            mvVal.textContent = `${p}%`;
            window.FW2.Audio.setMusicVolume(p / 100);
          });
        }
      }
      const dlg = document.getElementById('pause-dialog');
      if (!dlg.open) dlg.showModal();
    },

    // --- CUPCAKE DASH ARCADE MINI-GAME ---
    arcadeRAF: null,
    arcadeState: null,

    openArcadeDialog() {
      const s = window.FW2.Game.state;
      this.arcadeState = { running: false, score: 0, best: (s && s.arcadeBest) || 0, px: 260, objs: [], spawnT: 0, time: 0, keys: {} };
      document.getElementById('arcade-status').textContent = `Score: 0 · Best: ${this.arcadeState.best}`;
      document.getElementById('arcade-start-btn').textContent = 'Play';
      const canvas = document.getElementById('arcade-canvas');
      canvas.onpointermove = (e) => {
        if (!this.arcadeState || !this.arcadeState.running) return;
        const r = canvas.getBoundingClientRect();
        this.arcadeState.px = Math.max(24, Math.min(496, (e.clientX - r.left) * (canvas.width / r.width)));
      };
      const dlg = document.getElementById('arcade-dialog');
      if (!dlg.open) dlg.showModal();
      this.startArcadeLoop();
    },

    startArcadeRun() {
      const s = window.FW2.Game.state;
      this.arcadeState = { running: true, score: 0, best: (s && s.arcadeBest) || 0, px: 260, objs: [], spawnT: 0.4, time: 0, keys: this.arcadeState ? this.arcadeState.keys : {} };
      document.getElementById('arcade-start-btn').textContent = 'Restart';
      window.FW2.Audio.sfx('confirm');
    },

    startArcadeLoop() {
      this.stopArcadeLoop();
      const canvas = document.getElementById('arcade-canvas');
      const ctx = canvas.getContext('2d');
      let last = performance.now();
      const onKey = (e) => {
        if (!this.arcadeState) return;
        const k = e.key.toLowerCase();
        if (k === 'arrowleft' || k === 'a') this.arcadeState.keys.left = e.type === 'keydown';
        if (k === 'arrowright' || k === 'd') this.arcadeState.keys.right = e.type === 'keydown';
      };
      window.addEventListener('keydown', onKey);
      window.addEventListener('keyup', onKey);
      this._arcadeKeyFn = onKey;

      const frame = (now) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const st = this.arcadeState;
        if (!st) return;

        // Background
        const bg = ctx.createLinearGradient(0, 0, 0, 280);
        bg.addColorStop(0, '#1e0e3d'); bg.addColorStop(1, '#5c1f7a');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, 520, 280);
        ctx.strokeStyle = 'rgba(91,224,255,0.16)';
        for (let y = 40; y < 280; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(520, y); ctx.stroke(); }

        if (st.running) {
          st.time += dt;
          if (st.keys.left) st.px = Math.max(24, st.px - 290 * dt);
          if (st.keys.right) st.px = Math.min(496, st.px + 290 * dt);
          st.spawnT -= dt;
          if (st.spawnT <= 0) {
            st.spawnT = Math.max(0.26, 0.65 - st.time * 0.012);
            const isStar = Math.random() < 0.45;
            st.objs.push({ x: 24 + Math.random() * 472, y: -16, vy: 115 + st.time * 4 + Math.random() * 55, star: isStar });
          }
          for (const o of st.objs) {
            o.y += o.vy * dt;
            if (Math.hypot(o.x - st.px, o.y - 242) < 24) {
              if (o.star) {
                o.dead = true;
                st.score++;
                window.FW2.Audio.sfx('star');
                if (window.FW2.Game.state) {
                  window.FW2.Game.state.tokens += 8;
                  if (st.score > (window.FW2.Game.state.arcadeBest || 0)) window.FW2.Game.state.arcadeBest = st.score;
                  st.best = window.FW2.Game.state.arcadeBest;
                  if (st.score >= 15) window.FW2.Game.unlockAchievement('arcade_star');
                }
                document.getElementById('arcade-status').textContent = `Score: ${st.score} · Best: ${st.best} (+8T/star!)`;
              } else {
                st.running = false;
                window.FW2.Audio.sfx('hit');
                document.getElementById('arcade-status').textContent = `CRASH! Score: ${st.score} · Best: ${st.best}`;
                window.FW2.Game.autoSave();
                if (window.FW2.Game.state) window.FW2.UI.updateHUD(window.FW2.Game.state, window.FW2.Game.maps[window.FW2.Game.state.currentMap]);
              }
            }
          }
          st.objs = st.objs.filter(o => !o.dead && o.y < 300);
        }

        // Draw falling objects
        for (const o of st.objs) {
          if (o.star) {
            ctx.fillStyle = '#ffd45c';
            ctx.beginPath(); ctx.arc(o.x, o.y, 10, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(o.x - 3, o.y - 3, 3, 0, Math.PI * 2); ctx.fill();
          } else {
            ctx.fillStyle = '#ff3b6b'; ctx.strokeStyle = '#5be0ff'; ctx.lineWidth = 2;
            ctx.fillRect(o.x - 12, o.y - 12, 24, 24); ctx.strokeRect(o.x - 12, o.y - 12, 24, 24);
          }
        }
        // Draw Cupcake player
        ctx.fillStyle = '#e6b873'; ctx.fillRect(st.px - 14, 242, 28, 16);
        ctx.fillStyle = '#ff6fb5'; ctx.beginPath(); ctx.arc(st.px, 240, 17, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(st.px - 6, 236, 3.2, 0, Math.PI * 2); ctx.arc(st.px + 6, 236, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd45c'; ctx.fillRect(st.px - 2, 214, 4, 10);

        this.arcadeRAF = requestAnimationFrame(frame);
      };
      this.arcadeRAF = requestAnimationFrame(frame);
    },

    toggleFullscreen() {
      const stage = document.getElementById('stage-frame') || document.documentElement;
      if (!document.fullscreenElement) {
        if (stage.requestFullscreen) stage.requestFullscreen().catch(() => {});
      } else {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      }
    },

    showWasted(subText, onDone = null) {
      const ov = document.getElementById('wasted-overlay');
      const sub = document.getElementById('wasted-sub');
      if (!ov) { if (onDone) onDone(); return; }
      sub.textContent = subText || 'Respawning in Fazbear Hills...';
      ov.hidden = false;
      window.FW2.Audio.stopMusic();
      window.FW2.Audio.sfx('wasted');
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        ov.hidden = true;
        ov.onclick = null;
        if (onDone) onDone();
      };
      ov.onclick = finish;
      setTimeout(finish, 2800);
    },

    // --- 5-SECOND UNSKIPPABLE PARODY AD ---
    _adTimer: null,
    _adRemaining: 0,

    showParodyAd(onDone = null) {
      const state = window.FW2.Game.state;
      if (state && state.noAds) { if (onDone) onDone(); return; }
      const ads = [
        { title: 'EXOTIC BUTTERS!', body: 'Freshly delivered to your Flipside basement! Only 999,999 Faz-Bucks. (Not edible. Probably.)' },
        { title: 'SPRINGLOCK INSURANCE™', body: 'Moisture? Laughing too hard? Ask your local Fredbear representative today! 14% fewer pinches!' },
        { title: 'LOLBIT CRYPTO-BYTES', body: 'Turn your Pizza Slices into imaginary blockchain Bytes! Guaranteed to glitch to the moon!' },
        { title: 'FREDDY’S VIP MEGA-PASS', body: 'Skip literally zero lines and get a shiny digital high-five! Completely fake!' }
      ];
      const pick = ads[Math.floor(Math.random() * ads.length)];
      const body = document.getElementById('ad-body');
      body.innerHTML = '';
      const adClips = (window.FW2.ADS && Array.isArray(window.FW2.ADS)) ? window.FW2.ADS : [];
      if (adClips.length > 0) {
        // Pause game music cleanly so the real ad video audio shines!
        this._savedMusicTrack = window.FW2.Audio.currentTrack;
        window.FW2.Audio.stopMusic();
        const mb = document.getElementById('ad-mute-btn');
        const vid = document.createElement('video');
        vid.id = 'ad-video-el';
        vid.autoplay = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.controls = false;
        vid.volume = 1.0;
        vid.muted = !!window.FW2.Audio.muted;
        if (mb) mb.textContent = vid.muted ? '🔇 Unmute Ad' : '🔊 Audio On';
        vid.style.width = '100%';
        vid.style.maxHeight = '290px';
        vid.style.borderRadius = '10px';
        vid.style.background = '#000';
        const cap = el('p', 'dialog-subtitle', '');
        const tried = new Set();
        const tryNextClip = () => {
          const remaining = adClips.filter(c => !tried.has(c));
          if (!remaining.length || tried.size >= 4) {
            body.innerHTML = '';
            body.append(
              el('h2', 'ad-headline', pick.title),
              el('p', '', pick.body),
              el('p', 'dialog-subtitle', '— Video clips unreachable (check ./assets/ads/) —')
            );
            return;
          }
          const rel = remaining[Math.floor(Math.random() * remaining.length)];
          tried.add(rel);
          const resolved = (() => {
            try { return new URL(rel, document.baseURI).href; } catch (_) { return rel; }
          })();
          vid.src = resolved;
          cap.textContent = `Clip: ${rel.split('/').pop()} (${adClips.length} ads loaded)`;
          vid.play().catch(() => {
            vid.muted = true;
            if (mb) mb.textContent = '🔇 Unmute Ad';
            vid.play().catch(() => {});
          });
        };
        vid.onerror = () => {
          tryNextClip();
        };
        body.append(vid, cap);
        tryNextClip();
      } else {
        body.append(el('h2', 'ad-headline', pick.title), el('p', '', pick.body), el('p', 'dialog-subtitle', '— Fazbear Entertainment Sponsor Network —'));
      }

      this._adRemaining = 5;
      const skipBtn = document.getElementById('ad-skip-btn');
      const pill = document.getElementById('ad-countdown-pill');
      skipBtn.disabled = true;
      skipBtn.textContent = 'Wait 5s...';
      pill.textContent = 'Skip in 5s';

      if (this._adTimer) clearInterval(this._adTimer);
      const dlg = document.getElementById('ad-dialog');
      if (!dlg.open) dlg.showModal();
      this._adTimer = setInterval(() => {
        this._adRemaining--;
        if (this._adRemaining <= 0) {
          clearInterval(this._adTimer);
          this._adTimer = null;
          this._adRemaining = 0;
          skipBtn.disabled = false;
          skipBtn.textContent = 'Skip Ad ▸';
          pill.textContent = 'Ready to Skip!';
        } else {
          skipBtn.textContent = `Wait ${this._adRemaining}s...`;
          pill.textContent = `Skip in ${this._adRemaining}s`;
        }
      }, 1000);
    },

    // --- FAKE MICROTRANSACTIONS STORE (100% FREE PARODY) ---
    openStoreDialog() {
      const state = window.FW2.Game.state;
      if (!state) return;
      document.getElementById('store-status-bar').textContent = `Faz Tokens: ${state.tokens} T · Skill Points: ${state.skillPoints || 0} SP · Ads: ${state.noAds ? 'REMOVED (VIP!)' : 'Active (5s parody ads)'}`;
      const wrap = document.getElementById('store-content');
      wrap.innerHTML = '';
      const bundles = [
        { id: 'starter', name: 'Starter Pizza Pack', price: '$4.99', desc: '+250 Faz Tokens & +2 Pizza Slices!', run: () => { state.tokens += 250; state.inventory.pizza = (state.inventory.pizza || 0) + 2; } },
        { id: 'butters', name: 'Exotic Butters Crate', price: '$19.99', desc: '+600 Faz Tokens, +2 SP, +2 Cupcake Boxes!', run: () => { state.tokens += 600; state.skillPoints = (state.skillPoints || 0) + 2; state.inventory.cupcake_box = (state.inventory.cupcake_box || 0) + 2; } },
        { id: 'whale', name: 'Ultimate Whale Bundle', price: '$99.99', desc: '+2,000 Faz Tokens, +5 SP, +3 Mega-Cakes & +2 Faz-Revives!', run: () => { state.tokens += 2000; state.skillPoints = (state.skillPoints || 0) + 5; state.inventory.mega_cake = (state.inventory.mega_cake || 0) + 3; state.inventory.faz_revive = (state.inventory.faz_revive || 0) + 2; } },
        { id: 'noads', name: 'Remove Ads Pass', price: '$999.99', desc: 'Permanently removes all 5-second unskippable ads!', disabled: !!state.noAds, run: () => { state.noAds = true; } }
      ];
      const grid = el('div', 'card-grid');
      bundles.forEach(b => {
        const card = el('div', 'info-card' + (b.disabled ? ' equipped' : ' active-slot'));
        const head = el('div', 'info-card-head');
        head.append(el('span', '', b.name), el('span', 'badge gold', b.disabled ? 'OWNED' : b.price));
        card.append(head, el('div', 'info-meta', b.desc));
        const row = el('div', 'dialogue-choices');
        const btn = el('button', 'btn btn-small btn-primary', b.disabled ? 'Already Claimed' : `Quick Buy (${b.price})`);
        btn.type = 'button';
        btn.disabled = !!b.disabled;
        btn.addEventListener('click', () => {
          btn.disabled = true;
          btn.textContent = 'Processing Payment...';
          window.FW2.Audio.sfx('select');
          setTimeout(() => {
            b.run();
            state.fakeBought = true;
            window.FW2.Game.checkAchievements();
            window.FW2.Audio.sfx('coin');
            this.toast(`Purchase Approved: ${b.name}!`, 'gold');
            window.FW2.Game.autoSave();
            this.updateHUD(state, window.FW2.Game.maps[state.currentMap]);
            this.openStoreDialog();
          }, 550);
        });
        row.appendChild(btn);
        if (!b.disabled) {
          const gLink = el('a', 'btn btn-small btn-secondary', 'Gredex Checkout ↗');
          gLink.href = `gredex.html?pack=${b.id}`;
          gLink.style.textDecoration = 'none';
          row.appendChild(gLink);
        }
        card.appendChild(row);
        grid.appendChild(card);
      });
      wrap.appendChild(grid);
      const dlg = document.getElementById('store-dialog');
      if (!dlg.open) dlg.showModal();
    },

    // --- PASSWORD-PROTECTED CHEAT MENU (PASSWORD = "PASSWORD") ---
    _cheatUnlocked: false,

    openCheatDialog() {
      document.getElementById('cheat-error').textContent = '';
      document.getElementById('cheat-lock-view').hidden = this._cheatUnlocked;
      document.getElementById('cheat-panel').hidden = !this._cheatUnlocked;
      if (this._cheatUnlocked) this.renderCheatPanel();
      else document.getElementById('cheat-password-input').value = '';
      const dlg = document.getElementById('cheat-dialog');
      if (!dlg.open) dlg.showModal();
    },

    tryUnlockCheat() {
      const val = (document.getElementById('cheat-password-input').value || '').trim();
      if (val === 'PASSWORD') {
        this._cheatUnlocked = true;
        if (window.FW2.Game.state) {
          window.FW2.Game.state.usedCheat = true;
          window.FW2.Game.checkAchievements();
        }
        window.FW2.Audio.sfx('clock');
        this.toast('Cheat Menu Unlocked!', 'green');
        this.openCheatDialog();
      } else {
        window.FW2.Audio.sfx('cancel');
        document.getElementById('cheat-error').textContent = 'Wrong password! (Hint: PASSWORD)';
      }
    },

    renderCheatPanel() {
      const s = window.FW2.Game.state;
      const wrap = document.getElementById('cheat-panel');
      wrap.innerHTML = '';
      if (!s) { wrap.appendChild(el('p', 'dialog-subtitle', 'Start or load a game first to use cheats!')); return; }

      const actions = [
        { label: '+5,000 Faz Tokens', fn: () => { s.tokens += 5000; this.toast('+5,000 T!', 'gold'); } },
        { label: '+10 Skill Points (SP)', fn: () => { s.skillPoints = (s.skillPoints || 0) + 10; this.toast('+10 SP!', 'pink'); } },
        { label: 'Unlock All 30 Heroes', fn: () => {
          Object.keys(window.FW2.Data.CHARACTERS).forEach(id => {
            if (!s.unlockedChars.includes(id)) s.unlockedChars.push(id);
          });
          this.toast('All 30 animatronics unlocked!', 'gold');
        }},
        { label: 'Recover All 8 Clocks', fn: () => {
          s.clocks = Object.keys(window.FW2.Data.CLOCK_INFO);
          this.toast('All 8 Core Clocks recovered!', 'gold');
        }},
        { label: 'Decrypt All 8 Logs', fn: () => {
          s.logs = Object.keys(window.FW2.Data.MEMORY_LOGS);
          this.toast('All 8 Memory Logs decrypted!', 'pink');
        }},
        { label: 'Max Level Party (Lv 30)', fn: () => {
          Object.keys(window.FW2.Data.CHARACTERS).forEach(id => {
            s.roster[id].level = 30;
            s.roster[id].hp = window.FW2.getCharStats(id, s).maxHp;
          });
          this.toast('Every hero set to Lv 30!', 'green');
        }},
        { label: 'Full Heal & Revive All', fn: () => { window.FW2.Game.healWholeParty(); } },
        { label: 'All Chips, Bytes & Red Pearl', fn: () => {
          s.ownedChips = Object.keys(window.FW2.Data.CHIPS);
          s.ownedBytes = Object.keys(window.FW2.Data.BYTES);
          s.inventory.red_pearl = 1;
          s.inventory.mega_cake = 99;
          s.inventory.faz_revive = 99;
          this.toast('Granted all Chips, Bytes, Items & Red Pearl!', 'gold');
        }},
        { label: `Toggle 5s Ads (Now: ${s.noAds ? 'OFF' : 'ON'})`, fn: () => {
          s.noAds = !s.noAds;
          this.toast(`5s Parody Ads: ${s.noAds ? 'OFF' : 'ON'}`, 'green');
          this.renderCheatPanel();
        }},
        { label: 'Play 5s Ad Now', fn: () => { document.getElementById('cheat-dialog').close(); this.showParodyAd(); } }
      ];
      const grid = el('div', 'pause-grid');
      actions.forEach(a => {
        const b = el('button', 'btn btn-small btn-secondary', a.label);
        b.type = 'button';
        b.addEventListener('click', () => {
          window.FW2.Audio.sfx('confirm');
          a.fn();
          window.FW2.Game.checkAchievements();
          window.FW2.Game.autoSave();
          this.updateHUD(s, window.FW2.Game.maps[s.currentMap]);
        });
        grid.appendChild(b);
      });
      wrap.appendChild(grid);

      const wt = el('h3', '', 'Instant Warp (All 20 Zones)');
      wt.style.margin = '12px 0 4px';
      wrap.appendChild(wt);
      const wg = el('div', 'dialogue-choices');
      window.FW2.Data.ZONE_ORDER.forEach(zid => {
        const m = window.FW2.Game.maps[zid];
        const wb = el('button', 'btn btn-small btn-ghost', m.name);
        wb.type = 'button';
        wb.addEventListener('click', () => {
          document.getElementById('cheat-dialog').close();
          window.FW2.Game.warpTo(zid, m.warpPos.x, m.warpPos.y);
        });
        wg.appendChild(wb);
      });
      wrap.appendChild(wg);
    },

    rollGacha(count, state) {
      const { CHARACTERS, SKINS, GACHA_CONFIG: GC } = window.FW2.Data;
      const cost = count === 10 ? GC.tenCost : GC.singleCost;
      if ((state.tokens || 0) < cost) {
        this.toast(`Need ${cost} Faz Tokens to roll!`, 'red');
        window.FW2.Audio.sfx('cancel');
        return;
      }
      state.tokens -= cost;
      state.ownedSkins = state.ownedSkins || [];
      state.equippedSkins = state.equippedSkins || {};
      state.gachaPulls = state.gachaPulls || 0;
      state.gachaPity = state.gachaPity || 0;

      const charIds = Object.keys(CHARACTERS);
      const byRarity = { common: [], rare: [], epic: [], legendary: [] };
      Object.values(SKINS).forEach(sk => {
        if (byRarity[sk.rarity]) byRarity[sk.rarity].push(sk.id);
      });

      const results = [];
      let totalRefund = 0;
      let hitLeg = false;
      for (let i = 0; i < count; i++) {
        state.gachaPulls++;
        state.gachaPity++;
        let rarity;
        if (state.gachaPity >= GC.pityMax) {
          rarity = Math.random() < 0.25 ? 'legendary' : 'epic';
        } else {
          const r = Math.random();
          if (r < 0.04) rarity = 'legendary';
          else if (r < 0.17) rarity = 'epic';
          else if (r < 0.45) rarity = 'rare';
          else rarity = 'common';
        }
        if (rarity === 'epic' || rarity === 'legendary') state.gachaPity = 0;
        if (rarity === 'legendary') hitLeg = true;

        const pool = byRarity[rarity];
        const skinId = pool[Math.floor(Math.random() * pool.length)];
        const charId = charIds[Math.floor(Math.random() * charIds.length)];
        const key = `${charId}__${skinId}`;
        const isNew = !state.ownedSkins.includes(key);
        let refund = 0;
        if (isNew) {
          state.ownedSkins.push(key);
        } else {
          refund = (GC.rarities[rarity] && GC.rarities[rarity].refund) || 15;
          state.tokens += refund;
          totalRefund += refund;
        }
        results.push({ charId, skinId, rarity, isNew, refund });
      }

      this._lastGachaResults = results;
      const newCnt = results.filter(r => r.isNew).length;
      this.toast(`Rolled ${count}×: ${newCnt} NEW skin${newCnt === 1 ? '' : 's'}${totalRefund ? ` (+${totalRefund}T dupe refund)` : ''}!`, hitLeg ? 'gold' : 'green');
      this.updateHUD(state, window.FW2.Game.maps[state.currentMap]);
      window.FW2.Game.autoSave();
      // Close party dialog so full-screen cinematic renders cleanly on top of everything!
      const partyDlg = document.getElementById('party-dialog');
      if (partyDlg && partyDlg.open) partyDlg.close();
      this.playGachaCinematic(results, state);
    },

    _gachaRAF: null,
    _gachaTimers: [],

    stopGachaCinematic() {
      if (this._gachaRAF) { cancelAnimationFrame(this._gachaRAF); this._gachaRAF = null; }
      (this._gachaTimers || []).forEach(t => clearTimeout(t));
      this._gachaTimers = [];
    },

    playGachaCinematic(results, state) {
      this.stopGachaCinematic();
      const { CHARACTERS, SKINS, GACHA_CONFIG: GC } = window.FW2.Data;
      const ov = document.getElementById('gacha-cinematic');
      const canvas = document.getElementById('gacha-fx-canvas');
      const flash = document.getElementById('gacha-flash');
      const orbWrap = document.getElementById('gacha-orb-wrap');
      const chargeLbl = document.getElementById('gacha-charge-label');
      const revealWrap = document.getElementById('gacha-reveal-wrap');
      const revealTitle = document.getElementById('gacha-reveal-title');
      const revealGrid = document.getElementById('gacha-reveal-grid');
      const skipBtn = document.getElementById('gacha-skip-btn');
      const again1 = document.getElementById('gacha-again-1-btn');
      const again10 = document.getElementById('gacha-again-10-btn');
      const closeBtn = document.getElementById('gacha-close-btn');
      if (!ov || !canvas) { this.openPartyDialog('gacha'); return; }

      const rank = { common: 0, rare: 1, epic: 2, legendary: 3 };
      const best = results.reduce((acc, r) => (rank[r.rarity] > rank[acc] ? r.rarity : acc), 'common');
      const palettes = {
        common: { accent: '#9cb0d1', cols: ['#c8d6ec', '#ffffff', '#7e93b8'] },
        rare: { accent: '#38e8ff', cols: ['#38e8ff', '#a8f6ff', '#ffffff', '#3d7eff'] },
        epic: { accent: '#d07cff', cols: ['#d07cff', '#ff6fb5', '#ffffff', '#8f4fff'] },
        legendary: { accent: '#ffd45c', cols: ['#ffd45c', '#ff5be0', '#5be0ff', '#5cf29b', '#ffffff', '#ff8e3c'] }
      };
      const pal = palettes[best];

      ov.className = `gacha-cinematic theme-${best}`;
      ov.style.setProperty('--gacha-accent', pal.accent);
      ov.hidden = false;
      orbWrap.hidden = false;
      revealWrap.hidden = true;
      skipBtn.hidden = false;
      flash.classList.remove('boom');
      chargeLbl.textContent = 'SUMMONING...';

      // Match canvas resolution to viewport for razor-sharp VFX
      const resize = () => {
        canvas.width = Math.max(640, window.innerWidth);
        canvas.height = Math.max(420, window.innerHeight);
      };
      resize();
      const ctx = canvas.getContext('2d');

      const particles = [];
      const shockwaves = [];
      const comets = Array.from({ length: best === 'legendary' ? 42 : 24 }, (_, i) => ({
        angle: (Math.PI * 2 * i) / (best === 'legendary' ? 42 : 24),
        radius: Math.max(canvas.width, canvas.height) * (0.35 + Math.random() * 0.35),
        speed: 1.8 + Math.random() * 2.2,
        pull: 260 + Math.random() * 180,
        size: 3 + Math.random() * 4,
        color: pal.cols[i % pal.cols.length]
      }));
      const stars = Array.from({ length: 70 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 1 + Math.random() * 2.4,
        tw: Math.random() * Math.PI * 2,
        sp: 2 + Math.random() * 4
      }));

      let phase = 'charge'; // charge | burst | reveal
      let t = 0;
      let last = performance.now();

      const spawnExplosion = () => {
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        const count = best === 'legendary' ? 190 : best === 'epic' ? 140 : 95;
        for (let i = 0; i < count; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 160 + Math.random() * (best === 'legendary' ? 680 : 480);
          particles.push({
            x: cx, y: cy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 40,
            r: 2.5 + Math.random() * 5.5,
            color: pal.cols[i % pal.cols.length],
            life: 1.1 + Math.random() * 0.9,
            maxLife: 2.0,
            star: Math.random() < 0.42
          });
        }
        shockwaves.push({ r: 20, alpha: 1, lw: 18, color: '#fff' });
        shockwaves.push({ r: 10, alpha: 0.95, lw: 12, color: pal.accent });
        if (best === 'legendary' || best === 'epic') {
          shockwaves.push({ r: 5, alpha: 0.85, lw: 8, color: '#ff5be0' });
        }
      };

      const drawStarShape = (x, y, r, col) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (Math.PI * k) / 4;
          const rad = k % 2 === 0 ? r * 1.9 : r * 0.65;
          const px = x + Math.cos(a) * rad;
          const py = y + Math.sin(a) * rad;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      };

      const renderRevealCards = () => {
        if (phase === 'reveal') return;
        phase = 'reveal';
        orbWrap.hidden = true;
        skipBtn.hidden = true;
        revealWrap.hidden = false;
        revealGrid.className = 'gacha-reveal-grid' + (results.length === 1 ? ' single' : '');
        revealGrid.innerHTML = '';

        const titles = {
          common: 'SUMMON COMPLETE',
          rare: '✦ RARE SIGNAL ACQUIRED ✦',
          epic: '★ EPIC SUMMON UNLOCKED ★',
          legendary: '👑 LEGENDARY PRISM PULL!! 👑'
        };
        revealTitle.textContent = titles[best];

        const starStr = { common: '★', rare: '★★', epic: '★★★', legendary: '★★★★' };
        results.forEach((res, idx) => {
          const ch = CHARACTERS[res.charId];
          const sk = SKINS[res.skinId];
          const rarMeta = GC.rarities[sk.rarity] || { label: sk.rarity, color: '#fff' };
          const card = el('div', `gacha-holo-card rarity-${sk.rarity}`);
          card.style.animationDelay = `${idx * 0.085}s`;
          const starsEl = el('div', 'gacha-holo-stars', starStr[sk.rarity] || '★');
          starsEl.style.color = rarMeta.color;
          const url = window.FW2.Sprites.getSpriteUrl(res.charId);
          const img = document.createElement('img');
          img.className = 'gacha-holo-img';
          if (url) img.src = url;
          img.alt = `${sk.name} ${ch.name}`;
          img.style.filter = sk.filter || '';
          const badge = el('span', 'badge ' + (res.isNew ? 'green' : 'gold'), res.isNew ? 'NEW!' : `DUPE +${res.refund}T`);
          const nameEl = el('div', 'info-card-head', sk.name);
          nameEl.style.position = 'relative'; nameEl.style.zIndex = '1';
          const heroEl = el('div', 'info-meta', ch.name);
          heroEl.style.position = 'relative'; heroEl.style.zIndex = '1';
          const eqBtn = el('button', 'btn btn-small btn-ghost', state.equippedSkins[res.charId] === res.skinId ? 'Equipped' : 'Equip Now');
          eqBtn.type = 'button';
          eqBtn.style.position = 'relative'; eqBtn.style.zIndex = '1';
          eqBtn.disabled = state.equippedSkins[res.charId] === res.skinId;
          eqBtn.addEventListener('click', () => {
            state.equippedSkins[res.charId] = res.skinId;
            eqBtn.textContent = 'Equipped';
            eqBtn.disabled = true;
            window.FW2.Audio.sfx('confirm');
            this.toast(`Equipped ${sk.name} on ${ch.name}!`, 'gold');
            window.FW2.Game.autoSave();
          });
          card.append(starsEl, img, nameEl, heroEl, badge, eqBtn);
          revealGrid.appendChild(card);
        });

        again1.disabled = state.tokens < GC.singleCost;
        again10.disabled = state.tokens < GC.tenCost;
        again1.textContent = `Roll 1× (${GC.singleCost} T)`;
        again10.textContent = `Roll 10× (${GC.tenCost} T)`;
      };

      const triggerBurst = () => {
        if (phase !== 'charge') return;
        phase = 'burst';
        flash.classList.remove('boom');
        void flash.offsetWidth;
        flash.classList.add('boom');
        spawnExplosion();
        if (best === 'legendary') {
          window.FW2.Audio.sfx('crit');
          window.FW2.Audio.sfx('levelup');
          window.FW2.Audio.sfx('clock');
        } else if (best === 'epic') {
          window.FW2.Audio.sfx('levelup');
          window.FW2.Audio.sfx('gacha');
        } else {
          window.FW2.Audio.sfx('gacha');
        }
        this._gachaTimers.push(setTimeout(renderRevealCards, 460));
      };

      // Rising suspense audio + fake-out signal escalation
      window.FW2.Audio.sfx('warp');
      if (best === 'rare' || best === 'epic' || best === 'legendary') {
        this._gachaTimers.push(setTimeout(() => {
          if (phase !== 'charge') return;
          chargeLbl.textContent = best === 'legendary' ? '★ LEGENDARY SIGNAL!! ★' : best === 'epic' ? 'EPIC SIGNAL DETECTED!' : 'RARE SIGNAL!';
          window.FW2.Audio.sfx('buff');
        }, 520));
      }
      this._gachaTimers.push(setTimeout(triggerBurst, best === 'legendary' ? 1180 : 940));

      skipBtn.onclick = () => {
        this._gachaTimers.forEach(tm => clearTimeout(tm));
        this._gachaTimers = [];
        spawnExplosion();
        renderRevealCards();
      };
      again1.onclick = () => {
        this.stopGachaCinematic();
        ov.hidden = true;
        this.rollGacha(1, state);
      };
      again10.onclick = () => {
        this.stopGachaCinematic();
        ov.hidden = true;
        this.rollGacha(10, state);
      };
      closeBtn.onclick = () => {
        this.stopGachaCinematic();
        ov.hidden = true;
        this.openPartyDialog('gacha');
      };

      const loop = (now) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        t += dt;
        const w = canvas.width, h = canvas.height, cx = w / 2, cy = h / 2;
        ctx.clearRect(0, 0, w, h);

        // Twinkling cosmic background stars
        for (const s of stars) {
          const a = 0.25 + 0.65 * Math.abs(Math.sin(t * s.sp + s.tw));
          ctx.fillStyle = `rgba(255,255,255,${a})`;
          ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
        }

        // Rotating volumetric god-rays
        ctx.save();
        ctx.translate(cx, cy);
        const rayCount = best === 'legendary' ? 24 : 16;
        const maxR = Math.hypot(cx, cy) * 1.15;
        ctx.rotate(t * (phase === 'charge' ? 0.65 : 0.22));
        for (let i = 0; i < rayCount; i++) {
          ctx.rotate((Math.PI * 2) / rayCount);
          const col = best === 'legendary' ? pal.cols[i % pal.cols.length] : pal.accent;
          const grad = ctx.createLinearGradient(0, 0, maxR, 0);
          grad.addColorStop(0, col);
          grad.addColorStop(1, 'transparent');
          ctx.globalAlpha = phase === 'charge' ? 0.22 : (best === 'legendary' ? 0.16 : 0.08);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(maxR, -maxR * 0.055);
          ctx.lineTo(maxR, maxR * 0.055);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Spiraling energy comets during charge
        if (phase === 'charge') {
          for (const cm of comets) {
            cm.angle += cm.speed * dt;
            cm.radius = Math.max(12, cm.radius - cm.pull * dt);
            const x = cx + Math.cos(cm.angle) * cm.radius;
            const y = cy + Math.sin(cm.angle) * cm.radius;
            ctx.fillStyle = cm.color;
            ctx.shadowColor = cm.color;
            ctx.shadowBlur = 14;
            ctx.beginPath(); ctx.arc(x, y, cm.size, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0;
          }
        }

        // Shockwave rings
        for (let i = shockwaves.length - 1; i >= 0; i--) {
          const sw = shockwaves[i];
          sw.r += dt * 980;
          sw.alpha -= dt * 1.35;
          if (sw.alpha <= 0) { shockwaves.splice(i, 1); continue; }
          ctx.save();
          ctx.globalAlpha = sw.alpha;
          ctx.strokeStyle = sw.color;
          ctx.lineWidth = sw.lw * sw.alpha;
          ctx.beginPath(); ctx.arc(cx, cy, sw.r, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }

        // Explosive sparks / stars
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 0.96;
          p.vy = p.vy * 0.96 + 180 * dt;
          p.life -= dt;
          if (p.life <= 0) { particles.splice(i, 1); continue; }
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
          if (p.star) drawStarShape(p.x, p.y, p.r, p.color);
          else {
            ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }

        // Subtle ambient confetti rain on Legendary reveal
        if (phase === 'reveal' && (best === 'legendary' || best === 'epic') && Math.random() < (best === 'legendary' ? 0.55 : 0.22)) {
          particles.push({
            x: Math.random() * w, y: -10,
            vx: (Math.random() - 0.5) * 60, vy: 80 + Math.random() * 140,
            r: 2.5 + Math.random() * 3.5,
            color: pal.cols[Math.floor(Math.random() * pal.cols.length)],
            life: 3.2, maxLife: 3.2, star: Math.random() < 0.65
          });
        }

        this._gachaRAF = requestAnimationFrame(loop);
      };
      this._gachaRAF = requestAnimationFrame(loop);
    },

    // --- FULL-SCREEN "A NEW CHALLENGER HAS ARRIVED!" FLASHBANG ---
    triggerChallengerFlash(charId, onDone = null) {
      const ch = window.FW2.Data.CHARACTERS[charId];
      const ov = document.getElementById('challenger-flash');
      const img = document.getElementById('challenger-flash-img');
      const nameEl = document.getElementById('challenger-flash-name');
      if (!ov || !ch) { if (onDone) onDone(); return; }
      const url = window.FW2.Sprites.getSpriteUrl(charId);
      img.src = url || '';
      img.hidden = !url;
      nameEl.textContent = ch.name.toUpperCase();
      ov.hidden = false;
      window.FW2.Audio.sfx('airhorn');
      window.FW2.Audio.sfx('challenger');
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        ov.hidden = true;
        ov.onclick = null;
        if (onDone) onDone();
      };
      ov.onclick = finish;
      setTimeout(finish, 1850);
    },

    stopArcadeLoop() {
      if (this.arcadeRAF) { cancelAnimationFrame(this.arcadeRAF); this.arcadeRAF = null; }
      if (this._arcadeKeyFn) {
        window.removeEventListener('keydown', this._arcadeKeyFn);
        window.removeEventListener('keyup', this._arcadeKeyFn);
        this._arcadeKeyFn = null;
      }
    },

    showEnding(endingKey) {
      const end = window.FW2.Data.ENDINGS[endingKey];
      const state = window.FW2.Game.state;
      document.getElementById('ending-dialog-title').textContent = end.title;
      document.getElementById('ending-dialog-title').style.color = end.color;
      const c = document.getElementById('ending-content');
      c.innerHTML = '';
      end.paragraphs.forEach(p => {
        const para = el('p', '', p);
        c.appendChild(para);
      });
      const modeTag = state.difficulty === 'hard' ? ' · ★ HARD MODE' : '';
      const pct = Math.min(100, Math.round(
        ((state.clocks.length / 8) * 35) +
        ((state.unlockedChars.length / Object.keys(window.FW2.Data.CHARACTERS).length) * 25) +
        ((state.visitedMaps.length / window.FW2.Data.ZONE_ORDER.length) * 20) +
        ((state.logs.length / Object.keys(window.FW2.Data.MEMORY_LOGS).length) * 10) +
        (((state.claimedQuests || []).length / (window.FW2.Data.SIDE_QUESTS || []).length) * 10)
      ));
      const totalEndings = (window.FW2.Endings && window.FW2.Endings.ALL.length) || 50;
      const totalVariants = (window.FW2.Endings && window.FW2.Endings.TOTAL_VARIANTS) || 250;
      const varCount = (state.endingVariants || []).length;
      const diffDef = (window.FW2.Endings && window.FW2.Endings.DIFF_VARIANTS && window.FW2.Endings.DIFF_VARIANTS[state.difficulty || 'normal']);
      if (diffDef) {
        c.appendChild(el('p', 'badge gold', `Difficulty Variant: ${diffDef.label} — ${diffDef.epilogue}`));
      }
      c.appendChild(el('p', 'dialog-subtitle', `Completion: ${pct}%${modeTag} · Endings: ${state.endingsSeen.length}/${totalEndings} · Variants: ${varCount}/${totalVariants} · Clocks: ${state.clocks.length}/8 · Logs: ${state.logs.length}/${Object.keys(window.FW2.Data.MEMORY_LOGS).length} · Heroes: ${state.unlockedChars.length}/${Object.keys(window.FW2.Data.CHARACTERS).length}`));
      window.FW2.Audio.playMusic('ending');
      const dlg = document.getElementById('ending-dialog');
      if (!dlg.open) dlg.showModal();
    },

    // --- FISHING MINI-GAME ---
    openFishingDialog() {
      const state = window.FW2.Game.state;
      this.fishingState = {
        phase: 'idle',
        cursor: 0,
        dir: 1,
        speed: 1.05,
        targetStart: 0.42,
        targetWidth: 0.19,
        redZone: false,
        catches: state.fishCount || 0
      };
      this.updateFishingLabels();
      const dlg = document.getElementById('fishing-dialog');
      if (!dlg.open) dlg.showModal();
      this.startFishingLoop();
    },

    updateFishingLabels() {
      const s = window.FW2.Game.state;
      const hasPearl = (s.inventory.red_pearl || 0) > 0;
      document.getElementById('fishing-stats').textContent =
        `Catches: ${s.fishCount || 0} · Red Pearl: ${hasPearl ? '✓ Found!' : 'Not caught yet'} · Tokens: ${s.tokens} T`;
    },

    fishingAction() {
      const fs = this.fishingState;
      const btn = document.getElementById('fishing-action-btn');
      const status = document.getElementById('fishing-status');
      const state = window.FW2.Game.state;
      if (!fs) return;

      if (fs.phase === 'idle') {
        fs.phase = 'casting';
        fs.cursor = 0.05;
        fs.dir = 1;
        fs.redZone = (state.inventory.red_pearl || 0) === 0 && (state.fishCount >= 1 || Math.random() < 0.45);
        fs.targetWidth = fs.redZone ? 0.15 : 0.2;
        fs.targetStart = 0.2 + Math.random() * (0.6 - fs.targetWidth);
        fs.speed = fs.redZone ? 1.25 : 0.95;
        btn.textContent = 'Reel In!';
        status.textContent = fs.redZone ? 'Crimson glint!! Stop inside the RED zone!' : 'Stop the marker inside the glowing bar!';
        window.FW2.Audio.sfx('splash');
      } else {
        fs.phase = 'idle';
        btn.textContent = 'Cast Line';
        const hit = fs.cursor >= fs.targetStart && fs.cursor <= fs.targetStart + fs.targetWidth;
        if (hit) {
          state.fishCount = (state.fishCount || 0) + 1;
          if (fs.redZone && !(state.inventory.red_pearl > 0)) {
            state.inventory.red_pearl = 1;
            status.textContent = 'CAUGHT: RED PEARL!! Sub-Level 4 door awaits in the Deep Mine!';
            window.FW2.Audio.sfx('clock');
            this.toast('Caught the Red Pearl!', 'pink');
          } else {
            const roll = Math.random();
            if (roll < 0.55) {
              const t = 40 + Math.floor(Math.random() * 45);
              state.tokens += t;
              status.textContent = `Reeled in ${t} Faz Tokens!`;
              window.FW2.Audio.sfx('chest');
            } else {
              state.inventory.cupcake_box = (state.inventory.cupcake_box || 0) + 1;
              status.textContent = 'Reeled in a fresh Cupcake Box!';
              window.FW2.Audio.sfx('heal');
            }
          }
          window.FW2.Game.autoSave();
          this.updateHUD(state, window.FW2.Game.maps[state.currentMap]);
        } else {
          status.textContent = 'Missed! Cast again when ready.';
          window.FW2.Audio.sfx('cancel');
        }
        this.updateFishingLabels();
      }
    },

    startFishingLoop() {
      this.stopFishingLoop();
      const canvas = document.getElementById('fishing-canvas');
      const ctx = canvas.getContext('2d');
      let last = performance.now();

      const frame = (now) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const fs = this.fishingState;
        if (!fs) return;
        if (fs.phase === 'casting') {
          fs.cursor += fs.dir * fs.speed * dt;
          if (fs.cursor >= 1) { fs.cursor = 1; fs.dir = -1; }
          if (fs.cursor <= 0) { fs.cursor = 0; fs.dir = 1; }
        }
        // Render lake scene
        const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
        g.addColorStop(0, '#102847');
        g.addColorStop(0.55, '#19547d');
        g.addColorStop(1, fs.redZone ? '#6e192f' : '#103554');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Ripples
        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.ellipse(260, 108, 36 + i * 28 + Math.sin(now * 0.004 + i) * 6, 8 + i * 3, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Bobber
        const bobY = 104 + Math.sin(now * 0.006) * 4;
        ctx.strokeStyle = '#d9efff';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(260, 16); ctx.lineTo(260, bobY); ctx.stroke();
        ctx.fillStyle = fs.redZone ? '#ff3b5c' : '#ff6b6b';
        ctx.beginPath(); ctx.arc(260, bobY, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(260, bobY, 10, 0, Math.PI); ctx.fill();

        // Timing bar
        const bx = 50, by = 162, bw = 420, bh = 28;
        ctx.fillStyle = 'rgba(8, 12, 28, 0.88)';
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = fs.redZone ? '#ff3b5c' : '#5cf29b';
        ctx.fillRect(bx + fs.targetStart * bw, by + 3, fs.targetWidth * bw, bh - 6);
        ctx.strokeStyle = '#5be0ff';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, bw, bh);

        // Marker
        const mx = bx + fs.cursor * bw;
        ctx.fillStyle = '#ffd45c';
        ctx.fillRect(mx - 4, by - 5, 8, bh + 10);

        this.fishingRAF = requestAnimationFrame(frame);
      };
      this.fishingRAF = requestAnimationFrame(frame);
    },

    stopFishingLoop() {
      if (this.fishingRAF) { cancelAnimationFrame(this.fishingRAF); this.fishingRAF = null; }
    }
  };

  window.FW2.UI = UI;
})();
