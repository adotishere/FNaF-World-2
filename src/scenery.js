(function () {
  const FW = window.FW2 = window.FW2 || {};
  // Coordinate hashing keeps decorations stable without affecting encounter RNG.
  function hash(c, r, salt = 0) {
    let h = Math.imul(c + 113, 73856093) ^ Math.imul(r + 71, 19349663) ^ Math.imul(salt + 5, 83492791);
    h ^= h >>> 13; h = Math.imul(h, 1274126177); return (h >>> 0) / 4294967296;
  }
  function ellipse(ctx, x, y, rx, ry, color) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  }
  const grassy = new Set(['hills', 'woods', 'lake']);
  const snowy = new Set(['dusting', 'christmas']);
  const magical = new Set(['flipside','subtunnel','geist','redlake']);
  // Original AI-rendered floor art mapped to actual collision-grid tiles.
  // Each region uses its own texture, preserving gameplay visibility and layout.
  const textures = {};
  let textureRevision = 0;
  for (const id of ['hills','woods','subtunnel','dusting','lake','redlake','funhouse','circus','yard','mine','flipside','geist','halloween','christmas','path','water']) {
    const img = new Image(); img.onload = () => { textureRevision++; };
    img.src = `assets/world-ground/${id}.jpg`; textures[id] = img;
  }
  function texturedGround(ctx,map,c,r,tile,size) {
    const id=tile==='W'?'water':tile==='P'?'path':map.biome;
    const img=textures[id];
    if(!img||!img.complete||!img.naturalWidth)return false;
    // Sample a repeating 8x8 tile patch, rather than stretching each texture over a tile.
    const n=8,sw=img.naturalWidth/n,sh=img.naturalHeight/n;
    ctx.drawImage(img,(c%n)*sw,(r%n)*sh,sw,sh,c*size,r*size,size,size);
    // Keep the original biome color identity, particularly red lake and snow paths.
    ctx.globalAlpha=tile==='W'?0.53:tile==='P'?0.48:0.22;
    ctx.fillStyle=tile==='W'?map.water:tile==='P'?map.path:map.bg;
    ctx.fillRect(c*size,r*size,size,size);ctx.globalAlpha=1;
    return true;
  }
  function ground(ctx, map, c, r, tile, size) {
    const x=c*size,y=r*size, checker=(r+c)%2===0;
    const textured=texturedGround(ctx,map,c,r,tile,size);
    if(!textured){ctx.fillStyle=tile==='W'?map.water:tile==='P'?map.path:map.bg;ctx.fillRect(x,y,size,size);}
    if(tile==='W'){
      // Gentle static color variation is underneath the animated water.
      ctx.fillStyle=checker?'rgba(255,255,255,0.025)':'rgba(0,0,0,0.035)';
      ctx.fillRect(x,y,size,size);return;
    }
    const n=hash(c,r);
    ctx.fillStyle=n>0.52?'rgba(255,255,255,0.032)':'rgba(0,0,0,0.038)';
    ctx.fillRect(x,y,size,size);
    // Scattered small material irregularities instead of a heavy checkerboard.
    for(let i=0;i<(textured?1:3);i++){
      const a=x+4+hash(c,r,10+i)*32,b=y+4+hash(c,r,20+i)*32;
      ellipse(ctx,a,b,1+hash(c,r,30+i)*2.1,0.65+hash(c,r,40+i)*0.7,i%2?'rgba(0,0,0,0.10)':'rgba(255,255,255,0.12)');
    }
    if(tile==='P'){
      if(hash(c,r,88)<0.55) {
        const a=x+7+hash(c,r,2)*25,b=y+7+hash(c,r,3)*25;
        ellipse(ctx,a,b,2.2,1.1,'rgba(0,0,0,0.09)');
        ellipse(ctx,a-0.4,b-0.7,1.7,0.7,'rgba(255,255,255,0.17)');
      }
      return;
    }
    if(tile!=='.') return;
    if(grassy.has(map.biome)){
      const a=x+7+hash(c,r,5)*24,b=y+12+hash(c,r,6)*20;
      if(n<0.5){
        ellipse(ctx,a,b,6,2,'rgba(0,0,0,0.11)');
        ctx.strokeStyle=map.biome==='woods'?'#69a951':'#9ee66a';ctx.lineWidth=1.4;
        for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(a+i*2,b);ctx.quadraticCurveTo(a+i*4,b-4,a+i*6,b-6-hash(c,r,50+i)*3);ctx.stroke();}
      }
      if(n>0.86){
        const flowerColors=['#fff2b8','#ffadc9','#d1b3ff'];
        for(let i=0;i<2;i++){
          const fx=a+i*6-3, fy=b-i*4;
          ctx.strokeStyle='#246947';ctx.lineWidth=1.25;ctx.beginPath();ctx.moveTo(fx,fy+6);ctx.lineTo(fx,fy);ctx.stroke();
          for(let k=0;k<4;k++){const angle=k*Math.PI/2;ellipse(ctx,fx+Math.cos(angle)*2,fy+Math.sin(angle)*2,1.9,1.7,flowerColors[Math.floor(hash(c,r,11)*3)]);}
          ellipse(ctx,fx,fy,1.15,1.15,'#ffca45');
        }
      }
    }else if(snowy.has(map.biome)&&n<0.33){
      const a=x+8+hash(c,r,5)*24,b=y+10+hash(c,r,6)*20;
      ellipse(ctx,a,b+1,5.5,2.0,'rgba(40,88,125,0.18)');
      ellipse(ctx,a,b,4.7,2.1,'rgba(255,255,255,0.47)');
    }else if(magical.has(map.biome)&&n<0.22){
      const a=x+8+hash(c,r,5)*24,b=y+9+hash(c,r,6)*22;
      ellipse(ctx,a,b,5,2,'rgba(0,0,0,0.22)');
      ctx.globalAlpha=0.36;ctx.fillStyle=map.accent;
      ctx.beginPath();ctx.moveTo(a,b-8);ctx.lineTo(a+3,b-3);ctx.lineTo(a,b+1);ctx.lineTo(a-3,b-3);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
    }else if(n<0.3){
      const a=x+9+hash(c,r,5)*22,b=y+10+hash(c,r,6)*22;
      ellipse(ctx,a,b,3.0,1.7,'rgba(0,0,0,0.20)');
      ellipse(ctx,a-0.6,b-1,2.5,1.4,'rgba(255,255,255,0.15)');
    }
  }
  function stone(biome) {
    if(biome==='dusting')return 'rock_snow';
    if(biome==='christmas')return 'rock_christmas';
    if(biome==='halloween'||biome==='redlake')return 'rock_halloween';
    if(['mine','subtunnel','flipside','geist'].includes(biome))return 'rock_mine';
    return 'rock_dark';
  }
  function obstacle(ctx,map,c,r,tile,size) {
    if(tile!=='T'&&tile!=='R')return;
    const x=c*size,y=r*size;
    const shrub=tile==='T'&&grassy.has(map.biome);
    // Forest, meadow and waterfront vegetation; other biomes use local rock formations.
    const id=shrub?(map.biome==='woods'?'bush_woods':map.biome==='lake'?'bush_lake':'bush_hills'):stone(map.biome);
    const scale=0.95+hash(c,r,100)*0.09;
    const w=(shrub?46:44)*scale,h=(shrub?46:44)*scale;
    ellipse(ctx,x+size/2,y+size*0.77,w*0.35,5.5,'rgba(0,0,0,0.18)');
    if(!FW.Sprites.drawProp(ctx,id,x+size/2,y+(shrub?18:20),w,h)){
      ctx.fillStyle=map.wall;ctx.beginPath();
      if(shrub)ctx.arc(x+20,y+18,17,0,Math.PI*2);else ctx.roundRect(x+2,y+3,size-4,size-6,8);
      ctx.fill();
    }
  }
  FW.Scenery={ground,obstacle,getTextureRevision:()=>textureRevision};
})();
