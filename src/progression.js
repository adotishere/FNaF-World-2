(function(){
'use strict';
const FW=window.FW2,D=FW.Data;
const god={id:'god',name:'God',role:'Celestial',group:'Divine',body:'#eeeafa',belly:'#ffd65a',accent:'#5be0ff',eye:'#ffffff',hp:420,atk:105,def:65,spd:48,color:'#ffe8a3',style:'bear',desc:'A celestial automaton summoned through a 1 in 1000 gacha roll or redeemed for 250 Prism Shards.',moves:[{name:'Judgment',desc:'Celestial damage to every enemy.',kind:'damage',target:'allEnemies',power:2.6,color:'cyan',sfx:'crit'},{name:'Genesis',desc:'Revive and heal the party.',kind:'reviveHeal',target:'allAllies',power:0.8,color:'pink'},{name:'Eternity',desc:'Shield, haste and strengthen the party.',kind:'buff',target:'allAllies',buff:['shield','atkUp','spdUp'],turns:4,color:'green'}]};D.CHARACTERS.god=god;
D.ENEMIES.boss_chronarch={id:'boss_chronarch',name:'The Chronarch',boss:true,hp:5400,atk:78,def:42,spd:32,xp:1800,tokens:1600,color:'#b177ff',style:'boss_malware',desc:'The hidden keeper of the erased timeline.',moves:[{name:'Temporal Rupture',power:1.6,aoe:true,status:'spdDown'},{name:'Fractured Judgment',power:2,status:'stun'},{name:'Memory Collapse',power:1.35,aoe:true,status:'defDown'}],phaseLine:'The timeline breaks!'};
const materials={},gear={},slots=['Weapon','Shield','Helmet','Armor','Boots','Ring','Amulet','Gauntlet'];
for(const [id,e] of Object.entries(D.ENEMIES)){
 const core=id+'_core',rare=id+'_rare';
 materials[core]={id:core,name:e.name+(e.boss?' Core':' Alloy'),source:id,rare:!!e.boss,icon:e.boss?11:8};
 if(!e.boss)materials[rare]={id:rare,name:e.name+' Prismatic Shard',source:id,rare:true,icon:9};
 const tier=Math.max(1,Math.min(12,Math.ceil((e.atk||10)/7)));
 slots.forEach((slot,i)=>{const gid=id+'_'+slot.toLowerCase(),stats={maxHp:0,atk:0,def:0,spd:0};
  const key=['atk','def','maxHp','maxHp','spd','atk','def','atk'][i];stats[key]=Math.ceil(tier*[3,2,9,14,0.8,1.6,1.8,2][i])+(i===4?1:0);
  if(i===3)stats.def=tier;if(i===6)stats.spd=Math.max(1,Math.floor(tier/2));if(i===0)stats.atk+=Math.floor((e.atk||10)/12);if(i===1)stats.def+=Math.floor((e.def||5)/8);if(i===4)stats.spd+=Math.floor((e.spd||10)/12);if(i>=5){stats.maxHp+=Math.ceil((e.hp||50)/100);stats.def+=Math.floor((e.def||5)/14);}if(e.boss){stats.maxHp+=tier*2;stats.atk+=Math.ceil(tier/3);}
  const recipe={[core]:e.boss?1:2+(i%3)};if(!e.boss&&i>=5)recipe[rare]=1;
  gear[gid]={id:gid,name:e.name+' '+slot,slot,source:id,icon:i,rarity:e.boss?'legendary':i>=5?'rare':'common',stats,recipe,cost:10+tier*5+i*3};
 });
}
const newItems=[['repair_elixir','Repair Elixir','heal',450,'ally',65],['party_repair','Party Repair Kit','heal',650,'allAllies',180],['phoenix_core','Phoenix Core','revive',1,'ally',150],['overdrive_serum','Overdrive Serum','buff',0,'allAllies',100,['atkUp','spdUp']],['aegis_capsule','Aegis Capsule','buff',0,'allAllies',90,['shield','defUp']],['chronotonic','Chronotonic','buff',0,'allAllies',120,['regen','spdUp','shield']],['nova_charge','Nova Charge','damage',450,'allEnemies',180],['absolute_repair','Absolute Repair','heal',1500,'allAllies',360]];
for(const [id,name,kind,amount,target,cost,buff] of newItems)D.ITEMS[id]={id,name,kind,amount,target,cost,buff,turns:4,icon:kind==='damage'?15:kind==='revive'?11:kind==='buff'?9:12,desc:kind==='damage'?`Deals ${amount} damage to every enemy.`:kind==='heal'?`Restores ${amount} HP to ${target==='ally'?'one ally':'the whole party'}.`:kind==='revive'?'Restores a fallen hero to full HP (not in Nuzlocke).':`Grants ${buff.join(', ')} for four turns.`};
const lore=['The meadow contains a timestamp that predates the first world.','Each machine records a memory when its core fails.','The clock network can slow hostile motion.','An erased keeper guards the archive beyond the ordinary final battle.','The old keeper reappears when the archive is incomplete.','The Chronarch has been copying entire timelines into crystalline cores.','A secret frequency reveals discarded regions.','The archive keeper is not NULL-BEAR.','Each memory anchor stabilizes a different part of the world.','A broken clock can still remember the future.','The forge uses the resonance of recovered enemy components.','No two echoes remember the same world.','The final terminal holds the last fragment of an alternate timeline.','A silent clock counts the moments between battles.','The abandoned festival hides an encrypted message.','A cosmic signal appears in the summoning chamber once in a thousand trials.','The timeline is waiting for a new guardian.','A clock can halt the flow of hostile energy.','The end of an archive is the beginning of another.','Remember everything, but choose your own future.'];
const achievements=[];const rule=(id,name,test)=>{if(!D.ACHIEVEMENTS.some(a=>a.id===id)){D.ACHIEVEMENTS.push({id,name,desc:name});achievements.push({id,test});}};
function collection(field,items,prefix,label){for(const [id,v] of Object.entries(items))rule(prefix+id,label+': '+(v.name||v.title||id),s=>(s[field]||[]).includes(id));}
collection('unlockedChars',D.CHARACTERS,'hero_','Recruit');collection('seenEnemies',D.ENEMIES,'enemy_','Defeat');collection('ownedChips',D.CHIPS,'chip_','Collect');collection('ownedBytes',D.BYTES,'byte_','Collect');collection('craftedGear',gear,'forge_','Forge');collection('equippedGearEver',gear,'equip_','Equip');collection('logs',D.MEMORY_LOGS,'log_','Decode');collection('clocks',D.CLOCK_INFO,'clock_','Recover');
for(const [id,m] of Object.entries(materials))rule('mat_'+id,'Discover: '+m.name,s=>(s.materialsEver||[]).includes(id));
for(const [id,m] of Object.entries(D.ITEMS))rule('item_'+id,'Obtain: '+m.name,s=>(s.itemsEver||[]).includes(id));
for(const [id,ch] of Object.entries(D.CHARACTERS))for(const [sk,v] of Object.entries(D.SKINS))rule('skin_'+id+'__'+sk,'Skin: '+ch.name+' / '+v.name,s=>(s.ownedSkins||[]).includes(id+'__'+sk));
for(const [field,nums] of Object.entries({battlesWon:[1,5,10,25,50,100,250,500,1000],gachaPulls:[1,10,25,50,100,250,500,1000],fishCount:[1,5,10,25,50],tokens:[100,500,1000,5000,10000,50000]}))for(const n of nums)rule(field+'_'+n,field+' milestone: '+n,s=>(s[field]||0)>=n);
collection('skills',Object.fromEntries(D.SKILL_TREE.map(x=>[x.id,x])),'skill_','Learn');collection('claimedQuests',Object.fromEntries(D.SIDE_QUESTS.map(x=>[x.id,x])),'quest_','Complete');
for(const id of Object.keys(D.CHARACTERS))for(const n of [5,10,20,30,50,100])rule('level_'+id+'_'+n,D.CHARACTERS[id].name+' level '+n,s=>(s.roster?.[id]?.level||0)>=n&&(s.unlockedChars||[]).includes(id));
rule('all_clocks','Master of Time: Recover every clock',s=>(s.clocks||[]).length>=Object.keys(D.CLOCK_INFO).length);rule('all_logs','Archive Complete: Decode every log',s=>(s.logs||[]).length>=Object.keys(D.MEMORY_LOGS).length);rule('all_gear','Master Forger: Craft every equipment piece',s=>(s.craftedGear||[]).length>=Object.keys(gear).length);
function extendMaps(maps){for(const [idx,m] of Object.values(maps).entries()){
 m.logs=m.logs||[];m.clocks=[];
 const taken=new Set([...m.logs,...(m.chests||[]),...(m.npcs||[]),...(m.bosses||[]),...(m.fountains||[]),...(m.portals||[]),...(m.beacons||[]),...(m.enemies||[]),m.warpPos].filter(Boolean).map(o=>o.x+','+o.y));
 if(m.id==='hills')taken.add('11,3');
 function spot(){for(let y=3;y<13;y++)for(let x=3;x<21;x++)if(['.','P'].includes(m.grid[y][x])&&![...taken].some(p=>{const [a,b]=p.split(',').map(Number);return Math.hypot(x-a,y-b)<2.3;})){taken.add(x+','+y);return{x,y};}return null;}
 for(let j=0;j<2;j++){const id='archive_'+m.id+'_'+(j+1);D.MEMORY_LOGS[id]={id,zone:m.name,title:m.name+' Archive '+(j+1),text:lore[(idx*2+j)%lore.length]};let p=spot();if(!p){p={x:Math.floor(m.warpPos.x),y:Math.floor(m.warpPos.y)};}m.logs.push({id,...p});rule('log_'+id,'Decode: '+D.MEMORY_LOGS[id].title,s=>(s.logs||[]).includes(id));}
 const id='time_'+m.id;let p=spot();if(p){D.CLOCK_INFO[id]={id,name:m.name+' Timepiece',zone:m.name};m.clocks.push({id,...p});rule('clock_'+id,'Recover: '+D.CLOCK_INFO[id].name,s=>(s.clocks||[]).includes(id));}
 rule('region_'+m.id,'Explore: '+m.name,s=>(s.visitedMaps||[]).includes(m.id));
 for(const c of m.chests||[])rule('chest_'+c.id,'Open chest: '+m.name+' '+c.id,s=>(s.openedChests||[]).includes(c.id));
 for(const b of m.bosses||[])rule('boss_'+b.id,'Conquer: '+b.name,s=>(s.defeatedBosses||[]).includes(b.id));
 }return maps;}
function hydrate(s){s.materials ||= {};s.materialsEver ||= [];s.gearBag ||= {};s.craftedGear ||= [];s.equipment ||= {};s.equippedGearEver ||= [];s.itemsEver ||= [];s.bossWins ||= {};return s;}
function scan(s){hydrate(s);for(const [id,n] of Object.entries(s.materials||{}))if(n>0&&!s.materialsEver.includes(id))s.materialsEver.push(id);for(const [id,n] of Object.entries(s.inventory||{}))if(n>0&&!s.itemsEver.includes(id))s.itemsEver.push(id);const owned=new Set(s.achievements||[]);let n=0;for(const a of achievements)if(!owned.has(a.id)&&a.test(s)){owned.add(a.id);n++;}s.achievements=[...owned];return n;}
function drop(s,enemies,isChallenger=false,random=Math.random){hydrate(s);if(isChallenger)return [];let got=[];for(const e of enemies){if(!D.ENEMIES[e.id])continue;let ids=[e.id+'_core'];if(!e.boss&&random()<0.04)ids.push(e.id+'_rare');for(const id of ids){if(!materials[id])continue;s.materials[id]=(s.materials[id]||0)+1;if(!s.materialsEver.includes(id))s.materialsEver.push(id);got.push(materials[id].name);}}return got;}
function canForge(s,g){return s.tokens>=g.cost&&Object.entries(g.recipe).every(([id,n])=>(s.materials[id]||0)>=n);}
function forge(s,id){hydrate(s);const g=gear[id];if(!g||!canForge(s,g))return false;s.tokens-=g.cost;for(const [k,n] of Object.entries(g.recipe))s.materials[k]-=n;s.gearBag[id]=(s.gearBag[id]||0)+1;if(!s.craftedGear.includes(id))s.craftedGear.push(id);scan(s);return true;}
function equippedCount(s,id){return Object.values(s.equipment||{}).filter(e=>Object.values(e).includes(id)).length;}
function equip(s,hero,id){hydrate(s);const g=gear[id];if(!g||!s.unlockedChars.includes(hero)||equippedCount(s,id)>=(s.gearBag[id]||0))return false;(s.equipment[hero]||={})[g.slot]=id;if(!s.equippedGearEver.includes(id))s.equippedGearEver.push(id);scan(s);return true;}
function stats(s,hero,base){let out={...base};for(const id of Object.values(s.equipment?.[hero]||{})){const g=gear[id];if(g)for(const [k,n] of Object.entries(g.stats))out[k]=(out[k]||0)+n;}const clocks=(s.clocks||[]).length;out.maxHp=Math.round(out.maxHp*(1+clocks*.012));out.atk=Math.round(out.atk*(1+clocks*.008));return out;}
const rarityRank={common:1,rare:2,epic:3,legendary:4};
const byName=(a,b)=>a.name.localeCompare(b.name);
function sortedGear(s,opts={}){
 const {sort='name',slot='all',rarity='all',availability='all',search=''}=opts,q=search.trim().toLowerCase(),qty=g=>s.gearBag[g.id]||0;
 const rows=Object.values(gear).filter(g=>(slot==='all'||g.slot===slot)&&(rarity==='all'||g.rarity===rarity)&&(availability!=='owned'||qty(g)>0)&&(availability!=='ready'||canForge(s,g))&&(!q||[g.name,g.slot,D.ENEMIES[g.source]?.name,g.rarity].join(' ').toLowerCase().includes(q)));
 const methods={name:byName,nameDesc:(a,b)=>byName(b,a),rarity:(a,b)=>rarityRank[b.rarity]-rarityRank[a.rarity],rarityAsc:(a,b)=>rarityRank[a.rarity]-rarityRank[b.rarity],quantity:(a,b)=>qty(b)-qty(a),slot:(a,b)=>slots.indexOf(a.slot)-slots.indexOf(b.slot),cheap:(a,b)=>a.cost-b.cost,expensive:(a,b)=>b.cost-a.cost,ready:(a,b)=>Number(canForge(s,b))-Number(canForge(s,a)),source:(a,b)=>(D.ENEMIES[a.source]?.name||'').localeCompare(D.ENEMIES[b.source]?.name||'')};
 for(const stat of ['maxHp','atk','def','spd'])methods[stat]=(a,b)=>(b.stats[stat]||0)-(a.stats[stat]||0);
 const cmp=methods[sort]||byName;return rows.sort((a,b)=>cmp(a,b)||byName(a,b));
}
function sortedMaterials(s,opts={}){
 const {sort='name',rarity='all',search=''}=opts,q=search.trim().toLowerCase(),qty=m=>s.materials[m.id]||0;
 const rows=Object.values(materials).filter(m=>qty(m)>0&&(rarity==='all'||(rarity==='rare')===m.rare)&&(!q||[m.name,D.ENEMIES[m.source]?.name].join(' ').toLowerCase().includes(q)));
 const methods={name:byName,nameDesc:(a,b)=>byName(b,a),quantity:(a,b)=>qty(b)-qty(a),quantityAsc:(a,b)=>qty(a)-qty(b),rarity:(a,b)=>Number(b.rare)-Number(a.rare),source:(a,b)=>(D.ENEMIES[a.source]?.name||'').localeCompare(D.ENEMIES[b.source]?.name||'')};
 return rows.sort((a,b)=>(methods[sort]||byName)(a,b)||byName(a,b));
}
FW.Progression={materials,gear,slots,sortedGear,sortedMaterials,hydrate,scan,drop,canForge,forge,equip,equippedCount,stats,extendMaps,logThreshold:16};
})();


