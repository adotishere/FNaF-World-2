/* Authentic FNaF World–inspired Web Audio synth engine:
   Multi-voice chiptune/FM melodies, bouncy arcade SFX, and distinct move sounds */
(function () {
  window.FW2 = window.FW2 || {};

  const AudioEngine = {
    ctx: null,
    master: null,
    musicGain: null,
    sfxGain: null,
    muted: false,
    musicVolume: 0.44,
    currentTrack: null,
    seqTimer: null,
    step: 0,
    audioTracks: null,
    activeAudio: null,

    ensureHtmlAudio() {
      if (this.audioTracks) return;
      const mk = (src, loop, vol) => {
        try {
          const a = new Audio(src);
          a.loop = loop;
          a.volume = vol;
          a.preload = 'auto';
          a.addEventListener('error', () => { a._broken = true; });
          return a;
        } catch (_) {
          return null;
        }
      };
      this.audioTracks = {
        gameplay: mk('./sounds/gameplay%20music.m4a', true, this.musicVolume),
        boss: mk('./sounds/boss%20music.m4a', true, Math.min(1, this.musicVolume * 1.15)),
        airhorn: mk('./sounds/very%20loud%20airhorn.m4a', false, 1.0)
      };
      this.loadAirhornBuffer();
    },

    getTrackTargetVolume(key) {
      return key === 'boss' ? Math.min(1, this.musicVolume * 1.15) : this.musicVolume;
    },

    setMusicVolume(v) {
      const clamped = Math.max(0, Math.min(1, Number(v)));
      this.musicVolume = Number.isFinite(clamped) ? clamped : 0.44;
      if (this.musicGain && this.ctx) {
        this.musicGain.gain.setTargetAtTime(this.musicVolume * 0.62, this.ctx.currentTime, 0.02);
      }
      if (this.audioTracks) {
        if (this.audioTracks.gameplay) this.audioTracks.gameplay.volume = this.getTrackTargetVolume('gameplay');
        if (this.audioTracks.boss) this.audioTracks.boss.volume = this.getTrackTargetVolume('boss');
      }
      // NOTE: Intentionally does NOT change airhorn volume — airhorn stays MAX!
      try { localStorage.setItem('fw2_music_vol', String(this.musicVolume)); } catch (_) {}
      return this.musicVolume;
    },

    loadMusicVol() {
      try {
        const raw = localStorage.getItem('fw2_music_vol');
        if (raw !== null) {
          const n = Number(raw);
          if (Number.isFinite(n)) this.musicVolume = Math.max(0, Math.min(1, n));
        }
      } catch (_) {}
      return this.musicVolume;
    },

    loadAirhornBuffer() {
      if (this._airhornLoading || this.airhornBuffer) return;
      if (!this.ctx) this.init();
      if (!this.ctx || typeof fetch !== 'function') return;
      this._airhornLoading = true;
      fetch('./sounds/very%20loud%20airhorn.m4a')
        .then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('missing'))))
        .then(buf => this.ctx.decodeAudioData(buf))
        .then(decoded => { this.airhornBuffer = decoded; })
        .catch(() => {})
        .finally(() => { this._airhornLoading = false; });
    },

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.48;
      this.master.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicVolume * 0.62;
      this.musicGain.connect(this.master);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.72;
      this.sfxGain.connect(this.master);
    },

    setMuted(flag) {
      this.muted = !!flag;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.48, this.ctx.currentTime, 0.02);
      }
      if (this.activeAudio) {
        if (this.muted) {
          this.activeAudio.pause();
        } else {
          this.activeAudio.play().catch(() => {});
        }
      }
      try { localStorage.setItem('fw2_muted', this.muted ? '1' : '0'); } catch (_) {}
      return this.muted;
    },

    toggleMute() {
      return this.setMuted(!this.muted);
    },

    loadMutePref() {
      try { this.muted = localStorage.getItem('fw2_muted') === '1'; } catch (_) {}
      return this.muted;
    },

    tone(freq, dur, type = 'square', gainAmt = 0.22, dest = null, delay = 0, slideTo = null) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(36, freq), now);
      if (slideTo !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(36, slideTo), now + dur);
      }
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gainAmt, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(dest || this.sfxGain);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    },

    noise(dur, gainAmt = 0.16, delay = 0, freq = 1400) {
      if (!this.ctx || this.muted) return;
      const bufSize = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = freq;
      filter.Q.value = 1.4;
      const g = this.ctx.createGain();
      const now = this.ctx.currentTime + delay;
      g.gain.setValueAtTime(gainAmt, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.sfxGain);
      src.start(now);
      src.stop(now + dur + 0.02);
    },

    // Short, original arcade voice chirps. No speech playback or persistent audio.
    talk(speaker, chunk, syllable = 0) {
      if (this.muted || !/[\p{L}\p{N}]/u.test(chunk || '')) return;
      if (!this.ctx) this.init();
      if (!this.ctx || this.ctx.state === 'suspended') return;
      let hash = 0;
      for (const ch of String(speaker || 'Narrator')) hash = (Math.imul(hash, 31) + ch.charCodeAt(0)) >>> 0;
      const base = 155 + hash % 265;
      const pitch = base * (1 + ((syllable + hash) % 5 - 2) * 0.065);
      this.tone(pitch, 0.041, 'triangle', 0.085, null, 0, pitch * 0.92);
      this.tone(pitch * 2.02, 0.028, 'square', 0.025, null, 0.004);
    },
    sfx(name) {
      if (!this.ctx) this.init();
      if (!this.ctx || this.muted) return;
      switch (name) {
        case 'ui-click':
          this.tone(610, 0.034, 'triangle', 0.085, null, 0, 830);
          this.tone(1020, 0.022, 'sine', 0.035, null, 0.008);
          break;
        case 'select':
          this.tone(740, 0.045, 'square', 0.1, null, 0, 920);
          break;
        case 'confirm':
          this.tone(587, 0.06, 'triangle', 0.18, null, 0);
          this.tone(880, 0.11, 'square', 0.13, null, 0.048);
          break;
        case 'cancel':
          this.tone(360, 0.08, 'triangle', 0.16, null, 0, 195);
          break;
        case 'step':
          this.tone(130 + Math.random() * 30, 0.03, 'triangle', 0.06);
          break;
        case 'hit':
          this.noise(0.085, 0.24, 0, 950);
          this.tone(195, 0.1, 'sawtooth', 0.22, null, 0, 62);
          break;
        case 'crit':
          this.noise(0.13, 0.3, 0, 1800);
          this.tone(260, 0.08, 'sawtooth', 0.24, null, 0, 82);
          this.tone(784, 0.1, 'square', 0.18, null, 0.03, 1397);
          this.tone(1046, 0.14, 'triangle', 0.2, null, 0.08);
          break;
        case 'bite':
          this.noise(0.07, 0.28, 0, 680);
          this.tone(150, 0.09, 'sawtooth', 0.25, null, 0, 55);
          this.tone(210, 0.06, 'square', 0.16, null, 0.04, 70);
          break;
        case 'pizza':
          this.tone(420, 0.12, 'triangle', 0.16, null, 0, 840);
          this.tone(840, 0.09, 'sine', 0.14, null, 0.09, 320);
          break;
        case 'guitar':
          [330, 440, 554, 659].forEach((n, i) => {
            this.tone(n, 0.16, 'sawtooth', 0.09, null, i * 0.025);
          });
          break;
        case 'jumpscare':
          this.noise(0.18, 0.28, 0, 2200);
          this.tone(220, 0.18, 'sawtooth', 0.2, null, 0, 640);
          this.tone(480, 0.16, 'square', 0.16, null, 0.05, 160);
          break;
        case 'heal':
          [523, 659, 784, 1046].forEach((n, i) => {
            this.tone(n, 0.14, 'sine', 0.19, null, i * 0.055);
          });
          break;
        case 'buff':
          [392, 494, 587, 784].forEach((n, i) => {
            this.tone(n, 0.11, 'triangle', 0.18, null, i * 0.05);
          });
          break;
        case 'debuff':
          this.tone(440, 0.11, 'sawtooth', 0.14, null, 0, 185);
          this.tone(330, 0.16, 'sawtooth', 0.14, null, 0.08, 120);
          break;
        case 'coin':
          this.tone(988, 0.07, 'square', 0.14, null, 0);
          this.tone(1319, 0.18, 'square', 0.14, null, 0.06);
          break;
        case 'chest':
          [523, 659, 784, 1046].forEach((n, i) => {
            this.tone(n, i === 3 ? 0.3 : 0.09, 'square', 0.15, null, i * 0.08);
          });
          break;
        case 'warp':
          this.tone(330, 0.14, 'sine', 0.18, null, 0, 990);
          this.tone(660, 0.18, 'triangle', 0.16, null, 0.08, 1320);
          break;
        case 'challenger':
          [220, 277, 330, 440, 554].forEach((n, i) => {
            this.tone(n, 0.12, 'sawtooth', 0.17, null, i * 0.06);
          });
          this.noise(0.18, 0.2, 0.12, 1600);
          break;
        case 'victory':
          [523, 659, 784, 1046, 784, 1046].forEach((n, i) => {
            this.tone(n, i === 5 ? 0.42 : 0.11, 'square', 0.15, null, i * 0.09);
            this.tone(n * 0.5, i === 5 ? 0.42 : 0.11, 'triangle', 0.12, null, i * 0.09);
          });
          break;
        case 'defeat':
          [330, 294, 247, 196].forEach((n, i) => {
            this.tone(n, 0.26, 'sawtooth', 0.16, null, i * 0.16, n * 0.86);
          });
          break;
        case 'encounter':
          this.tone(240, 0.08, 'sawtooth', 0.2, null, 0, 680);
          this.tone(420, 0.12, 'square', 0.18, null, 0.06, 150);
          this.noise(0.09, 0.18, 0.05, 1900);
          break;
        case 'glitch':
          this.noise(0.08, 0.22, 0, 2400);
          this.tone(140 + Math.random() * 580, 0.06, 'square', 0.16);
          this.tone(90 + Math.random() * 440, 0.08, 'sawtooth', 0.14, null, 0.05);
          break;
        case 'beacon':
          this.tone(440, 0.12, 'triangle', 0.2, null, 0);
          this.tone(659, 0.12, 'triangle', 0.18, null, 0.06);
          this.tone(880, 0.22, 'sine', 0.2, null, 0.12);
          break;
        case 'splash':
          this.noise(0.16, 0.22, 0, 1100);
          this.tone(480, 0.14, 'sine', 0.16, null, 0, 210);
          break;
        case 'levelup':
          [587, 740, 880, 1175, 1480].forEach((n, i) => {
            this.tone(n, i === 4 ? 0.34 : 0.09, 'triangle', 0.2, null, i * 0.07);
          });
          break;
        case 'clock':
          [440, 554, 659, 880, 1108].forEach((n, i) => {
            this.tone(n, 0.26, 'triangle', 0.18, null, i * 0.1);
            this.tone(n * 0.5, 0.26, 'sine', 0.14, null, i * 0.1);
          });
          break;
        case 'swap':
          this.tone(523, 0.06, 'triangle', 0.16, null, 0, 784);
          this.tone(784, 0.09, 'square', 0.12, null, 0.05, 1046);
          break;
        case 'star':
          this.tone(880, 0.07, 'sine', 0.18, null, 0);
          this.tone(1319, 0.14, 'triangle', 0.16, null, 0.05);
          break;
        case 'wipe':
          this.noise(0.16, 0.22, 0, 1200);
          this.tone(520, 0.14, 'sawtooth', 0.14, null, 0, 110);
          break;
        case 'siren':
          this.tone(360, 0.14, 'sawtooth', 0.18, null, 0, 620);
          this.tone(620, 0.14, 'sawtooth', 0.18, null, 0.12, 360);
          break;
        case 'wasted':
          this.tone(145, 0.65, 'sawtooth', 0.24, null, 0, 52);
          this.tone(72, 1.15, 'triangle', 0.28, null, 0.08, 36);
          this.noise(0.55, 0.18, 0, 420);
          break;
        case 'airhorn': {
          this.ensureHtmlAudio();
          if (this.muted) break;
          // Briefly duck background music so the airhorn cuts right through
          if (this.activeAudio && !this.activeAudio.paused) {
            const trk = this.activeAudio;
            const trkKey = this.audioTracks && trk === this.audioTracks.boss ? 'boss' : 'gameplay';
            trk.volume = Math.min(this.getTrackTargetVolume(trkKey), 0.12);
            clearTimeout(this._duckTimer);
            this._duckTimer = setTimeout(() => {
              if (trk) trk.volume = this.getTrackTargetVolume(trkKey);
            }, 1600);
          }
          // Prefer Web Audio GainNode (4.5x boost!) + compressor straight to destination (bypasses 0.48 master)
          if (this.ctx && this.airhornBuffer) {
            try {
              const src = this.ctx.createBufferSource();
              src.buffer = this.airhornBuffer;
              const boost = this.ctx.createGain();
              boost.gain.value = 4.5;
              const comp = this.ctx.createDynamicsCompressor();
              comp.threshold.value = -3;
              comp.knee.value = 6;
              comp.ratio.value = 8;
              comp.attack.value = 0.002;
              comp.release.value = 0.12;
              src.connect(boost);
              boost.connect(comp);
              comp.connect(this.ctx.destination);
              src.start(0);
              break;
            } catch (_) {}
          }
          // Fallback before buffer finishes decoding: stack 3 max-volume HTMLAudio clones
          this.loadAirhornBuffer();
          const h = this.audioTracks && this.audioTracks.airhorn;
          if (h && !h._broken) {
            try {
              [0, 18, 36].forEach(delay => {
                setTimeout(() => {
                  const clone = h.cloneNode(true);
                  clone.volume = 1.0;
                  clone.play().catch(() => {});
                }, delay);
              });
              break;
            } catch (_) {}
          }
          // Synth fallback blasted directly to destination
          if (this.ctx) {
            [440, 554, 659].forEach(f => this.tone(f, 0.36, 'sawtooth', 0.9, this.ctx.destination, 0));
          }
          break;
        }
        case 'gacha':
          [523, 659, 784, 988, 1319].forEach((n, i) => {
            this.tone(n, i === 4 ? 0.36 : 0.09, 'triangle', 0.2, null, i * 0.06);
          });
          break;
      }
    },

    playMusic(track) {
      this.ensureHtmlAudio();
      const targetKey = track === 'boss' ? 'boss' : 'gameplay';
      const el = this.audioTracks && this.audioTracks[targetKey];
      if (el && !el._broken) {
        if (this.currentTrack === track && this.activeAudio === el && (!el.paused || this.muted)) return;
        // Stop chiptune synth & switch HTML audio track
        if (this.seqTimer) { clearInterval(this.seqTimer); this.seqTimer = null; }
        if (this.activeAudio && this.activeAudio !== el) {
          this.activeAudio.pause();
          try { this.activeAudio.currentTime = 0; } catch (_) {}
        }
        this.activeAudio = el;
        this.currentTrack = track;
        this._pendingTrack = null;
        if (!this.muted) {
          const p = el.play();
          if (p && p.catch) {
            p.catch((err) => {
              // If blocked by autoplay policy, wait for first user gesture instead of overriding with chiptune synth!
              if (err && err.name === 'NotAllowedError') {
                this._pendingTrack = track;
                return;
              }
              // Only fall back to chiptune synth if the .m4a actually failed to load/decode
              if (this.activeAudio === el && el.paused) this.startSynthMusic(track);
            });
          }
        }
        return;
      }
      this.startSynthMusic(track);
    },

    unlockOnGesture() {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this._pendingTrack && !this.muted) {
        const t = this._pendingTrack;
        this._pendingTrack = null;
        this.playMusic(t);
      } else if (this.activeAudio && !this.activeAudio._broken && this.activeAudio.paused && this.currentTrack && !this.muted) {
        if (this.seqTimer) { clearInterval(this.seqTimer); this.seqTimer = null; }
        this.activeAudio.play().catch(() => {});
      }
    },

    startSynthMusic(track) {
      if (this.currentTrack === track && this.seqTimer) return;
      this.currentTrack = track;
      if (this.seqTimer) {
        clearInterval(this.seqTimer);
        this.seqTimer = null;
      }
      this.step = 0;

      const tracks = {
        title: {
          bpm: 118, wave: 'triangle', arpWave: 'sine',
          lead: [523, 0, 659, 784, 659, 0, 587, 523, 440, 0, 523, 659, 587, 0, 494, 0],
          arp:  [262, 330, 392, 330, 262, 330, 392, 330, 220, 262, 330, 262, 247, 294, 392, 294],
          bass: [131, 0, 196, 0, 131, 0, 196, 0, 110, 0, 165, 0, 123, 0, 196, 0]
        },
        hills: {
          bpm: 132, wave: 'triangle', arpWave: 'square',
          lead: [523, 659, 784, 0, 659, 587, 523, 0, 587, 698, 880, 0, 784, 659, 587, 0],
          arp:  [262, 330, 392, 523, 262, 330, 392, 330, 294, 349, 440, 587, 247, 392, 494, 392],
          bass: [131, 0, 196, 0, 131, 0, 196, 0, 147, 0, 220, 0, 123, 0, 196, 0]
        },
        woods: {
          bpm: 110, wave: 'sine', arpWave: 'triangle',
          lead: [330, 0, 392, 440, 392, 0, 330, 294, 262, 0, 330, 294, 247, 0, 220, 0],
          arp:  [165, 220, 262, 220, 165, 220, 262, 220, 147, 196, 247, 196, 131, 165, 220, 165],
          bass: [110, 0, 165, 0, 110, 0, 165, 0, 98, 0, 147, 0, 110, 0, 165, 0]
        },
        lake: {
          bpm: 100, wave: 'sine', arpWave: 'sine',
          lead: [440, 0, 523, 659, 587, 0, 523, 0, 392, 0, 440, 523, 494, 0, 440, 0],
          arp:  [220, 262, 330, 440, 262, 330, 392, 523, 196, 247, 294, 392, 220, 262, 330, 392],
          bass: [110, 0, 165, 0, 131, 0, 196, 0, 98, 0, 147, 0, 110, 0, 165, 0]
        },
        circus: {
          bpm: 146, wave: 'square', arpWave: 'triangle',
          lead: [523, 494, 523, 659, 587, 523, 494, 0, 587, 554, 587, 784, 659, 587, 523, 0],
          arp:  [262, 330, 392, 330, 294, 349, 440, 349, 247, 392, 494, 392, 262, 330, 392, 330],
          bass: [131, 196, 131, 196, 147, 220, 147, 220, 123, 196, 123, 196, 131, 196, 131, 196]
        },
        battle: {
          bpm: 162, wave: 'square', arpWave: 'sawtooth',
          lead: [440, 440, 523, 440, 659, 0, 587, 523, 392, 392, 494, 392, 587, 523, 494, 0],
          arp:  [220, 330, 440, 330, 220, 330, 440, 330, 196, 294, 392, 294, 247, 330, 494, 330],
          bass: [110, 110, 110, 110, 131, 131, 131, 131, 98, 98, 98, 98, 123, 123, 110, 110]
        },
        boss: {
          bpm: 174, wave: 'sawtooth', arpWave: 'square',
          lead: [294, 311, 294, 440, 415, 392, 349, 0, 294, 311, 349, 523, 494, 440, 392, 0],
          arp:  [147, 220, 294, 220, 156, 233, 311, 233, 175, 262, 349, 262, 165, 247, 330, 247],
          bass: [73, 73, 110, 73, 78, 78, 117, 78, 87, 87, 131, 87, 82, 82, 123, 82]
        },
        flipside: {
          bpm: 136, wave: 'square', arpWave: 'sine',
          lead: [311, 0, 294, 370, 0, 311, 247, 0, 277, 0, 247, 330, 0, 233, 220, 0],
          arp:  [156, 233, 147, 220, 156, 233, 123, 185, 139, 208, 123, 185, 117, 175, 110, 165],
          bass: [78, 0, 78, 0, 69, 0, 73, 0, 62, 0, 62, 0, 58, 0, 73, 0]
        },
        ending: {
          bpm: 96, wave: 'triangle', arpWave: 'sine',
          lead: [523, 0, 659, 784, 659, 0, 880, 784, 698, 0, 659, 523, 587, 0, 523, 0],
          arp:  [262, 330, 392, 523, 220, 262, 330, 440, 175, 220, 262, 349, 196, 247, 294, 392],
          bass: [131, 0, 196, 0, 175, 0, 220, 0, 175, 0, 196, 0, 147, 0, 131, 0]
        }
      };

      const t = tracks[track] || tracks.hills;
      const stepMs = Math.round((60000 / t.bpm) / 2);

      this.seqTimer = setInterval(() => {
        if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
        const i = this.step % t.lead.length;
        const ln = t.lead[i];
        const an = t.arp ? t.arp[i] : 0;
        const bn = t.bass[i];
        if (ln) this.tone(ln, stepMs * 0.0009, t.wave, t.wave === 'sawtooth' ? 0.068 : 0.11, this.musicGain);
        if (an) this.tone(an, stepMs * 0.00065, t.arpWave, t.arpWave === 'square' ? 0.032 : 0.052, this.musicGain);
        if (bn) this.tone(bn, stepMs * 0.00095, 'triangle', 0.14, this.musicGain);
        this.step++;
      }, stepMs);
    },

    stopMusic() {
      if (this.seqTimer) {
        clearInterval(this.seqTimer);
        this.seqTimer = null;
      }
      if (this.activeAudio) {
        this.activeAudio.pause();
      }
      if (this.audioTracks) {
        if (this.audioTracks.gameplay) this.audioTracks.gameplay.pause();
        if (this.audioTracks.boss) this.audioTracks.boss.pause();
      }
      this.currentTrack = null;
    }
  };

  AudioEngine.loadMutePref();
  AudioEngine.loadMusicVol();
  // Auto-unlock local .m4a music & Web Audio on the very first click or keypress
  const _unlockOnce = () => AudioEngine.unlockOnGesture();
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('pointerdown', _unlockOnce, { passive: true });
    window.addEventListener('keydown', _unlockOnce, { passive: true });
  }
  window.FW2.Audio = AudioEngine;
})();

