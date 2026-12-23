// Browser adapter. Identical reference implementation keeps the original game
// playable before the optional Rust build; a compiled build is used synchronously.
(function () {
  'use strict';
  const FW = window.FW2 = window.FW2 || {};
  let wasm = null, output = null, gridView = null;
  try {
    if (window.FW2_WASM_BASE64) {
      const bytes = Uint8Array.from(atob(window.FW2_WASM_BASE64), c => c.charCodeAt(0));
      const ex = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
      if (ex.engine_version() !== 1) throw new Error('Incompatible engine ABI');
      wasm = ex;
      output = new Float64Array(ex.memory.buffer, ex.output_ptr(), 8);
      gridView = new Uint8Array(ex.memory.buffer, ex.grid_ptr(), 360);
    }
  } catch (err) { console.warn('Rust engine unavailable; using reference simulation.', err); wasm = null; }
  const bits = (...values) => values.reduce((n, v, i) => n | (!!v << i), 0);
  const bit = (f, n) => !!(f & (1 << n));
  const factor = (f,n,v) => bit(f,n) ? v : 1;
  const bonus = (f,n,v) => bit(f,n) ? v : 0;
  const grids = new WeakMap();
  let activeGrid = null;
  function getGrid(map) {
    let g = grids.get(map);
    if (!g) {
      g = Uint8Array.from(map.grid.flat(), c => c === 'T' || c === 'R' || c === 'W' ? 1 : 0);
      grids.set(map, g);
    }
    if (wasm && g !== activeGrid) { gridView.set(g); activeGrid = g; }
    return g;
  }
  function solid(g,x,y) {
    x = Math.floor(x); y = Math.floor(y);
    return !Number.isFinite(x+y) || x < 0 || x >= 24 || y < 0 || y >= 15 || !!g[y*24+x];
  }
  const xpNeeded = level => 120 + (level-1)*95;
  const Engine = {
    backend: wasm ? 'rust-wasm' : 'js-reference',
    bits,
    solid(map,x,y) {
      const g = getGrid(map); return wasm ? !!wasm.world_solid(x,y) : solid(g,x,y);
    },
    move(map,p,dx,dy,dt,sprint) {
      const g = getGrid(map);
      if (wasm) {
        wasm.world_move(p.x,p.y,dx,dy,dt,+!!sprint,p.facing);
        p.x=output[0]; p.y=output[1]; p.facing=output[2]; return;
      }
      const len = Math.hypot(dx,dy);
      if (!len) return;
      dx/=len; dy/=len;
      const speed = sprint ? 9.4 : 5.4;
      if(dx < -0.1) p.facing=-1; else if(dx > 0.1) p.facing=1;
      const nx=p.x+dx*speed*dt, ny=p.y+dy*speed*dt;
      if(!solid(g,nx,p.y)) p.x=nx;
      if(!solid(g,p.x,ny)) p.y=ny;
    },
    patrol(p,e,dt) {
      const {speed,ax,bx}=e.patrol;
      if(wasm) { wasm.patrol_step(p.x,p.dir,speed,dt,ax,bx); p.x=output[0]; p.dir=output[1]; return; }
      p.x+=p.dir*speed*dt;
      if(p.x>bx+0.5){p.x=bx+0.5;p.dir=-1;}
      if(p.x<ax+0.5){p.x=ax+0.5;p.dir=1;}
    },
    near(x,y,tx,ty,r) {
      if(wasm) return !!wasm.near(x,y,tx,ty,r);
      const dx=x-tx,dy=y-ty; return dx*dx+dy*dy<r*r;
    },
    xpNeeded(level) { return wasm ? wasm.xp_needed(level) : xpNeeded(level); },
    awardXp(r,amount) {
      const before=r.level;
      if(wasm){wasm.award_xp(r.level,r.xp,amount);r.level=output[0];r.xp=output[1];}
      else{r.xp+=amount;while(r.xp>=xpNeeded(r.level)){r.xp-=xpNeeded(r.level);r.level++;}}
      return r.level!==before;
    },
    charStats(base,level,flags) {
      if(wasm) {wasm.char_stats(base.hp,base.atk,base.def,base.spd,level,flags);return {maxHp:output[0],atk:output[1],def:output[2],spd:output[3]};}
      const growth=1+(level-1)*0.16, all=factor(flags,0,1.12);
      const hm=(1+bonus(flags,1,0.12)+bonus(flags,2,0.2))*all;
      const am=(1+bonus(flags,3,0.1)+bonus(flags,4,0.2))*all;
      const dm=(1+bonus(flags,5,0.12))*all;
      const sm=(1+bonus(flags,6,0.12))*all*factor(flags,7,1.1);
      return {maxHp:Math.round(base.hp*growth*hm),atk:Math.round(base.atk*growth*am),def:Math.round(base.def*growth*dm),spd:Math.round(base.spd*(1+(level-1)*0.05)*sm)};
    },
    enemyStats(e,hard,boss) {
      const def=e.def||10, spd=e.spd||15;
      if(wasm){wasm.enemy_stats(e.hp,e.atk,def,spd,+!!hard,+!!boss);return {maxHp:output[0],hp:output[0],atk:output[1],def:output[2],spd:output[3]};}
      const m=hard?(boss?[2.15,1.8,1.35,1.3]:[1.85,1.65,1.3,1.25]):[1,1,1,1];
      const hp=Math.round(e.hp*m[0]);return {maxHp:hp,hp,atk:Math.round(e.atk*m[1]),def:Math.round(def*m[2]),spd:Math.round(spd*m[3])};
    },
    damage(atk,def,power,critBonus,flags,r1,r2) {
      if(wasm){wasm.damage(atk,def,power,critBonus,flags,r1,r2);return {dmg:output[0],isCrit:!!output[1]};}
      atk=atk*factor(flags,0,1.32)*factor(flags,1,0.74);
      def=bit(flags,4)?0:def*factor(flags,2,1.32)*factor(flags,3,0.68);
      critBonus=critBonus+bonus(flags,6,0.12)+bonus(flags,7,0.08)+bonus(flags,8,0.12);
      const isCrit=r1<((!bit(flags,5)&&bit(flags,9))?0.18:0.09)+critBonus;
      let raw=Math.max(atk*0.35*power,atk*1.65*power-def*0.48)*(0.92+r2*0.16);
      for(const [n,v] of [[10,1.22],[11,1.15],[12,0.78],[13,0.48],[14,0.58]]) if(bit(flags,n)) raw*=v;
      if(isCrit)raw*=1.55;
      return {dmg:Math.max(1,Math.round(raw)),isCrit};
    },
    atb(atb,spd,dt,flags) {
      if(wasm)return wasm.atb_step(atb,spd,dt,flags);
      const mult=bit(flags,0)?factor(flags,2,0.65)*factor(flags,3,1.28):factor(flags,1,1.45);
      return Math.min(100,atb+(14+spd*(bit(flags,0)?1.05:1.15))*mult*dt);
    },
    rarity(pity,max,r) {
      const idx=wasm?wasm.rarity(pity,max,r):pity>=max?(r<0.25?3:2):r<0.04?3:r<0.17?2:r<0.45?1:0;
      return ['common','rare','epic','legendary'][idx];
    },
    byteStats(b,level,flags,idx) {
      if(wasm){wasm.byte_stats(b.power,b.interval,level,flags,idx);return {power:output[0],interval:output[1],timer:output[2]};}
      const mult=factor(flags,0,0.7)*factor(flags,1,0.78);
      return {power:Math.max(1,Math.round(b.power*(1+(level-1)*0.45))),interval:b.interval*mult*Math.pow(0.88,level-1),timer:(1.4+idx*0.9)*mult};
    },
    statusTick(unit,isAlly,state) {
      const flags=bits(unit.statuses.regen,isAlly&&state.equippedChips.includes('medkit_os'),
        isAlly&&(state.skills||[]).includes('def3'),unit.statuses.poison,unit.boss);
      if(wasm){wasm.status_tick(unit.hp,unit.maxHp,flags);return {hp:output[0],regen:output[1],poison:output[2]};}
      let hp=unit.hp;
      const regen=bit(flags,0)?Math.round(unit.maxHp*0.12):0;
      if(bit(flags,0))hp=Math.min(unit.maxHp,hp+regen);
      if(bit(flags,1)||bit(flags,2))hp=Math.min(unit.maxHp,hp+Math.max(4,Math.round(unit.maxHp*(bonus(flags,1,0.08)+bonus(flags,2,0.05)))));
      const poison=bit(flags,3)?Math.max(6,Math.round(unit.maxHp*(bit(flags,4)?0.045:0.09))):0;
      return {hp:Math.max(0,hp-poison),regen,poison};
    },
    arcadeStep(st,dt) {
      if(wasm){wasm.arcade_step(st.px,st.time,st.spawnT,dt,bits(st.keys.left,st.keys.right));st.px=output[0];st.time=output[1];st.spawnT=output[2];return !!output[3];}
      st.time+=dt;
      if(st.keys.left)st.px=Math.max(24,st.px-290*dt);
      if(st.keys.right)st.px=Math.min(496,st.px+290*dt);
      st.spawnT-=dt;
      if(st.spawnT<=0){st.spawnT=Math.max(0.26,0.65-st.time*0.012);return true;}
      return false;
    },
    bossPhase(e,hard) {
      if(wasm){if(!wasm.boss_phase(e.hp,e.maxHp,e.atk,e.spd,+!!hard))return null;return {hp:output[0],atk:output[1],spd:output[2],heal:output[3]};}
      if(e.hp<=0||e.hp>e.maxHp*(hard?0.6:0.5))return null;
      const heal=hard?Math.round(e.maxHp*0.12):0;
      return {hp:Math.min(e.maxHp,e.hp+heal),atk:Math.round(e.atk*(hard?1.28:1.18)),spd:Math.round(e.spd*(hard?1.22:1.15)),heal};
    }
  };
  FW.Engine = Engine;
  console.info('FW2 simulation backend:',Engine.backend);
})();
