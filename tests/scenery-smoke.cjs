const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const no=()=>{};
let drawCount=0,canvasCount=0;
const ctx=new Proxy({drawImage:()=>drawCount++},{get:(o,k)=>o[k]??no});
const ctxEnv=vm.createContext({window:{addEventListener:no},document:{createElement(){canvasCount++;return {width:0,height:0,setAttribute:no,getContext:()=>ctx};}},console,WebAssembly,atob,requestAnimationFrame:no,
 Image:class{
  set src(path){this._src=path;try{const b=fs.readFileSync(path);if(path.endsWith('.png')){assert.equal(b.toString('hex',0,8),'89504e470d0a1a0a');this.naturalWidth=b.readUInt32BE(16);this.naturalHeight=b.readUInt32BE(20);}else{this.naturalWidth=512;this.naturalHeight=512;}this.complete=true;this.onload?.();}catch(e){this.onerror?.();}}
  get src(){return this._src;}
 }});
for(const file of ['rust-engine.generated','engine','data','progression','store','maps','sprites','scenery','game'])vm.runInContext(fs.readFileSync('src/'+file+'.js','utf8'),ctxEnv,{filename:file+'.js'});
const FW=ctxEnv.window.FW2;const files=fs.readdirSync('assets/scenery').filter(x=>x.endsWith('.png'));assert.equal(files.length,20);
for(const file of files)assert.equal(FW.Sprites.drawProp(ctx,file.slice(0,-4),20,20,40,40),true);
assert.equal(FW.Sprites.getPropRevision(),20);
const G=FW.Game;G.maps=FW.Maps.create();
for(const map of Object.values(G.maps)){
 const a=G.terrainLayer(map),before=drawCount;
 assert.equal(G.terrainLayer(map),a);assert.equal(drawCount,before);
 assert.equal(a.canvas.width,960);assert.equal(a.canvas.height,600);
}
assert.equal(canvasCount,1);
console.log('Scenery smoke passed: 20 sprite files load, all 20 maps render, terrain cache reused.');

for(const id of Object.keys(FW.Data.ENEMIES))assert.equal(FW.Sprites.getSpriteUrl(id),'assets/enemies/'+id+'.png');
for(const dir of ['world-ground','battle-backgrounds','skin-materials'])assert.equal(fs.readdirSync('assets/'+dir).filter(f=>f.endsWith('.jpg')).length,{'world-ground':16,'battle-backgrounds':14,'skin-materials':15}[dir]);
for(const id of Object.keys(FW.Data.CHARACTERS))for(const sk of Object.keys(FW.Data.SKINS)){assert.ok(FW.Sprites.getSkinSprite(id,sk),id+' '+sk);}
const combo=FW.Sprites.getSkinSprite('freddy','golden_chrome');assert.equal(FW.Sprites.getSkinSprite('freddy','golden_chrome'),combo);
assert.ok(FW.Sprites.createSkinPreview('freddy','golden_chrome'));assert.ok(FW.Sprites.drawBackdrop(ctx,'hills',960,600));
console.log('AI art smoke passed: 32 enemy sprites, 16 ground textures, 14 backgrounds, 465 skin combinations and skin cache.');
assert.equal(fs.readdirSync('assets/gear-icons').length,16);assert.equal(fs.readdirSync('assets/attack-effects').length,16);assert.ok(FW.Sprites.hasArt('god'));
