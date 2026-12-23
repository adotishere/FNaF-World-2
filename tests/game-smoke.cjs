const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const saves=new Map(), noop=()=>{};
const context=vm.createContext({window:{addEventListener:noop},console,WebAssembly,atob,
  document:{getElementById:()=>null}, requestAnimationFrame:noop,
  localStorage:{getItem:k=>saves.get(k)||null,setItem:(k,v)=>saves.set(k,v),removeItem:k=>saves.delete(k)}});
for(const src of ['rust-engine.generated','engine','data','progression','store','maps','endings','battle','completion','game'])vm.runInContext(fs.readFileSync('src/'+src+'.js','utf8'),context,{filename:src+'.js'});
const FW=context.window.FW2;const G=FW.Game,B=FW.Battle;
FW.Audio=new Proxy({}, {get:()=>noop});
FW.UI=new Proxy({isAnyModalOpen:()=>false,isDialogueOpen:()=>false,startDialogue:(_,fn)=>fn?.()}, {get:(obj,k)=>obj[k]||noop});
G.maps=FW.Maps.create();assert.equal(Object.keys(G.maps).length,20);
assert.equal(Object.keys(FW.Data.CHARACTERS).length,31);
assert.equal(FW.Engine.backend,'rust-wasm');
G.startNewGame();assert.equal(G.mode,'overworld');
assert.equal(G.state.player.x,4.5);G.state.randomEncounters=false;
G.keys.d=true;G.updateOverworld(0.03);G.keys.d=false;assert.ok(G.state.player.x>4.5);
G.saveSlot(2);const x=G.state.player.x;G.state.player.x=1;G.loadSlot(2);assert.equal(G.state.player.x,x);
G.startRandomEncounter();assert.ok(B.active);assert.equal(B.allies.length,3);
B.allies[0].atb=100;B.selectNextReadyAlly();assert.equal(B.selectedAlly,0);
B.playerMove(0,G.state);assert.equal(B.allies[0].atb,0);
B.update(0.05,G.state);assert.ok(B.enemies.length);
const unit={hp:40,maxHp:100,statuses:{regen:2,poison:2},boss:false};
const tick=FW.Engine.statusTick(unit,true,{equippedChips:['medkit_os'],skills:['def3']});
assert.equal(tick.hp,56);assert.equal(tick.regen,12);assert.equal(tick.poison,9);
let arcade={time:0,px:24,spawnT:0,keys:{left:true,right:false}};assert.ok(FW.Engine.arcadeStep(arcade,0.05));assert.equal(arcade.px,24);
console.log('Integrated gameplay smoke passed: map, new game, movement, save/load, battle move, status effects and arcade.');
