(function(){
const FW=window.FW2,TAU=Math.PI*2;
FW.AttackArt=Array.from({length:16},(_,i)=>{if(typeof Image==='undefined')return null;const img=new Image();img.src='assets/attack-effects/'+i+'.jpg';return img;});
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));const ease=x=>1-(1-x)**3;
function mode(name,kind,icon){if(kind==='heal'||kind==='reviveHeal'||kind==='revive')return 'restore';if(kind==='guard')return 'shield';if(kind==='buff')return /time|temporal|eternity/.test(name)?'time':'aura';if(/byte projectile/.test(name))return 'micro';if(/beam|laser|ray/.test(name)||icon===12)return 'beam';if(/shock|lightning|electric/.test(name)||icon===2)return 'lightning';if(/claw|bite|slash|cleave|shred|saw/.test(name)||icon===0||icon===14)return 'slash';if(/poison|toxic|slime/.test(name)||icon===6)return 'cloud';if(/ice|frost|blizzard|snow/.test(name)||icon===5)return 'ice';if(/glitch|void|cosmic|judgment|nova|rupture/.test(name)||icon===3||icon===11)return 'rift';return 'projectile';}
function art(c,icon,x,y,w,h,angle,alpha){const img=FW.AttackArt[icon];if(!img?.complete||!img.naturalWidth)return;c.save();c.globalAlpha=clamp(alpha);c.translate(x,y);c.rotate(angle);c.drawImage(img,-w/2,-h/2,w,h);c.restore();}
function ring(c,x,y,rx,ry,a,col,width=2,rotation=0){if(rx<1||ry<1||a<=0)return;c.save();c.globalAlpha=clamp(a);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.ellipse(x,y,rx,ry,rotation,0,TAU);c.stroke();c.restore();}
function glow(c,x,y,r,a,col){if(r<1||a<=0)return;c.save();c.globalAlpha=clamp(a);const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.18,col);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();}
function line(c,points,col,w,alpha){if(alpha<=0)return;c.save();c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.globalAlpha=clamp(alpha);c.beginPath();for(let i=0;i<points.length;i++){const p=points[i];i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);}c.stroke();c.restore();}
function draw(c,f){const p=clamp(f.t/f.dur),x1=f.x1,y1=f.y1,x2=f.x2,y2=f.y2;if(![x1,y1,x2,y2].every(Number.isFinite))return;const dx=x2-x1,dy=y2-y1,ang=Math.atan2(dy,dx),m=f.mode||mode(f.name||'',f.kind,f.icon),col=f.color||'#5be0ff',seed=f.seed||.8,fade=clamp((1-p)*3),travel=clamp((p-.08)/.26),v=ease(travel),impact=clamp((p-.26)/.74),x=x1+dx*v,y=y1+dy*v;const small=m==='micro';c.save();c.globalCompositeOperation='screen';
 if(small){glow(c,x,y,12,fade,col);line(c,[[x-dx*.03,y-dy*.03],[x,y]],col,3,fade);if(p>.3)ring(c,x2,y2,14+impact*20,8+impact*12,fade,col,1.5);c.restore();return;}
 if(m==='restore'||m==='shield'||m==='aura'||m==='time'){
   const rad=30+60*Math.sin(Math.PI*p);art(c,f.icon,x2,y2,rad*1.9,rad*1.9,p*(m==='time'?TAU:1.8),fade*.8);glow(c,x2,y2,rad,Math.sin(Math.PI*p)*.32,col);
   for(let k=0;k<3;k++)ring(c,x2,y2+(m==='restore'?20-p*70:k*8-10),rad*(.60+k*.13),rad*(m==='shield'?.92:.31),fade*.85,col,2+k*.6,p*2+k*.5);
   for(let i=0;i<10;i++){const a=i*TAU/10+seed+p*(m==='time'?-4:3),r=32+16*Math.sin(p*TAU+i),px=x2+Math.cos(a)*r,py=y2+Math.sin(a)*r*.55-35*p;glow(c,px,py,4+2*Math.sin(i+p*6),fade*.7,col);}
   if(m==='time'){for(let i=0;i<12;i++){const a=TAU*i/12+p*4;line(c,[[x2+Math.cos(a)*46,y2+Math.sin(a)*46],[x2+Math.cos(a)*58,y2+Math.sin(a)*58]],'#c8f8ff',2,fade);}}
   c.restore();return;
 }
 if(p<.23){const charge=clamp(p/.16);ring(c,x1,y1,9+charge*27,8+charge*24,1-charge*.45,col,3);glow(c,x1,y1,30+charge*15,.45*(1-p),col);}
 if(m==='beam'||m==='lightning'||m==='rift'){
   if(p>.08&&p<.65){const power=Math.sin(Math.PI*clamp((p-.08)/.57));if(m==='lightning'){for(let j=0;j<3;j++){const pts=[[x1,y1]];for(let k=1;k<9;k++){const f2=k/9,shift=Math.sin(k*4.7+j*11+Math.floor(p*25)*2+seed)*20*power;pts.push([x1+dx*f2-Math.sin(ang)*shift,y1+dy*f2+Math.cos(ang)*shift]);}pts.push([x2,y2]);line(c,pts,col,8-j*2,power*.65);line(c,pts,'#fff',2,power);}}else{line(c,[[x1,y1],[x,y]],col,20*power+2,power*.75);line(c,[[x1,y1],[x,y]],'#fff',5*power+1,power);if(m==='rift')for(let k=0;k<4;k++){const f2=k/4;ring(c,x1+(x-x1)*f2,y1+(y-y1)*f2,18+20*power,8+15*power,power,col,2,ang+Math.PI/2);}}}
 }else if(m==='slash'){
   if(p>.12&&p<.55){for(let k=0;k<3;k++){const q=clamp((p-.12-k*.035)/.28);c.save();c.globalAlpha=(1-q)*.88;c.strokeStyle=k===1?'#fff':col;c.lineWidth=9-k*2;c.beginPath();c.ellipse(x2,y2,45+q*25,24+q*16,ang+seed*.5,-1.9+q*2,1.5+q*2);c.stroke();c.restore();}art(c,f.icon,x2,y2,140*(.5+travel*.5),110,ang+Math.PI*.25,fade);}
 }else if(p<.47){for(let k=0;k<4;k++){const z=clamp(travel-k*.052),q=ease(z),tx=x1+dx*q,ty=y1+dy*q-Math.sin(q*Math.PI)*(m==='ice'?18:32);const r=6+22*(1-k/5);art(c,f.icon,tx,ty,r*2.0,r*2.0,ang+p*4,(1-k*.2)*fade);glow(c,tx,ty,r,.22*(1-k*.2),col);}}
 if(p>.23){const radius=(m==='rift'?155:m==='cloud'?120:100),r=22+radius*ease(impact);const bright=Math.sin(Math.PI*clamp(impact*1.4));glow(c,x2,y2,r*.85,Math.max(0,bright)*.43,col);art(c,f.icon,x2,y2,r*1.4,r*1.4,seed+impact*(m==='rift'?2.8:.75),fade*.75);ring(c,x2,y2,r,r*.62,fade*.9,col,3*(1-impact)+.8);ring(c,x2,y2,r*.73,r*.44,fade*.7,'#fff',2);for(let i=0;i<10;i++){const a=i*TAU/10+seed,dist=impact*(45+(i%4)*12),px=x2+Math.cos(a)*dist,py=y2+Math.sin(a)*dist;line(c,[[px,py],[px+Math.cos(a)*(8+14*(1-impact)),py+Math.sin(a)*(8+14*(1-impact))]],i%3?'#fff':col,2.3,fade*.8);if(m==='ice')art(c,5,px,py,14,22,a,fade*.8);if(m==='cloud')glow(c,px,py,18,fade*.18,col);}}
 c.restore();}
FW.AttackFX={mode,draw};
})();
