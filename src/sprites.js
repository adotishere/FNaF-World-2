/* AI Art Sprite Loader + FNaF World bouncy animation & fallback procedural renderer */
(function () {
  window.FW2 = window.FW2 || {};

  // Preload all 51 transparent PNG sprites from assets/sprites/ + 12 painted biome backdrops
  const SPRITE_IDS = [
    'god', 'freddy', 'bonnie', 'chica', 'foxy',
    'toy_freddy', 'toy_bonnie', 'toy_chica', 'mangle',
    'withered_bonnie', 'withered_foxy', 'puppet', 'balloon_boy',
    'springtrap', 'golden_freddy', 'phantom_freddy', 'phantom_mangle',
    'nightmare_freddy', 'nightmare_bonnie', 'nightmare_fredbear', 'nightmare',
    'circus_baby', 'funtime_foxy', 'ennard', 'shadow_bonnie',
    'fredbear', 'lolbit', 'deedee', 'omc',
    'boss_hopper', 'boss_timber', 'boss_frost', 'boss_malware',
    'boss_nullbear', 'boss_redbear', 'boss_buba',
    'gear_rat', 'mechrab', 'quarry_crab', 'chopper_bot', 'snow_cone',
    'lily_frog', 'ballboy', 'gold_endo', 'mine_endo', 'tomb_ghost',
    'red_shade', 'sub_bug', 'pixel_wisp', 'boss_mad_endo', 'boss_dread', 'boss_pork',
    'jack_o_bonnie', 'nightmarionne', 'grim_foxy', 'boss_jackoking',
    'santa_freddy', 'frost_bonnie', 'elf_chica', 'boss_krampus'
  ];

  const ALIAS = {
    boss_yeti: 'boss_frost',
    boss_pearl: 'quarry_crab',
    boss_cog: 'boss_mad_endo',
    boss_warden: 'tomb_ghost',
    boss_auto: 'chopper_bot',
    boss_geist: 'boss_malware'
  };

  const BG_IDS = ['hills', 'woods', 'dusting', 'lake', 'redlake', 'funhouse', 'circus', 'yard', 'mine', 'subtunnel', 'flipside', 'geist', 'halloween', 'christmas'];
  const BG_CACHE = {};
  const BG_READY = {};

  BG_IDS.forEach(id => {
    const img = new Image();
    img.onload = () => { BG_READY[id] = true; };
    img.onerror = () => { img.onerror = null; img.src = `assets/bg/${id}.jpg`; };
    img.src = `assets/battle-backgrounds/${id}.jpg`;
    BG_CACHE[id] = img;
  });

  const PROP_IDS = [
    'chest', 'chest_open', 'terminal', 'terminal_done', 'arcade', 'fountain',
    'glitch_tree', 'clocktower', 'portal_core', 'portal_secret', 'pumpkin', 'xmas_tree',
    'bush_hills', 'bush_woods', 'bush_lake', 'rock_snow', 'rock_dark', 'rock_mine', 'rock_halloween', 'rock_christmas'
  ];
  const PROP_CACHE = {};
  const PROP_READY = {};
  let propRevision = 0;

  PROP_IDS.forEach(id => {
    const img = new Image();
    img.onload = () => { PROP_READY[id] = true; propRevision++; };
    img.onerror = () => { img.onerror = null; img.src = `assets/tiles/${id}.png`; };
    img.src = `assets/scenery/${id}.png`;
    PROP_CACHE[id] = img;
  });

  function drawProp(ctx, id, x, y, w, h) {
    if (PROP_READY[id] && PROP_CACHE[id].complete && PROP_CACHE[id].naturalWidth > 0) {
      const img = PROP_CACHE[id];
      const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
      ctx.drawImage(img, x - dw / 2, y - dh / 2, dw, dh);
      return true;
    }
    return false;
  }

  function drawBackdrop(ctx, biome, w, h) {
    const key = BG_READY[biome] ? biome : (BG_READY.hills ? 'hills' : null);
    if (key && BG_CACHE[key].complete && BG_CACHE[key].naturalWidth > 0) {
      ctx.drawImage(BG_CACHE[key], 0, 0, w, h);
      return true;
    }
    return false;
  }

  const IMG_CACHE = {};
  const READY = {};

  const ENEMY_IDS = new Set(Object.keys(window.FW2.Data.ENEMIES));
  const ALL_SPRITE_IDS = new Set([...SPRITE_IDS, ...ENEMY_IDS]);
  ALL_SPRITE_IDS.forEach(id => {
    const img = new Image();
    img.onload = () => { READY[id] = true; };
    const fallback = `assets/sprites/${ALIAS[id] || id}.png`;
    img.onerror = () => {
      if (ENEMY_IDS.has(id) && img._assetPath !== fallback) {
        img._assetPath = fallback; img.src = fallback;
      } else READY[id] = false;
    };
    img._assetPath = ENEMY_IDS.has(id) ? `assets/enemies/${id}.png` : fallback;
    img.src = img._assetPath;
    IMG_CACHE[id] = img;
  });

  function resolveId(id) {
    return IMG_CACHE[id] ? id : (ALIAS[id] || id);
  }

  function hasArt(id) {
    const rid = resolveId(id);
    return !!(READY[rid] && IMG_CACHE[rid] && IMG_CACHE[rid].complete && IMG_CACHE[rid].naturalWidth > 0);
  }

  function drawShadow(ctx, x, y, rx, ry) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.closePath();
  }

  function getSkinInfo(id, stateOverride = null) {
    const st = stateOverride || (window.FW2.Game && window.FW2.Game.state);
    if (!st || !st.equippedSkins) return null;
    const skinId = st.equippedSkins[id];
    if (!skinId || !window.FW2.Data || !window.FW2.Data.SKINS) return null;
    return window.FW2.Data.SKINS[skinId] || null;
  }

  function getSkinCssFilter(id, time = 0, stateOverride = null) {
    const sk = getSkinInfo(id, stateOverride);
    if (!sk) return '';
    if (sk.animatedHue) {
      const deg = Math.round((time * 120) % 360);
      return `${sk.filter} hue-rotate(${deg}deg)`;
    }
    return sk.filter || '';
  }

  // Generated material art is composited with the supplied hero sprite, then
  // cached. This gives every hero a distinct textured variant without 450 downloads.
  const MATERIALS = {};
  const skinCache = new Map(), MAX_SKIN_CACHE = 72;
  Object.keys(window.FW2.Data.SKINS || {}).forEach(id => {
    const img = new Image(); img.src = `assets/skin-materials/${id}.jpg`; MATERIALS[id] = img;
  });
  function ready(img) { return !!(img && img.complete && img.naturalWidth > 0); }
  function getSkinSprite(id, skinId) {
    const base = IMG_CACHE[resolveId(id)], material = MATERIALS[skinId];
    const skin = window.FW2.Data.SKINS[skinId];
    if (!skin || !ready(base) || !ready(material)) return null;
    const key = id+'__'+skinId;
    if (skinCache.has(key)) {
      const item = skinCache.get(key); skinCache.delete(key); skinCache.set(key,item); return item;
    }
    const canvas = document.createElement('canvas'); canvas.width=canvas.height=192;
    const c=canvas.getContext('2d'), size=192;
    c.filter=skin.filter||'none';c.drawImage(base,0,0,size,size);c.filter='none';
    c.globalCompositeOperation='source-atop';
    c.globalAlpha=skin.rarity==='legendary'?0.70:skin.rarity==='epic'?0.64:0.56;
    c.drawImage(material,0,0,size,size);
    // Recover facial details and original shading above the new material.
    c.globalCompositeOperation='multiply';c.globalAlpha=0.32;c.filter='grayscale(1) contrast(0.85) brightness(1.25)';
    c.drawImage(base,0,0,size,size);
    c.globalCompositeOperation='destination-in';c.globalAlpha=1;c.filter='none';
    c.drawImage(base,0,0,size,size);
    c.globalCompositeOperation='source-over';
    skinCache.set(key,canvas);
    if(skinCache.size>MAX_SKIN_CACHE)skinCache.delete(skinCache.keys().next().value);
    return canvas;
  }
  function createSkinPreview(id, skinId, className='', label='') {
    const c=document.createElement('canvas');c.width=c.height=192;c.className=className;
    c.setAttribute('role','img');c.setAttribute('aria-label',label||id);
    const base=IMG_CACHE[resolveId(id)],texture=MATERIALS[skinId];
    const render=()=>{
      const ctx=c.getContext('2d');ctx.clearRect(0,0,192,192);
      const skin=getSkinSprite(id,skinId);
      if(skin)ctx.drawImage(skin,0,0,192,192);
      else if(ready(base)){
        ctx.filter=window.FW2.Data.SKINS[skinId]?.filter||'none';
        ctx.drawImage(base,0,0,192,192);ctx.filter='none';
      }
    };
    render();
    if(!ready(base))base?.addEventListener?.('load',render,{once:true});
    if(!ready(texture))texture?.addEventListener?.('load',render,{once:true});
    return c;
  }

  function drawAiSprite(ctx, id, x, y, drawSize, opts = {}) {
    const baseImg = IMG_CACHE[resolveId(id)];
    const t = opts.time || 0;
    const facing = opts.facing || 1;
    const bounce = Math.sin(t * 5.2);
    const bob = opts.bob !== undefined ? opts.bob : bounce * (opts.boss ? 5 : 2.6);
    const squashX = 1 + bounce * 0.032;
    const squashY = 1 - bounce * 0.032;
    const flash = opts.flash || 0;
    const skin = !opts.boss ? getSkinInfo(id) : null;
    const textured = skin ? getSkinSprite(id, skin.id) : null;
    const img = textured || baseImg;
    const skinFilter = textured ? (skin.animatedHue ? `hue-rotate(${Math.round(t*120)%360}deg)` : '') : (!opts.boss ? getSkinCssFilter(id, t) : '');

    ctx.save();
    ctx.translate(x, y);
    if (!opts.noShadow) {
      drawShadow(ctx, 0, drawSize * 0.44, drawSize * 0.28, drawSize * 0.085);
    }
    ctx.translate(0, bob);

    const glowCol = opts.glow || (skin && skin.glow);
    if (glowCol) {
      ctx.save();
      ctx.fillStyle = glowCol;
      ctx.globalAlpha = 0.24 + Math.sin(t * 6) * 0.08;
      ctx.beginPath();
      ctx.arc(0, 0, drawSize * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.scale(facing * squashX, squashY);

    if (opts.phase2) {
      ctx.filter = 'brightness(1.22) contrast(1.25) drop-shadow(0 0 12px #ff3b6b)';
    } else if (flash > 0.2) {
      ctx.filter = `brightness(${1 + flash * 1.9}) saturate(${Math.max(0.15, 1 - flash)})`;
    } else if (skinFilter) {
      ctx.filter = skinFilter;
    }

    ctx.drawImage(img, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
    ctx.filter = 'none';

    // Subtle glitch bar animation for corrupted Flipside bosses
    if ((id === 'boss_nullbear' || id === 'boss_malware' || id === 'shadow_bonnie') && Math.sin(t * 14) > 0.62) {
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = id === 'boss_nullbear' ? '#ff3b6b' : '#5be0ff';
      ctx.fillRect(-drawSize * 0.34, Math.sin(t * 27) * drawSize * 0.22, drawSize * 0.68, 3);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  function drawHero(ctx, id, x, y, size = 34, opts = {}) {
    if (hasArt(id)) {
      // Scale AI art generously so characters look rich & expressive like FNaF World!
      const drawSize = size * 1.62;
      drawAiSprite(ctx, id, x, y - drawSize * 0.08, drawSize, opts);
      return;
    }

    // Fallback shape renderer (only used briefly before PNG loads or if missing)
    const { CHARACTERS } = window.FW2.Data;
    const ch = CHARACTERS[id] || { body: '#9e6232', belly: '#d8a674', accent: '#222', eye: '#5be0ff' };
    const s = size / 34;
    ctx.save();
    ctx.translate(x, y + Math.sin((opts.time || 0) * 5) * 2);
    if (!opts.noShadow) drawShadow(ctx, 0, 14 * s, 12 * s, 4 * s);
    ctx.scale((opts.facing || 1) * s, s);
    ctx.fillStyle = ch.body;
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 1.6;
    roundRect(ctx, -10, -2, 20, 14, 6); ctx.fill(); ctx.stroke();
    roundRect(ctx, -12, -20, 24, 19, 9); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ch.belly;
    ctx.beginPath(); ctx.ellipse(0, 5, 6, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-4.5, -12, 3, 0, Math.PI * 2); ctx.arc(4.5, -12, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ch.eye;
    ctx.beginPath(); ctx.arc(-4.2, -12, 1.5, 0, Math.PI * 2); ctx.arc(4.8, -12, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawEnemy(ctx, enemy, x, y, size = 48, opts = {}) {
    if (enemy && hasArt(enemy.id)) {
      const drawSize = size * (enemy.boss ? 2.15 : 1.75);
      drawAiSprite(ctx, enemy.id, x, y - drawSize * 0.04, drawSize, { ...opts, boss: !!enemy.boss });
      return;
    }

    const t = opts.time || 0;
    const bounce = Math.sin(t * 4.2 + x * 0.04);
    const bob = bounce * (enemy.boss ? 5 : 3.5);
    const s = (size / 48) * (enemy.boss ? 1.38 : 1);
    const flash = opts.flash || 0;
    const phase2 = opts.phase2 || false;
    const col = phase2 ? '#ff3b6b' : (enemy.color || '#9d63ff');

    ctx.save();
    ctx.translate(x, y + bob);
    drawShadow(ctx, 0, 22 * s - bob * 0.5, 19 * s, 6 * s);
    ctx.scale(s * (1 + bounce * 0.04), s * (1 - bounce * 0.04));
    ctx.strokeStyle = '#0d0c18';
    ctx.lineWidth = 2;

    if (enemy.boss) {
      ctx.save();
      ctx.globalAlpha = phase2 ? 0.45 : 0.22;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(0, -2, 28 + Math.sin(t * 6) * 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    if (enemy.style === 'endo') {
      // Glossy metallic Endoskeleton inspired by Mad Endo / Gold Endo
      ctx.fillStyle = col;
      roundRect(ctx, -14, -20, 28, 34, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#181a28';
      roundRect(ctx, -10, -15, 20, 11, 4); ctx.fill();
      ctx.fillStyle = enemy.id === 'gold_endo' ? '#fff7a8' : '#ff4f79';
      ctx.beginPath(); ctx.arc(-5, -9.5, 3, 0, Math.PI * 2); ctx.arc(5, -9.5, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d9e3f0';
      for (let i = -8; i <= 6; i += 4) ctx.fillRect(i, 4, 2.4, 5);
    } else if (enemy.style === 'clown' || enemy.style === 'boss_pork') {
      ctx.fillStyle = col;
      roundRect(ctx, -15, -10, 30, 26, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd45c';
      ctx.beginPath(); ctx.moveTo(-12, -16); ctx.lineTo(0, -32); ctx.lineTo(12, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff0f6';
      roundRect(ctx, -16, -20, 32, 21, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff3b6b';
      ctx.beginPath(); ctx.arc(0, -8, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1a1026';
      ctx.beginPath(); ctx.arc(-6.5, -12, 2.8, 0, Math.PI * 2); ctx.arc(6.5, -12, 2.8, 0, Math.PI * 2); ctx.fill();
    } else if (enemy.style === 'cone') {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(-15, 14); ctx.lineTo(-10, -16); ctx.lineTo(10, -16); ctx.lineTo(15, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e6fbff';
      ctx.beginPath(); ctx.arc(0, -16, 12, Math.PI, 0); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0c233a';
      ctx.beginPath(); ctx.arc(-4.5, -9, 2.6, 0, Math.PI * 2); ctx.arc(4.5, -9, 2.6, 0, Math.PI * 2); ctx.fill();
    } else if (enemy.style === 'ghost' || enemy.style === 'glitch') {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(0, -6, 15, Math.PI, 0); ctx.lineTo(15, 14); ctx.lineTo(8, 8); ctx.lineTo(0, 15); ctx.lineTo(-8, 8); ctx.lineTo(-15, 14); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-5.5, -7, 3.2, 0, Math.PI * 2); ctx.arc(5.5, -7, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#140c24';
      ctx.beginPath(); ctx.arc(-5.5, -7, 1.6, 0, Math.PI * 2); ctx.arc(5.5, -7, 1.6, 0, Math.PI * 2); ctx.fill();
    } else if (enemy.style === 'crab') {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(0, 0, 16, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-18, -6, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(18, -6, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-5, -8, 3.6, 0, Math.PI * 2); ctx.arc(5, -8, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath(); ctx.arc(-5, -8, 1.8, 0, Math.PI * 2); ctx.arc(5, -8, 1.8, 0, Math.PI * 2); ctx.fill();
    } else {
      // Rat / Bot / Frog
      ctx.fillStyle = col;
      roundRect(ctx, -15, -15, 30, 30, 11); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath(); ctx.ellipse(0, 4, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(-12, -16, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(12, -16, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-5.5, -5, 3.6, 0, Math.PI * 2); ctx.arc(5.5, -5, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = enemy.boss ? '#ff1f4c' : '#1b1429';
      ctx.beginPath(); ctx.arc(-5.5, -5, 1.8, 0, Math.PI * 2); ctx.arc(5.5, -5, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0d0c18'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(-2, -8); ctx.moveTo(10, -10); ctx.lineTo(2, -8); ctx.stroke();
    }

    if (flash > 0) {
      ctx.globalAlpha = Math.min(0.85, flash);
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawByte(ctx, byte, x, y, t) {
    const bob = Math.sin(t * 6.5 + x) * 5;
    ctx.save();
    ctx.translate(x, y + bob);
    // Authentic FNaF World glowing winged/orb byte style
    ctx.fillStyle = byte.color;
    ctx.shadowColor = byte.color;
    ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(-10, -2, 6, 3.5, -0.4, 0, Math.PI * 2); ctx.ellipse(10, -2, 6, 3.5, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#0f1326';
    ctx.beginPath(); ctx.arc(-3, -1, 1.8, 0, Math.PI * 2); ctx.arc(3, -1, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawPortrait(canvas, spriteId) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!spriteId) return;
    if (hasArt(spriteId)) {
      const skin = getSkinInfo(spriteId);
      const textured = skin && getSkinSprite(spriteId, skin.id);
      const f = textured ? '' : getSkinCssFilter(spriteId, 0);
      if (f) ctx.filter = f;
      ctx.drawImage(textured || IMG_CACHE[resolveId(spriteId)], 2, 2, canvas.width - 4, canvas.height - 4);
      ctx.filter = 'none';
    } else if (window.FW2.Data.ENEMIES[spriteId]) {
      drawEnemy(ctx, window.FW2.Data.ENEMIES[spriteId], canvas.width / 2, canvas.height / 2 + 6, 46, { time: 0.4 });
    } else {
      drawHero(ctx, spriteId, canvas.width / 2, canvas.height / 2 + 12, 52, { time: 0.2, noShadow: true });
    }
  }

  function getSpriteUrl(id) {
    const rid = resolveId(id);
    return hasArt(rid) ? IMG_CACHE[rid]._assetPath : null;
  }

  window.FW2.Sprites = {
    drawHero,
    drawEnemy,
    drawByte,
    drawPortrait,
    drawShadow,
    drawBackdrop,
    drawProp,
    getPropRevision: () => propRevision,
    hasArt,
    getSpriteUrl,
    getSkinInfo,
    getSkinCssFilter,
    getSkinSprite,
    getSkinMaterial: id => ready(MATERIALS[id]) ? MATERIALS[id] : null,
    createSkinPreview
  };
})();

