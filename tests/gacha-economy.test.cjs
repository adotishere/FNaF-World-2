const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const c=vm.createContext({window:{},atob,WebAssembly,console});
for(const f of ['rust-engine.generated','engine','data','gacha-economy','progression'])vm.runInContext(fs.readFileSync('src/'+f+'.js','utf8'),c);
const W=c.window.FW2,E=W.GachaEconomy,s={tokens:10000,unlockedChars:['freddy'],ownedSkins:[],roster:{}};E.init(s);
assert.equal(s.prismShards,0);
const legendary=Object.values(W.Data.SKINS).find(x=>x.rarity==='legendary').id;
const epic=Object.values(W.Data.SKINS).find(x=>x.rarity==='epic').id;
for(let i=0;i<25;i++)E.dupe(s,'epic');
assert.equal(s.prismShards,25);assert.ok(E.redeem(s,'freddy',legendary));assert.equal(s.prismShards,0);
assert.equal(E.redeem(s,'freddy',legendary),false);
for(let i=0;i<5;i++)E.dupe(s,'legendary');assert.ok(E.redeem(s,'bonnie',legendary));assert.equal(s.prismShards,0);
for(let i=0;i<250;i++)E.dupe(s,'epic');assert.equal(E.redeem(s,'god',epic),false);assert.ok(E.redeem(s,'god',null));assert.equal(s.prismShards,0);assert.ok(s.unlockedChars.includes('god'));assert.equal(E.redeem(s,'god',null),false);
E.dupe(s,'legendary',true);assert.equal(s.prismShards,50);assert.ok(E.redeem(s,'god',epic));
const t=s.tokens;E.dupe(s,'common');assert.equal(s.tokens,t+15);assert.equal(s.prismShards,40);
const r=E.pull(s,1,()=>0);assert.equal(r[0].god,true);assert.equal(r[0].isNew,false);assert.equal(r[0].shards,50);assert.equal(s.prismShards,90);
assert.equal(E.cards(s,{ownership:'owned'}).length,3);assert.equal(E.cards(s,{hero:'freddy',rarity:'legendary',ownership:'owned'}).length,1);assert.ok(E.cards(s,{sort:'rare'})[0].stars===4);assert.ok(E.cards(s,{sort:'common'})[0].stars===1);assert.ok(E.cards(s,{sort:'recent'})[0].charId==='god');assert.equal(E.cards(s,{search:'not-a-character'}).length,0);
console.log('Prism exchange rates, God dupe, one-time redemptions, currency migration, and collection filters passed.');

