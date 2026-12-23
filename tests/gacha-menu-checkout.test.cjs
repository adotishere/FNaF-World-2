const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class Elem{constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.style={};this.value='';this.open=false;}append(...children){this.children.push(...children);}replaceChildren(...children){this.children=children;}setAttribute(){}showModal(){this.open=true;}close(){this.open=false;}get selectedOptions(){return this.children.filter(x=>x.value===this.value);} }
const nodes=new Map(),storage=new Map(),document={createElement:t=>new Elem(t),getElementById:id=>{if(!nodes.has(id))nodes.set(id,new Elem('div'));return nodes.get(id);}};
const c=vm.createContext({window:{},document,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},console,WebAssembly,atob});
for(const f of ['rust-engine.generated','engine','data','gacha-economy','progression','store'])vm.runInContext(fs.readFileSync('src/'+f+'.js','utf8'),c);
const W=c.window.FW2,U=W.UI={updateHUD(){}},s={runId:'A',currentMap:'hills',tokens:1000,prismShards:250,unlockedChars:['freddy'],roster:{},ownedSkins:[],equippedSkins:{},inventory:{}};
W.Game={state:s,maps:{hills:{}},activeSlot:1,autoSave(){storage.set('fw2_save_slot_1',JSON.stringify({state:s}));}};
W.Sprites={createSkinPreview:()=>new Elem('canvas')};
storage.set('fw2_save_slot_2',JSON.stringify({state:{runId:'B',tokens:7,inventory:{}}}));
for(const f of ['gacha-menu','checkout'])vm.runInContext(fs.readFileSync('src/'+f+'.js','utf8'),c);
const $=document.getElementById,find=(n,p)=>p(n)?n:n.children.map(x=>find(x,p)).find(Boolean);
U.openGacha();assert.ok($('gacha-dialog').open);assert.equal($('party-dialog').open,false);assert.ok(find($('gacha-hub-content'),n=>n.className==='summon-banner'));
U.openGacha('collection');const grid=find($('gacha-hub-content'),n=>n.className==='summon-card-grid');assert.equal(grid.children.length,24);grid.children[0].onclick();assert.ok($('skin-inspect-dialog').open);
const flip=find($('skin-inspect-content'),n=>n.textContent==='Flip card');flip.onclick();assert.match(find($('skin-inspect-content'),n=>n.className==='inspect-rotor').style.transform,/-180deg/);
$('skin-inspect-dialog').close();U.openGacha('exchange');find($('gacha-hub-content'),n=>n.textContent==='Unlock God · 250 ◆').onclick();find($('skin-inspect-content'),n=>n.textContent==='Redeem · 250 ◆').onclick();assert.ok(s.unlockedChars.includes('god'));assert.equal(s.prismShards,0);
$('skin-inspect-dialog').close();$('gacha-dialog').close();U.openGredex('starter');const sel=find($('gredex-content'),n=>n.tag==='select');assert.deepEqual(sel.children.filter(o=>!o.disabled&&o.value).map(o=>o.value),['1','2']);sel.value='2';sel.onchange();find($('gredex-content'),n=>n.textContent==='Complete order').onclick();assert.equal(W.Store.readSlot(2).state.tokens,257);assert.equal(s.tokens,1000);assert.equal(W.Store.readSlot(1).state.tokens,1000);
U.openGredex('starter');const active=find($('gredex-content'),n=>n.tag==='select');active.value='1';active.onchange();find($('gredex-content'),n=>n.textContent==='Complete order').onclick();assert.equal(s.tokens,1250);assert.equal(W.Store.readSlot(1).state.tokens,1250);
console.log('Independent hub, paginated card collection, card flip, God exchange and same-document checkout to separate/active saves passed.');
