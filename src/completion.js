(function(){
  'use strict';
  const FW=window.FW2=window.FW2||{};
  const KEY='fw2_completion_archive_v1', SLOT='fw2_save_slot_';
  const LISTS=['unlockedChars','visitedMaps','seenEnemies','defeatedBosses','ownedChips','ownedBytes','skills','clocks','logs','claimedQuests','achievements','endingsSeen','endingVariants','ownedSkins','openedChests','seenFlags','materialsEver','craftedGear','equippedGearEver','itemsEver'];
  const MAXES=['battlesWon','fishCount','arcadeBest','coliseumWave','gachaPulls','tokens','skillPoints'];
  let seq=0;
  function blank(){return {version:1,runs:{}};}
  function read(){try{const a=JSON.parse(localStorage.getItem(KEY));return a&&a.version===1&&a.runs&&typeof a.runs==='object'?a:blank();}catch(_){return blank();}}
  function write(a){try{localStorage.setItem(KEY,JSON.stringify(a));return true;}catch(_){return false;}}
  function idFor(state,slot){
    if(!state.runId) state.runId=slot?'legacy-slot-'+slot:(typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():'run-'+Date.now()+'-'+(++seq));
    return String(state.runId);
  }
  function union(a,b){return Array.from(new Set([...(Array.isArray(a)?a:[]),...(Array.isArray(b)?b:[])].filter(v=>typeof v==='string'))).sort();}
  function merge(target,s){
    for(const k of LISTS)target[k]=union(target[k],s[k]);
    for(const k of MAXES)target[k]=Math.max(Number(target[k])||0,Number(s[k])||0);
    for(const k of ['inventory','byteLevels']){
      target[k]=target[k]||{};
      for(const [id,n] of Object.entries(s[k]||{}))if(Number(n)>0)target[k][id]=Math.max(Number(target[k][id])||0,Number(n));
    }
    target.roster=target.roster||{};
    for(const [id,r] of Object.entries(s.roster||{}))target.roster[id]={level:Math.max(target.roster[id]?.level||1,r?.level||1)};
    return target;
  }
  function capture(state,slot=null,outcome=null){
    if(!state)return false;
    FW.Progression?.scan(state);
    const id=idFor(state,slot),a=read();
    const existing=a.runs[id]||{id,firstSeenAt:Date.now(),modes:[],status:'Recorded',progress:{}};
    const old=JSON.stringify(existing);
    existing.modes=union(existing.modes,[state.difficulty||'normal']);
    existing.lastMap=state.currentMap||existing.lastMap||'hills';
    merge(existing.progress,state);
    if(outcome)existing.status=outcome;
    if(old!==JSON.stringify(existing)||!a.runs[id]){
      existing.updatedAt=Date.now();a.runs[id]=existing;return write(a);
    }
    return true;
  }
  function captureSlot(slot){try{const raw=JSON.parse(localStorage.getItem(SLOT+slot));if(raw?.state)capture(raw.state,slot);}catch(_){}}
  function importSlots(){for(let i=1;i<=3;i++)captureSlot(i);return read();}
  function runs(){return Object.values(importSlots().runs).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));}
  function snapshot(runId='lifetime'){
    const list=runs(),out={};
    for(const r of list)if(runId==='lifetime'||r.id===runId)merge(out,r.progress||{});
    // Lifetime data must never masquerade as a playable state or grant unlocks.
    out.archived=true;out.difficulty='archive';out.currentMap='';out.deadChars=[];
    return out;
  }
  function catalog(){
    const D=FW.Data,E=FW.Endings,M=FW.Maps.create(), cats=[];
    const group=(name,field,items)=>cats.push({name,field,items});
    const named=(obj)=>Object.entries(obj||{}).map(([id,v])=>({id,label:v.name||v.title||id}));
    const list=(arr)=>arr.map(v=>({id:v.id,label:v.name||v.title||v.id}));
    group('Heroes','unlockedChars',named(D.CHARACTERS));
    group('Regions','visitedMaps',named(M));
    group('Enemy bestiary','seenEnemies',named(D.ENEMIES));
    group('Chips','ownedChips',named(D.CHIPS));
    group('Bytes','ownedBytes',named(D.BYTES));
    group('Items ever collected','inventory',named(D.ITEMS));
    group('Skills','skills',list(D.SKILL_TREE));
    group('Core clocks','clocks',named(D.CLOCK_INFO));
    group('Memory logs','logs',named(D.MEMORY_LOGS));
    group('Side quests','claimedQuests',list(D.SIDE_QUESTS));
    group('Trophies','achievements',list(D.ACHIEVEMENTS));
    group('Coliseum rounds','coliseumWave',D.COLISEUM_WAVES.map((x,i)=>({id:String(i+1),label:x.name||x.title||'Round '+(i+1)})));
    group('Treasure chests','openedChests',Object.values(M).flatMap(m=>(m.chests||[]).map(c=>({id:c.id,label:m.name+' · '+c.x+','+c.y}))));
    group('Ending variants','endingVariants',E.ALL.flatMap(e=>Object.entries(E.DIFF_VARIANTS).map(([mode,d])=>({id:e.id+'__'+mode,label:e.title+' · '+d.label}))));
    if(FW.Progression){group('Forged gear','craftedGear',named(FW.Progression.gear));group('Equipped gear','equippedGearEver',named(FW.Progression.gear));group('Materials discovered','materialsEver',named(FW.Progression.materials));}
    group('Gacha collection','ownedSkins',Object.entries(D.CHARACTERS).flatMap(([id,c])=>Object.entries(D.SKINS).map(([sk,v])=>({id:id+'__'+sk,label:c.name+' · '+v.name,hero:id,skin:sk}))));
    return cats;
  }
  function has(state,field,id){
    if(field==='inventory')return (state.inventory?.[id]||0)>0||(state.itemsEver||[]).includes(id);
    if(field==='coliseumWave')return (state.coliseumWave||0)>=Number(id);
    if(field==='seenEnemies')return (state.seenEnemies||[]).includes(id)||(state.defeatedBosses||[]).includes(id);
    return (state[field]||[]).includes(id);
  }
  function summary(state){
    const groups=catalog().map(g=>({...g,done:g.items.filter(i=>has(state,g.field,i.id)).length,total:g.items.length}));
    const done=groups.reduce((n,g)=>n+g.done,0),total=groups.reduce((n,g)=>n+g.total,0);
    return {groups,done,total,percent:total?100*done/total:0};
  }
  FW.Completion={KEY,idFor,capture,captureSlot,importSlots,runs,snapshot,catalog,has,summary};
})();
