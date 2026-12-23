const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),{pathToFileURL}=require('url'),assert=require('assert/strict');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'fw2-smoke-'));
const exe=process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const p=spawn(exe,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore',windowsHide:true});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
let ws;
(async()=>{
 let port;
 for(let i=0;i<50;i++){try{port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split(/\r?\n/)[0];break;}catch{}await delay(100);}
 if(!port)throw Error('Chrome debugging unavailable');
 const pages=await(await fetch('http://127.0.0.1:'+port+'/json')).json();
 ws=new WebSocket(pages.find(x=>x.type==='page').webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
 let id=0;const pending=new Map(),errors=[];
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const fn=pending.get(m.id);if(fn){pending.delete(m.id);fn(m);}}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);};
 const call=(method,params={})=>new Promise(resolve=>{const i=++id;pending.set(i,resolve);ws.send(JSON.stringify({id:i,method,params}));});
 const ev=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true});if(r.result.exceptionDetails)throw Error(JSON.stringify(r.result.exceptionDetails));return r.result.result.value;};
 await call('Runtime.enable');await call('Page.enable');await call('Page.navigate',{url:pathToFileURL(path.resolve('index.html')).href});
 for(let i=0;i<50;i++){if(await ev('!!window.FW2?.Game?.maps'))break;await delay(100);}
 assert.equal(await ev('FW2.Engine.backend'),'rust-wasm');
 assert.equal(await ev('Object.keys(FW2.Game.maps).length'),20);
 assert.equal(await ev('Object.keys(FW2.Data.CHARACTERS).length'),31);
 const hub=await ev(`(()=>{const G=FW2.Game,U=FW2.UI,E=FW2.GachaEconomy;G.startNewGame();U.closeDialogue(false);G.state.tokens=1000;G.state.prismShards=250;G.autoSave();const copy=JSON.parse(localStorage.getItem('fw2_save_slot_1'));copy.state.runId='test-slot-2';copy.state.tokens=7;localStorage.setItem('fw2_save_slot_2',JSON.stringify(copy));U.openGacha();const banner=!!document.querySelector('#gacha-dialog[open] .summon-banner');U.openGacha('collection');const cards=document.querySelectorAll('.summon-card-grid .summon-card').length;document.querySelector('.summon-card-grid .summon-card').click();const flip=[...document.querySelectorAll('.inspect-controls button')].find(x=>x.textContent==='Flip card');flip.click();const rotation=document.querySelector('.inspect-rotor').style.transform;document.querySelector('#skin-inspect-dialog').close();U.openGacha('exchange');document.querySelector('.exchange-feature button').click();document.querySelector('.inspect-info button').click();const god=G.state.unlockedChars.includes('god'),shards=G.state.prismShards;document.querySelector('#skin-inspect-dialog').close();document.querySelector('#gacha-dialog').close();U.openGredex('starter');const sel=document.querySelector('#gredex-content select');const slots=[...sel.options].filter(o=>!o.disabled&&o.value).map(o=>o.value);sel.value='2';sel.dispatchEvent(new Event('change'));document.querySelector('.gx-in-summary button').click();const delivered=FW2.Store.readSlot(2).state.tokens,active=G.state.tokens;document.querySelector('#gredex-dialog').close();return {banner,cards,rotation,god,shards,slots,delivered,active};})()`);
 assert.deepEqual(hub,{banner:true,cards:24,rotation:'rotateX(0deg) rotateY(-180deg)',god:true,shards:0,slots:['1','2'],delivered:257,active:1000});console.log('Summon hub, card rotation, God redemption and Gredex actual browser checkout passed.');
 const result=await ev(`(()=>{const G=FW2.Game;G.startNewGame();FW2.UI.closeDialogue(false);G.state.noAds=true;G.state.randomEncounters=false;G.keys.d=true;G.updateOverworld(.03);G.keys.d=false;const pos=G.state.player.x;G.startRandomEncounter();const B=FW2.Battle;B.update(.05,G.state);return {pos,active:B.active,allies:B.allies.length,enemies:B.enemies.length};})()`);
 assert.ok(result.pos>4.5);assert.ok(result.active);assert.ok(result.allies>=1);assert.ok(result.enemies>=1);
 await delay(300);assert.deepEqual(errors,[]);console.log('Browser smoke passed:',result);
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{if(ws)ws.close();p.kill();});


