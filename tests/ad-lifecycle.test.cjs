const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const nodes = new Map(), videos = [], timers = new Map();
let timerId = 0, resumeCount = 0, storeCount = 0, onDone = 0;
const noop = () => {};
class Element {
  constructor(tag='div') { this.tag = tag; this.listeners = {}; this.style = {}; this.children = []; this.open = false; this.classList = {add:noop,remove:noop,toggle:noop}; this.paused = true; this.playCount = 0; }
  addEventListener(name, cb) { (this.listeners[name] ||= []).push(cb); }
  emit(name, ev={}) { for (const fn of this.listeners[name] || []) fn(ev); }
  setAttribute() {}
  removeAttribute(name) { if(name==='src') this.src=''; }
  append(...nodes) { this.children.push(...nodes); for(const n of nodes)n.parent=this; }
  appendChild(n) { this.append(n); }
  replaceChildren(...nodes) { this.children=[]; this.append(...nodes); }
  set innerHTML(v) { this.replaceChildren(); }
  remove() { if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this); }
  querySelectorAll() { return []; }
  showModal() { this.open=true; }
  close() { this.open=false; this.emit('close'); }
  pause() { this.paused=true; }
  load() {}
  play() { this.playCount++; this.paused=false; return this.rejectPlay ? Promise.reject(new Error('autoplay')) : Promise.resolve(); }
  canPlayType() { return 'probably'; }
}
const get = id => { if(!nodes.has(id)) nodes.set(id,new Element()); return nodes.get(id); };
const win=new Element();
win.FW2={ADS:['./assets/ads/ad_01.mp4','./assets/ads/ad_02.mp4'],Game:{state:{noAds:false},selectedDifficulty:'normal'},Audio:{muted:false,currentTrack:'hills',stopMusic(){this.currentTrack=null;},playMusic(track){this.currentTrack=track;resumeCount++;}}};
const document={baseURI:'https://example.test/index.html',getElementById:get,querySelectorAll:()=>[],addEventListener:noop,createElement(tag){const n=new Element(tag);if(tag==='video')videos.push(n);return n;}};
const context=vm.createContext({window:win,document,URL,console:{warn:noop},setInterval(fn){timers.set(++timerId,fn);return timerId;},clearInterval(id){timers.delete(id);},setTimeout:noop});
vm.runInContext(fs.readFileSync('src/ui.js','utf8'),context);
const ui=win.FW2.UI;ui.init();ui.openStoreDialog=()=>storeCount++;
const dlg=get('ad-dialog');
function countdown(){for(let i=0;i<5;i++)for(const fn of Array.from(timers.values()))fn();}
function verifyClosed(vid) {assert.equal(dlg.open,false);assert.equal(ui._adSession,null);assert.equal(timers.size,0);assert.equal(vid.paused,true);assert.equal(vid.muted,true);assert.equal(vid.src,'');assert.equal(vid.loop,false);assert.equal(vid.autoplay,false);assert.equal(vid.onerror,null);assert.equal(get('ad-body').children.length,0);}
(async()=>{
  ui.showParodyAd(()=>onDone++);let vid=videos.at(-1);
  assert.equal(vid.paused,false);assert.equal(dlg.open,true);assert.equal(win.FW2.Audio.currentTrack,null);
  let prevented=false;dlg.emit('cancel',{preventDefault(){prevented=true;}});assert.equal(prevented,true);assert.equal(dlg.open,true);
  countdown();get('ad-skip-btn').emit('click');verifyClosed(vid);assert.equal(win.FW2.Audio.currentTrack,'hills');assert.equal(resumeCount,1);assert.equal(onDone,1);
  ui.showParodyAd();vid=videos.at(-1);countdown();get('ad-remove-link').emit('click');verifyClosed(vid);assert.equal(storeCount,1);assert.equal(resumeCount,2);
  ui.showParodyAd();vid=videos.at(-1);countdown();dlg.emit('cancel',{preventDefault:noop});verifyClosed(vid);assert.equal(resumeCount,3);
  ui.showParodyAd();vid=videos.at(-1);const oldRetry=vid.onerror;dlg.close();verifyClosed(vid);oldRetry();assert.equal(vid.src,'');assert.equal(resumeCount,4);
  ui.showParodyAd();vid=videos.at(-1);const old=vid;vid.rejectPlay=true;vid.onerror();const count=vid.playCount;dlg.close();await Promise.resolve();verifyClosed(old);assert.equal(old.playCount,count);
  ui.showParodyAd();vid=videos.at(-1);win.emit('pagehide');verifyClosed(vid);assert.equal(win.FW2.Audio.currentTrack,null);
  console.log('Ad lifecycle passed: skip, store, Escape, native close, late retries and pagehide.');
})().catch(e=>{console.error(e);process.exitCode=1;});
