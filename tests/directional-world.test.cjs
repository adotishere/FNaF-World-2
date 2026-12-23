const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const no=()=>{},gradient={addColorStop:(n,c)=>assert.ok(!c.includes('NaN'),c)};
let made=0,drawn=0;
const context2d=new Proxy({createRadialGradient:()=>gradient,drawImage:()=>drawn++},{get:(o,k)=>o[k]??no,set:(o,k,v)=>(o[k]=v,true)});
const c=vm.createContext({window:{addEventListener:no},document:{createElement:t=>{made++;return {width:0,height:0,getContext:()=>context2d};},getElementById:()=>null},console,atob,WebAssembly,localStorage:{getItem:()=>null,setItem:no},requestAnimationFrame:no});
for(const f of ['rust-engine.generated','engine','data','progression','maps','endings','overworld-sprites','world-map','game'])vm.runInContext(fs.readFileSync('src/'+f+'.js','utf8'),c,{filename:f});
const W=c.window.FW2,O=W.OverworldSprites,G=W.Game,graph=W.WorldGraph;
assert.equal(O.direction(0,-1),'up');assert.equal(O.direction(0,1),'down');assert.equal(O.direction(1,0),'right');assert.equal(O.direction(-1,0),'left');assert.equal(O.direction(0,0,'up'),'up');assert.equal(O.directions.length,8);assert.equal(O.direction(1,1),'down-right');assert.equal(O.direction(-1,1),'down-left');assert.equal(O.direction(1,-1),'up-right');assert.equal(O.direction(-1,-1),'up-left');assert.equal(O.direction(.1,-1),'up');assert.equal(O.direction(0,0,'up-left'),'up-left');for(const dir of O.directions)assert.ok(Math.abs(Math.hypot(...O.vectors[dir])-1)<1e-9);
W.Sprites={drawShadow:no,getSkinInfo:()=>null,getSkinCssFilter:()=>''};
for(const id of Object.keys(W.Data.CHARACTERS))for(const dir of O.directions)for(const step of [-1,0,1,2,3])assert.ok(O.frame(id,dir,step),id+' '+dir+' '+step);
const f=O.frame('freddy','up',1);assert.equal(O.frame('freddy','up',1),f);assert.notEqual(O.frame('freddy','down',1),f);O.draw(context2d,'freddy',0,0,32,'up',true,1);assert.equal(drawn,1);
G.maps=W.Maps.create();const edges=graph.graph(G.maps,G.glitchRoutes);
for(const e of edges.filter(x=>x.type==='road')){
 const a=graph.layout[e.from],b=graph.layout[e.to],dx=b[0]-a[0],dy=b[1]-a[1];
 assert.ok({north:dy<0,south:dy>0,east:dx>0,west:dx<0}[e.direction],e.from+' → '+e.to+' '+e.direction);
 assert.ok({north:dy>0,south:dy<0,east:dx<0,west:dx>0}[e.reverseDirection],e.to+' → '+e.from+' '+e.reverseDirection);
}
assert.equal(Object.keys(graph.layout).length,Object.keys(G.maps).length);
W.Audio=new Proxy({},{get:()=>no});W.UI=new Proxy({isAnyModalOpen:()=>false,isDialogueOpen:()=>false,startDialogue:(_,done)=>done?.()},{get:(o,k)=>o[k]||no});
G.startNewGame();G.state.randomEncounters=false;
for(const [key,dir] of [['w','up'],['d','right'],['s','down'],['a','left']]){G.keys[key]=true;G.updateOverworld(.01);G.keys[key]=false;assert.equal(G.state.player.direction,dir);assert.equal(G.playerMoving,true);}
G.updateOverworld(.01);assert.equal(G.playerMoving,false);assert.equal(G.state.player.direction,'left');
for(const [keys,dir] of [[['w','d'],'up-right'],[['w','a'],'up-left'],[['s','d'],'down-right'],[['s','a'],'down-left']]){for(const key of keys)G.keys[key]=true;const x=G.state.player.x,y=G.state.player.y;G.updateOverworld(.01);for(const key of keys)G.keys[key]=false;assert.equal(G.state.player.direction,dir);assert.ok(Math.abs(Math.hypot(G.state.player.x-x,G.state.player.y-y)-.054)<.001);assert.equal(G.playerMoving,true);}
G.updateOverworld(.01);assert.equal(G.state.player.direction,'down-left');assert.equal(G.playerMoving,false);
console.log('31 heroes with 8 directions and walking frames, normalized diagonal movement, frame caching, WASM movement facing, and every road direction verified.');

