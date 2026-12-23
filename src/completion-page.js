(function(){
  const C=window.FW2.Completion,$=id=>document.getElementById(id);
  const source=$('archive-source'),filter=$('archive-filter'),search=$('archive-search');
  let selected='endingVariants',snap={},summary={groups:[]};
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
  function details(){
    const g=summary.groups.find(x=>x.field===selected)||summary.groups[0];
    if(!g)return;
    $('archive-category-title').textContent=g.name+' • '+g.done+'/'+g.total;
    const q=search.value.trim().toLowerCase(),mode=filter.value;
    const entries=g.items.filter(i=>{const done=C.has(snap,g.field,i.id);return (!q||i.label.toLowerCase().includes(q))&&(mode==='all'||mode==='done'&&done||mode==='missing'&&!done);});
    const wrap=$('archive-entries');wrap.replaceChildren();
    $('archive-results').textContent=entries.length+' matching entries';
    for(const i of entries){
      const done=C.has(snap,g.field,i.id),row=el('div','archive-entry'+(done?' done':''));
      row.append(el('span','indicator',done?'✓':'○'));
      if(['craftedGear','equippedGearEver','materialsEver'].includes(g.field)){const def=window.FW2.Progression?.gear[i.id]||window.FW2.Progression?.materials[i.id];if(def){const img=el('img');img.src='assets/gear-icons/'+def.icon+'.jpg';img.alt='';img.loading='lazy';row.append(img);}}else if(g.field==='ownedSkins'){
        const img=el('img');img.src='assets/skin-materials/'+i.skin+'.jpg';img.alt='';img.loading='lazy';img.onerror=()=>img.remove();row.append(img);
      }else if(g.field==='seenEnemies'||g.field==='unlockedChars'){
        const img=el('img');img.src=(g.field==='seenEnemies'?'assets/enemies/':'assets/sprites/')+i.id+'.png';img.alt='';img.loading='lazy';img.onerror=()=>img.remove();row.append(img);
      }
      row.append(el('span','',i.label));wrap.appendChild(row);
    }
    if(!entries.length)wrap.append(el('p','archive-note','No matching entries.'));
  }
  function render(){
    const prev=source.value,list=C.runs();source.replaceChildren(el('option','','All recorded runs'));source.options[0].value='lifetime';
    list.forEach((r,i)=>{const opt=el('option','','Run '+(list.length-i)+' — '+r.modes.join(', ')+' — '+r.status);opt.value=r.id;source.appendChild(opt);});
    source.value=Array.from(source.options).some(o=>o.value===prev)?prev:'lifetime';
    snap=C.snapshot(source.value);summary=C.summary(snap);
    $('archive-percent').textContent=summary.percent.toFixed(1)+'%';
    $('archive-count').textContent=summary.done+' / '+summary.total+' unique objectives';
    $('archive-run-count').textContent=list.length+' recorded run'+(list.length===1?'':'s')+' • '+(snap.endingsSeen||[]).length+'/50 ending types';
    $('archive-total').max=summary.total;$('archive-total').value=summary.done;
    const cat=$('archive-categories');cat.replaceChildren();
    summary.groups.forEach(g=>{let b=el('button','archive-category');b.type='button';b.setAttribute('aria-pressed',String(g.field===selected));const p=el('progress');p.max=g.total;p.value=g.done;b.append(el('small','',g.name),el('strong','',g.done+' / '+g.total),p);b.addEventListener('click',()=>{selected=g.field;render();});cat.appendChild(b);});
    const rs=$('archive-runs');rs.replaceChildren();list.forEach((r,i)=>{const row=el('div','archive-run');row.append(el('strong','','Run '+(list.length-i)+' · '+r.modes.join(', ')),el('small','',r.status+' · '+new Date(r.updatedAt).toLocaleDateString()),el('small','',(r.progress.battlesWon||0)+' victories · '+(r.progress.endingVariants||[]).length+' ending variants'));rs.appendChild(row);});
    if(!list.length)rs.append(el('p','archive-note','No recorded runs yet.'));
    details();
  }
  source.addEventListener('change',render);filter.addEventListener('change',details);search.addEventListener('input',details);$('archive-refresh').addEventListener('click',render);
  window.addEventListener('storage',e=>{if(e.key===C.KEY||e.key?.startsWith('fw2_save_slot_'))render();});
  render();
})();
