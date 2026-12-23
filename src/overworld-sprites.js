(function(){
'use strict';
const FW=window.FW2, cache=new Map(),skinCache=new Map(),LIMIT=192,SIZE=112;
const directions=['down','down-right','right','up-right','up','up-left','left','down-left'];
const diagonal=Math.SQRT1_2;
const vectors={down:[0,1],'down-right':[diagonal,diagonal],right:[1,0],'up-right':[diagonal,-diagonal],up:[0,-1],'up-left':[-diagonal,-diagonal],left:[-1,0],'down-left':[-diagonal,diagonal]};
function direction(dx,dy,previous='down'){
 if(!dx&&!dy)return directions.includes(previous)?previous:'down';
 const octant=(Math.round(Math.atan2(dx,dy)/(Math.PI/4))+8)%8;
 return directions[octant];
}
function tint(hex,amount){
 const h=hex.replace('#','');const n=parseInt(h.length===3?h.split('').map(c=>c+c).join(''):h,16);
 const rgb=hex.startsWith('rgb(')?hex.match(/\d+/g).map(Number):[n>>16&255,n>>8&255,n&255];
 const c=rgb.map(v=>Math.round(Math.max(0,Math.min(255,amount>=0?v+(255-v)*amount:v*(1+amount)))));
 return 'rgb('+c.join(',')+')';
}
// Each pose is a small orthographic render of an articulated toy figure.
function makeFrame(id,dir,step){
 const data=FW.Data.CHARACTERS[id];if(!data)return null;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=SIZE;
 const c=canvas.getContext('2d'),yaw=Math.max(0,directions.indexOf(dir))*Math.PI/4,cs=Math.cos(yaw),sn=Math.sin(yaw),parts=[];
 const body=data.body||'#8d9aa8',belly=data.belly||'#c0c8d1',accent=data.accent||'#202635',eye=data.eye||'#a8e7ff',dark='#28303b';
 const bunny=/bonnie|springtrap/.test(id),fox=/foxy|mangle/.test(id),bird=/chica/.test(id),bear=/freddy|fredbear|nightmare$/.test(id),mask=/puppet|nightmarionne|ennard/.test(id),clown=/circus_baby|balloon_boy/.test(id),god=id==='god',night=/nightmare|grim_|jack_o/.test(id),toy=/toy_|funtime|mangle/.test(id);
 const gait=step<0?0:Math.sin(step*Math.PI/2),bob=step<0?0:Math.abs(gait)*1.4;
 function proj(x,y,z){const zc=z*cs-x*sn;return [56+x*cs+z*sn, y+zc*.13-bob,zc];}
 function ell(x,y,z,rx,ry,rz,color,layer=0){
  const p=proj(x,y,z),w=Math.max(1,Math.hypot(rx*cs,rz*sn));parts.push({depth:p[2]+layer,draw(){
   const gr=c.createRadialGradient(p[0]-w*.27,p[1]-ry*.34,0,p[0],p[1],Math.max(w,ry)*1.08);gr.addColorStop(0,tint(color,.34));gr.addColorStop(.54,color);gr.addColorStop(1,tint(color,-.42));
   c.beginPath();c.ellipse(p[0],p[1],w,ry,0,0,Math.PI*2);c.fillStyle=gr;c.fill();c.lineWidth=1.1;c.strokeStyle=tint(color,-.65);c.stroke();
  }});
 }
 function poly(points,color,layer=0){const p=points.map(q=>proj(...q)),depth=p.reduce((a,v)=>a+v[2],0)/p.length+layer;parts.push({depth,draw(){c.beginPath();p.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=tint(color,-.55);c.lineWidth=1;c.stroke();}});}
 // Joints, arms, and legs swing in opposite pairs.
 for(const side of [-1,1]){
  const l=side*gait*6,a=-l;
  ell(side*9,77,l*.6,7,11,7,body);
  ell(side*9,91,l,8.5,7,11,belly);
  ell(side*18,53,0,7,7,7,body);
  ell(side*21,64,a*.5,6.5,9,6.5,body);
  ell(side*21,73,a,6.6,6,6.8,fox&&side===1?'#a8b1b8':belly);
 }
 ell(0,60,0,18,20,13,body);
 ell(0,62,11,12,13,4,belly,1);
 ell(0,48,14,5,3.5,2.5,accent,2);
 if(bear||bunny||fox||toy){ell(-7,47,14,6,3.5,2,accent,2);ell(7,47,14,6,3.5,2,accent,2);}
 for(let j=0;j<2;j++)ell(0,57+j*7,14,2.1,2.1,1.4,accent,2);
 // Rear panel and small tail, visible from behind only.
 ell(0,63,-12,9,11,2.2,tint(body,-.22),-1);
 ell(0,66,-14,2.3,2.3,1.6,accent,-1);
 if(bunny||bear||fox)ell(0,78,-15,fox?6:5,fox?10:5,fox?12:5,belly,-2);
 if(bunny){for(const side of [-1,1]){ell(side*10,14,0,5,14,5,body);ell(side*10,13,3,2.6,10,2,belly,1);}}
 else if(fox){for(const side of [-1,1]){poly([[side*18,29,0],[side*8,26,0],[side*14,7,0]],body);poly([[side*16,26,2],[side*10,25,2],[side*14,13,2]],belly,1);}}
 else if(bear){for(const side of [-1,1]){ell(side*17,25,0,7,7,5,body);ell(side*17,25,3,4,4,2,belly,1);}}
 else if(bird){for(const side of [-1,0,1])ell(side*5,15,0,4,8,4,body);}
 else if(clown&&id==='circus_baby'){for(const side of [-1,1])ell(side*22,26,-2,9,11,7,accent);}
 ell(0,35,0,21,19,16,body,0);
 if(mask||clown||god){ell(0,35,13,16,15,4,mask?'#e9e9ef':belly,1);}
 if(bear||bunny||fox){ell(0,42,16,13,8,8,belly,2);ell(0,38,23,4,3,3,dark,3);}
 else if(bird){ell(0,42,17,11,5,9,accent,2);ell(0,47,18,8,2.5,7,accent,2);}
 if(cs>-.25){for(const side of [-1,1]){if(dir==='right'&&side===1||dir==='left'&&side===-1)continue;ell(side*8,31,14,5.1,5.6,3,mask?dark:'#f6f6f8',2);ell(side*8,31,17.3,2.9,3,1.2,eye,3);ell(side*8,31,18.3,1.35,1.65,.8,dark,4);ell(side*8-1,30,19,0.8,0.8,.4,'#ffffff',5);if(toy||clown)ell(side*13,39,13,4,4,1.8,accent,2);}}
 if(bear&&!id.startsWith('santa')){ell(0,18,0,12,3,9,accent,1);ell(0,10,0,8,8,7,accent,1);ell(0,5.5,0,8,2.5,7,tint(accent,.3),1);}
 if(id==='santa_freddy'||id==='elf_chica'){ell(0,17,0,15,4,13,belly,1);poly([[-13,16,0],[13,16,0],[3,1,0]],accent,1);ell(3,2,0,4,4,4,belly,1);}
 if(id==='balloon_boy'||id==='ennard'){ell(0,18,0,16,6,13,accent,1);ell(0,12,0,4,5,4,belly,1);}
 if(night&&cs>-.25){for(const side of [-1,1])ell(side*7,47,20,2,3,1.5,'#e6d9bd',4);}
 if(god){
  for(const side of [-1,1]){poly([[0,54,-8],[side*32,43,-10],[side*22,77,-14],[side*8,68,-8]],'#e3d6a0',-2);ell(side*14,23,0,5,8,4,belly,1);}
  ell(0,59,14,6,6,2,accent,2);parts.push({depth:-20,draw(){c.beginPath();c.ellipse(56,10,24,6,0,0,Math.PI*2);c.strokeStyle='#ffe19a';c.lineWidth=2.5;c.stroke();}});
 }
 if(/withered|springtrap|phantom/.test(id)){ell(-12,62,8,3,5,2,dark,2);}
 parts.sort((a,b)=>a.depth-b.depth);for(const p of parts)p.draw();
 return canvas;
}
function frame(id,dir,step){const key=id+'|'+dir+'|'+step;if(cache.has(key)){const item=cache.get(key);cache.delete(key);cache.set(key,item);return item;}const item=makeFrame(id,dir,step);if(item){cache.set(key,item);if(cache.size>LIMIT)cache.delete(cache.keys().next().value);}return item;}
function texturedFrame(img,id,dir,step,skin){
 const material=FW.Sprites.getSkinMaterial?.(skin?.id);if(!material)return null;
 const key=id+'|'+dir+'|'+step+'|'+skin.id;if(skinCache.has(key)){const item=skinCache.get(key);skinCache.delete(key);skinCache.set(key,item);return item;}
 const out=document.createElement('canvas');out.width=out.height=SIZE;const c=out.getContext('2d');
 c.filter=skin.filter||'none';c.drawImage(img,0,0);c.filter='none';c.globalCompositeOperation='source-atop';c.globalAlpha=.48;c.drawImage(material,0,0,SIZE,SIZE);
 c.globalCompositeOperation='multiply';c.globalAlpha=.25;c.drawImage(img,0,0);c.globalCompositeOperation='destination-in';c.globalAlpha=1;c.drawImage(img,0,0);c.globalCompositeOperation='source-over';
 skinCache.set(key,out);if(skinCache.size>96)skinCache.delete(skinCache.keys().next().value);return out;
}
function draw(ctx,id,x,y,size,dir='down',moving=false,time=0,sprint=false){
 const step=moving?Math.floor(time*(sprint?13:8))%4:-1,img=frame(id,dir,step);
 if(!img){FW.Sprites.drawHero(ctx,id,x,y,size,{time,facing:dir.includes('left')?-1:1});return;}
 const dim=size*1.68,skin=FW.Sprites.getSkinInfo(id),textured=skin?texturedFrame(img,id,dir,step,skin):null;
 FW.Sprites.drawShadow(ctx,x,y+dim*.35,dim*.23,dim*.07);ctx.save();
 if(skin?.glow){ctx.shadowColor=skin.glow;ctx.shadowBlur=7;}
 const filter=textured?(skin.animatedHue?'hue-rotate('+Math.round(time*120)%360+'deg)':''):FW.Sprites.getSkinCssFilter(id,time);if(filter)ctx.filter=filter;
 ctx.drawImage(textured||img,x-dim/2,y-dim*.56,dim,dim);ctx.restore();
}
FW.OverworldSprites={direction,draw,frame,directions,vectors};
})();



