(function(){
'use strict';
const FW=window.FW2,U=FW.UI,D=FW.Data,E=FW.GachaEconomy,$=id=>document.getElementById(id);
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;};
const btn=(txt,fn,cls='btn btn-ghost')=>{const b=el('button',cls,txt);b.type='button';b.onclick=fn;return b;};
const star=n=>'★'.repeat(n);
const state=()=>FW.Game.state;
const persist=()=>{FW.Game.autoSave();U.updateHUD(state(),FW.Game.maps[state().currentMap]);};
const select=(label,opts,value,change)=>{const w=el('label','summon-filter',label),s=el('select');for(const [k,v] of opts){const o=el('option','',v);o.value=k;s.append(o);}s.value=value;s.onchange=()=>change(s.value);w.append(s);return w;};
const rarityOpts=[['all','All rarities'],...Object.entries(E.stars).map(([r,n])=>[r,star(n)+' '+D.GACHA_CONFIG.rarities[r].label])];
U._summonFilters={collection:{sort:'owned',hero:'all',rarity:'all',ownership:'all',search:''},exchange:{sort:'rare',hero:'all',rarity:'all',ownership:'missing',search:''}};
U.openGacha=function(view='banner'){if(!state())return;for(const id of ['party-dialog','store-dialog'])if($(id)?.open)$(id).close();E.init(state());this._summonView=view;this._summonPage=0;this.renderGacha();const d=$('gacha-dialog');if(d&&!d.open)d.showModal();};
U.renderGacha=function(){
 const s=state();if(!s)return;E.init(s);const root=$('gacha-hub-content'),wallet=$('gacha-wallet'),view=this._summonView||'banner';if(!root)return;
 wallet.replaceChildren(el('span','summon-token','● '+s.tokens.toLocaleString()+' Faz Tokens'),el('span','summon-shards','◆ '+s.prismShards.toLocaleString()+' Prism Shards'));
 $('gacha-hub-nav').replaceChildren(...[['banner','Summon'],['collection','Skin Collection'],['exchange','Prism Exchange'],['history','Last Pulls']].map(([k,v])=>btn(v,()=>{this._summonView=k;this._summonPage=0;this.renderGacha();},'summon-nav-btn'+(view===k?' active':''))));
 root.replaceChildren();
 if(view==='banner'){
  const hero=el('section','summon-banner'),copy=el('div','summon-banner-copy'),art=el('div','summon-banner-art');
  copy.append(el('p','summon-eyebrow','DIVINE CHARACTER BANNER'),el('h2','','GOD'),el('p','summon-tagline','Beyond the Flipside'),el('p','summon-odds','0.1% character unlock chance per pull'),el('p','summon-description','Summon skins from the entire collection. Every pull has a 1 in 1,000 chance to unlock God.'));
  const got=s.unlockedChars.includes('god');copy.append(el('span','badge '+(got?'green':'gold'),got?'GOD UNLOCKED':'FEATURED CHARACTER'));art.append(FW.Sprites.createSkinPreview('god',null,'summon-god','God'));
  hero.append(copy,art);root.append(hero);
  const actions=el('div','summon-actions'),pity=el('div','summon-pity'),bar=el('progress');bar.max=D.GACHA_CONFIG.pityMax;bar.value=Math.min(s.gachaPity,bar.max);
  pity.append(el('strong','','3★ or higher guarantee'),bar,el('span','info-meta',s.gachaPity+' / '+bar.max+' pulls toward guarantee · '+s.gachaPulls+' lifetime pulls in this save'));
  const single=btn('Summon ×1 · '+D.GACHA_CONFIG.singleCost+' T',()=>this.rollGacha(1,s),'btn btn-secondary'),ten=btn('Summon ×10 · '+D.GACHA_CONFIG.tenCost+' T',()=>this.rollGacha(10,s),'btn btn-primary');single.disabled=s.tokens<D.GACHA_CONFIG.singleCost;ten.disabled=s.tokens<D.GACHA_CONFIG.tenCost;actions.append(pity,single,ten);root.append(actions);
  const links=el('div','summon-footer');links.append(el('span','info-meta',s.ownedSkins.length+' / '+Object.keys(D.CHARACTERS).length*Object.keys(D.SKINS).length+' skins collected'),btn('Browse cards',()=>this.openGacha('collection')),btn('Exchange duplicates',()=>this.openGacha('exchange')));root.append(links);return;
 }
 if(view==='history'){
  const results=this._lastGachaRun===s.runId?this._lastGachaResults||[]:[];root.append(el('h2','','Last summon'));if(!results.length){root.append(el('p','info-meta','No recent pulls in this session.'));return;}
  const grid=el('div','summon-card-grid');for(const r of results){const c=el('div','summon-card rarity-'+r.rarity);c.append(FW.Sprites.createSkinPreview(r.charId,r.skinId,'summon-card-art'),el('strong','',r.god?'God':D.SKINS[r.skinId].name),el('span','info-meta',D.CHARACTERS[r.charId].name),el('span','badge '+(r.isNew?'green':'gold'),r.isNew?'NEW':r.shards?'+'+r.shards+' shards':'+'+r.refund+' tokens'));grid.append(c);}root.append(grid);return;
 }
 const exchange=view==='exchange',f=this._summonFilters[view];
 if(exchange){const box=el('section','exchange-feature'),text=el('div');text.append(el('h2','','Prism Exchange'),el('p','info-meta','Duplicate rewards: 3★ = 1 shard · 4★ = 5 shards · God = 50 shards'),el('p','info-meta','Skin prices: 1★ = 2 · 2★ = 5 · 3★ = 10 · 4★ = 25 shards'));const god=btn(s.unlockedChars.includes('god')?'God already unlocked':'Unlock God · 250 ◆',()=>this.inspectSkin('god',null),'btn btn-primary');god.disabled=s.unlockedChars.includes('god');box.append(text,god);root.append(box);}
 const filters=el('div','summon-filters'),change=(k,v)=>{f[k]=v;this._summonPage=0;renderCards();};
 const search=el('input');search.type='search';search.placeholder='Search skins or characters';search.setAttribute('aria-label','Search skins or characters');search.value=f.search;search.oninput=()=>change('search',search.value);
 filters.append(search,select('Character',[['all','All characters'],...Object.values(D.CHARACTERS).map(c=>[c.id,c.name])],f.hero,v=>change('hero',v)),select('Rarity',rarityOpts,f.rarity,v=>change('rarity',v)),select('Ownership',[['all','All skins'],['owned','Owned'],['missing','Missing'],['equipped','Equipped']],f.ownership,v=>change('ownership',v)),select('Sort',[['owned','Owned first'],['rare','Highest rarity'],['common','Lowest rarity'],['hero','Character A–Z'],['skin','Skin A–Z'],['recent','Recently acquired']],f.sort,v=>change('sort',v)));
 const listing=el('div','summon-listing');root.append(filters,listing);
 const renderCards=()=>{const cards=E.cards(s,f),pages=Math.max(1,Math.ceil(cards.length/24));this._summonPage=Math.min(pages-1,Math.max(0,this._summonPage||0));listing.replaceChildren();const grid=el('div','summon-card-grid');
  for(const c of cards.slice(this._summonPage*24,this._summonPage*24+24)){const card=btn('',()=>this.inspectSkin(c.charId,c.skinId),'summon-card rarity-'+c.rarity+(c.owned?' owned':' missing'));card.append(el('span','summon-card-stars',star(c.stars)),FW.Sprites.createSkinPreview(c.charId,c.skinId,'summon-card-art',c.hero+' '+c.name),el('strong','',c.name),el('span','info-meta',c.hero),el('span','summon-card-status',c.equipped?'EQUIPPED':c.owned?'OWNED':exchange?c.price+' ◆':'MISSING'));grid.append(card);}
  const nav=el('div','summon-pagination'),prev=btn('← Previous',()=>{this._summonPage--;renderCards();}),next=btn('Next →',()=>{this._summonPage++;renderCards();});prev.disabled=this._summonPage===0;next.disabled=this._summonPage>=pages-1;nav.append(prev,el('span','info-meta',cards.length+' results · Page '+(this._summonPage+1)+' / '+pages),next);listing.append(grid);if(!cards.length)listing.append(el('p','info-meta','No cards match those filters.'));listing.append(nav);};renderCards();
};
U.inspectSkin=function(charId,skinId){
 const s=state(),ch=D.CHARACTERS[charId],sk=D.SKINS[skinId],god=charId==='god'&&!skinId;if(!ch||(!sk&&!god))return;
 const owned=god?s.unlockedChars.includes('god'):s.ownedSkins.includes(charId+'__'+skinId),cost=god?E.prices.god:E.prices[sk.rarity],rarity=god?'legendary':sk.rarity,root=$('skin-inspect-content'),dialog=$('skin-inspect-dialog');
 root.replaceChildren();$('skin-inspect-title').textContent=god?'God':ch.name+' · '+sk.name;
 const layout=el('div','inspect-layout'),viewer=el('div','inspect-viewer'),stage=el('div','inspect-card-stage'),rotor=el('div','inspect-rotor'),front=el('div','inspect-face inspect-front rarity-'+rarity),back=el('div','inspect-face inspect-back rarity-'+rarity);front.append(el('span','summon-card-stars',god?'DIVINE':star(E.stars[rarity])),FW.Sprites.createSkinPreview(charId,skinId,'inspect-art',ch.name),el('h2','',god?'God':sk.name),el('p','',ch.name));back.append(el('span','inspect-back-symbol','◆'),el('h2','',god?'God':sk.name),el('p','',god?'Divine character · 1 in 1,000':sk.desc),el('p','info-meta',owned?'Collected':'Not yet collected'));rotor.append(front,back);stage.append(rotor);
 let yaw=0,pitch=0,drag=null;const range=el('input');range.type='range';range.min='-180';range.max='180';range.value='0';range.setAttribute('aria-label','Rotate card');const rotate=()=>{yaw=((yaw+180)%360+360)%360-180;rotor.style.transform='rotateX('+pitch+'deg) rotateY('+yaw+'deg)';range.value=String(yaw);};range.oninput=()=>{yaw=Number(range.value);rotate();};stage.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY};stage.setPointerCapture?.(e.pointerId);};stage.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag.x)*.7;pitch=Math.max(-32,Math.min(32,pitch-(e.clientY-drag.y)*.35));drag={x:e.clientX,y:e.clientY};rotate();};stage.onpointerup=stage.onpointercancel=()=>drag=null;
 const controls=el('div','inspect-controls');controls.append(btn('Flip card',()=>{yaw+=180;rotate();}),range,btn('Reset',()=>{yaw=pitch=0;rotate();}));viewer.append(stage,controls,el('p','info-meta','Drag to rotate, or use the slider. Flip to see the card back.'));
 const info=el('section','inspect-info');info.append(el('span','badge '+(owned?'green':'gold'),owned?'COLLECTED':'MISSING'),el('h2','',god?'God':sk.name),el('p','',god?'A divine character beyond the Flipside.':sk.desc),el('p','info-meta',god?'Character unlock':ch.name+' · '+star(E.stars[rarity])+' '+D.GACHA_CONFIG.rarities[rarity].label));
 if(owned&&!god){const equipped=s.equippedSkins[charId]===skinId;info.append(btn(equipped?'Unequip skin':'Equip skin',()=>{if(equipped)delete s.equippedSkins[charId];else s.equippedSkins[charId]=skinId;persist();this.renderGacha();this.inspectSkin(charId,skinId);},'btn btn-primary'));}
 if(!owned){const locked=!god&&charId==='god'&&!s.unlockedChars.includes('god');const buy=btn('Redeem · '+cost+' ◆',()=>{if(E.redeem(s,charId,skinId)){persist();this.renderGacha();this.inspectSkin(charId,skinId);}},'btn btn-primary');buy.disabled=locked||s.prismShards<cost;info.append(el('p','summon-shards','Wallet: '+s.prismShards+' ◆'),buy);if(locked||s.prismShards<cost)info.append(el('p','info-meta',locked?'Unlock God before redeeming his skins.':'You need '+(cost-s.prismShards)+' more Prism Shards.'));}
 layout.append(viewer,info);root.append(layout);if(!dialog.open)dialog.showModal();
};
})();
