const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync('src/engine.js','utf8');
function load(useWasm) {
  const context = vm.createContext({window:{},console:{info(){},warn:console.warn},WebAssembly,atob,Uint8Array,Float64Array});
  if(useWasm) vm.runInContext(fs.readFileSync('src/rust-engine.generated.js','utf8'),context);
  vm.runInContext(source,context);
  return context.window.FW2.Engine;
}
const js = load(false), rust=load(true);
assert.equal(js.backend,'js-reference');
if(process.argv.includes('--require-rust')) assert.equal(rust.backend,'rust-wasm','WASM not loaded');
const compare=(a,b)=>{
  if(typeof a==='number') {assert.ok(Math.abs(a-b)<1e-9, `${a} != ${b}`);return;}
  if(a && typeof a==='object') {assert.deepEqual(Object.keys(a),Object.keys(b));for(const k of Object.keys(a))compare(a[k],b[k]);return;}
  assert.equal(a,b);
};
let seed=0x1234abcd;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const map={grid:Array.from({length:15},(_,y)=>Array.from({length:24},(_,x)=>x===0||y===0||x===23||y===14?'T':random()<0.15?'W':'.'))};
let p1={x:4.5,y:7.5,facing:1},p2={...p1};
for(let i=0;i<10000;i++){
  const dx=random()*2-1,dy=random()*2-1,dt=random()*0.05,sprint=random()<0.5;
  js.move(map,p1,dx,dy,dt,sprint);rust.move(map,p2,dx,dy,dt,sprint);compare(p1,p2);
  const x=random()*26-1,y=random()*17-1;
  compare(js.solid(map,x,y),rust.solid(map,x,y));
  compare(js.near(x,y,p1.x,p1.y,0.72),rust.near(x,y,p1.x,p1.y,0.72));
  const patrol={patrol:{speed:2,ax:1,bx:5}},a={x:random()*6,dir:i%2?1:-1},b={...a};
  js.patrol(a,patrol,dt);rust.patrol(b,patrol,dt);compare(a,b);
  const base={hp:100+i%500,atk:30+i%50,def:20+i%40,spd:15+i%20},level=1+i%30,flags=i%256;
  compare(js.charStats(base,level,flags),rust.charStats(base,level,flags));
  compare(js.enemyStats(base,i%2,i%3),rust.enemyStats(base,i%2,i%3));
  const r1=random(),r2=random(),dflags=Math.floor(random()*32768),power=random()*3;
  compare(js.damage(base.atk,base.def,power,0.03,dflags,r1,r2),rust.damage(base.atk,base.def,power,0.03,dflags,r1,r2));
  compare(js.atb(i%100,base.spd,dt,i%16),rust.atb(i%100,base.spd,dt,i%16));
  compare(js.rarity(i%12,10,r1),rust.rarity(i%12,10,r1));
  compare(js.byteStats({power:10,interval:2.5},level,i%4,i%4),rust.byteStats({power:10,interval:2.5},level,i%4,i%4));
  const e={...base,maxHp:base.hp,hp:Math.floor(base.hp*r1)};
  compare(js.bossPhase(e,i%2),rust.bossPhase(e,i%2));
  let xp1={level,xp:0},xp2={...xp1};compare(js.awardXp(xp1,i),rust.awardXp(xp2,i));compare(xp1,xp2);
}
assert.equal(rust.xpNeeded(1),120);
assert.equal(rust.xpNeeded(2),215);
assert.equal(rust.rarity(10,10,0.2),'legendary');
assert.equal(rust.rarity(10,10,0.3),'epic');
console.log('10,000 deterministic engine parity cases passed. Backend:',rust.backend);
