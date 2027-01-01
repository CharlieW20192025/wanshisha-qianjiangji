/* 鹤刃行 · all gameplay geometry comes from CraneCombat.
 * Portrait rotates the playing field, not the phone, actors, text or controls. */
(function(){
'use strict';
const C=window.CraneCombat;
const {W,H,clamp,angle,distance,offset}=C;
const PI=Math.PI,TAU=2*PI;
const gold='#ffdc79',ice='#92ffe6',red='#ff6753',white='#fff8de';
const art='ink/crane-edge/';
const common=['maple','snow','ember','guard','shadow','lords','seals','relics'];
const names=[...common,...C.WEAPONS.map(w=>w.id)];
const images=new Map();
// Keep frequently reused sprites decoded. HTMLImageElement.decode alone
// can still force a synchronous decode when Chromium commits a canvas.
const maps=new Set(['cover','maple','snow','ember',...C.Road.REGIONS.map(r=>r.art)]);
function imageSource(url,key){
  return new Promise((resolve,reject)=>{
    const img=new Image();
    img.decoding='async';
    img.onload=()=>resolve(img);
    img.onerror=()=>reject(Error('暂时无法读取 '+key+'，请检查本地资源或网络。'));
    img.src=url;
  });
}
async function readArt(key){
  const url=art+key+'.webp';
  if(!maps.has(key)&&typeof createImageBitmap==='function'){
    if(location.protocol!=='file:'){
      try{
        const res=await fetch(url);
        if(res.ok)return await createImageBitmap(await res.blob());
      }catch(_){}
    }
    const source=await imageSource(url,key);
    try{return await createImageBitmap(source)}catch(_){return source}
  }
  return imageSource(url,key);
}
function load(key){
  if(images.has(key))return images.get(key);
  const work=readArt(key).catch(error=>{
    if(images.get(key)===work)images.delete(key);
    throw error;
  });
  images.set(key,work);return work;
}
function releaseArt(){
  for(const work of images.values())work.then(asset=>asset.close?.(),()=>{});
  images.clear();
}
async function preload(keys=names){
  const entries=await Promise.all(keys.map(async k=>[k,await load(k)]));
  return Object.fromEntries(entries);
}
const weapon=w=>C.WEAPONS[w].id;
const rect=(x,y,w,h,px=.5,py=.95)=>({x,y,w,h,px,py});
const anchors=[.63,.61,.61,.61,.59,.50,.42,.46,.55,.55,.55,.54,.61,.40,.53,.55];
const heroine=Array.from({length:16},(_,i)=>rect((i%4)*313.5,(i>>2)*313.5,313,313,anchors[i],i<4?.93:i<8?.93:i<12?.91:.91));
function heroFrame(w,i){
  if(i===6&&w!==2)return {...rect(600,326,350,293,.434,.92),cut:[950,482,931,590,-1]};
  if(i===7&&w!==2)return {...rect(935,335,318,282,.48,.936),cut:[951,482,935,510,1]};
  if(i===5)return rect(314,320,278,295,.5,.955);
  if(i===13&&w===0)return {...rect(312,950,338,295,.44,.927),cut:[650,1060,609,1087,-1]};
  if(i===10)return rect(627,624,309,304,.48,.91);
  if(i===14)return {...rect(622,1006,319,229,.52,.93),cut:[654,1064,622,1083,1]};
  if(i===12)return rect(2,939,292,301,.60,.95);
  return heroine[i];
}
const tile=(i,n,m,img)=>rect(Math.round(i%n*img.width/n),Math.round(Math.floor(i/n)*img.height/m),Math.floor(img.width/n),Math.floor(img.height/m));
const enemies=[
  [0,0,315,317],[323,0,314,317],[651,0,310,314],[973,0,372,320],[1346,0,273,317],
  [0,328,308,307],[315,328,327,311],[649,325,291,310],[955,323,323,313],[1303,323,315,315],
  [0,655,304,308],[315,655,308,305],[637,655,323,307],[968,655,343,310],[1315,655,301,313]
];
const masks=[
  [0,0,303,320],[315,0,317,317],[641,0,312,316],[960,0,371,314],[1332,0,287,325],
  [0,328,311,311],[315,328,315,311],[641,325,312,314],[977,323,340,316],[1322,330,296,309],
  [0,648,306,322],[314,649,304,321],[625,645,330,325],[963,650,365,315],[1329,645,289,325]
];
const bosses=[
  [0,0,320,285],[326,0,316,284],[644,0,320,282],[970,0,334,283],[1306,0,312,282],
  [0,295,301,314],[301,298,346,312],[616,284,322,321],[944,289,375,322],[1288,288,330,318],
  [0,626,314,331],[319,624,310,332],[629,613,298,340],[926,622,390,332],[1290,610,329,351]
];
// A few sword and scarf poses require a polygon clip. Bake that mask at
// source resolution once, instead of applying a clip on the whole battlefield.
const cutFrames=new WeakMap();
function cutFrame(img,t){
  let bank=cutFrames.get(img);
  if(!bank){bank=new Map();cutFrames.set(img,bank)}
  const id=t.x+':'+t.y;
  if(bank.has(id))return bank.get(id);
  const tile=document.createElement('canvas');tile.width=t.w;tile.height=t.h;
  const c=tile.getContext('2d');
  if(!c)return null;
  const [x0,y0,x1,y1,side]=t.cut,other=side>0?t.w:0;
  c.beginPath();c.moveTo(other,0);c.lineTo(x0-t.x,0);c.lineTo(x0-t.x,y0-t.y);
  c.lineTo(x1-t.x,y1-t.y);c.lineTo(x1-t.x,t.h);c.lineTo(other,t.h);c.closePath();
  c.clip();c.drawImage(img,t.x,t.y,t.w,t.h,0,0,t.w,t.h);
  bank.set(id,tile);return tile;
}
function drawTile(ctx,img,t,x,y,h,face=1,alpha=1){
  const width=h*t.w/t.h,cut=t.cut&&cutFrame(img,t);
  if(face===1&&(!t.cut||cut)){
    const old=ctx.globalAlpha;
    if(alpha!==1)ctx.globalAlpha=old*alpha;
    ctx.drawImage(cut||img,cut?0:t.x,cut?0:t.y,t.w,t.h,x-width*t.px,y-h*t.py,width,h);
    if(alpha!==1)ctx.globalAlpha=old;
    return;
  }
  ctx.save();ctx.translate(x,y);ctx.scale(face,1);ctx.globalAlpha*=alpha;
  if(t.cut&&!cut){
    // Some long weapons and trailing scarves share the same bounding rectangle.
    const [x0,y0,x1,y1,side]=t.cut,other=side>0?t.x+t.w:t.x;
    const point=(x,y)=>ctx.lineTo((x-t.x)*width/t.w-width*t.px,(y-t.y)*h/t.h-h*t.py);
    ctx.beginPath();point(other,t.y);point(x0,t.y);point(x0,y0);point(x1,y1);
    point(x1,t.y+t.h);point(other,t.y+t.h);ctx.closePath();ctx.clip();
  }
  ctx.drawImage(cut||img,cut?0:t.x,cut?0:t.y,t.w,t.h,-width*t.px,-h*t.py,width,h);
  ctx.restore();
}
function hero(ctx,img,w,frame,x,y,size,face=1,alpha=1){
  if(w>=3){
    const sheet=img[weapon(w)],cell=tile(frame,4,4,sheet);
    cell.px=.42;cell.py=.91;
    drawTile(ctx,sheet,cell,x,y,size*1.18,face,alpha);return;
  }
  const crop=heroFrame(w,frame);
  drawTile(ctx,img[weapon(w)],crop,x,y,size*crop.h/258,face,alpha);
}
function foe(ctx,img,k,frame,x,y,size,face,alpha=1){
  const n=k%3*5+frame,t=rect(...[enemies,masks,bosses][Math.floor(k/3)][n]);
  if(k===7&&frame===1)t.cut=[647,451,605,487,-1];
  if(k===7&&frame===2)t.cut=[647,451,616,487,1];
  if(k===7&&frame===3)t.cut=[1317,432,1260,478,-1];
  if(k===7&&frame===4)t.cut=[1317,432,1289,478,1];
  if(k===8&&frame===3)t.cut=[1292,736,1316,776,-1];
  if(k===8&&frame===4)t.cut=[1292,736,1316,776,1];
  t.px=[.52,.48,.5,.44,.54][frame];
  if(k===6)t.py=.91;
  drawTile(ctx,img[['guard','shadow','lords'][Math.floor(k/3)]],t,x,y,size*t.h/(k===6?245:285),face,alpha);
}
function circle(c,x,y,r,fill,stroke,width=1,ratio=1){
  if(r<=0)return;
  c.beginPath();c.ellipse(x,y,r,r*ratio,0,0,TAU);
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function line(c,x,y,xx,yy,color,width=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
const glows=new WeakMap();
function glow(c,x,y,r,col,alpha=1,squash=1){
  if(r<=0||alpha<=0)return;
  c.save();c.translate(x,y);c.scale(1,squash);c.globalAlpha*=alpha;
  let cache=glows.get(c);
  if(!cache){cache=new Map();glows.set(c,cache)}
  const key=col+':'+r;
  let g=cache.get(key);
  if(!g){
    g=c.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,col);g.addColorStop(1,col+'00');
    if(cache.size<96)cache.set(key,g);
  }
  c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore();
}
function label(c,text,x,y,size=18,color=white,font='Chiling,"KaiTi",serif'){
  c.save();c.font='bold '+size+'px '+window.WssLetter.face;c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';
  c.strokeStyle='#08131ef0';c.lineWidth=Math.max(3,size*.14);c.strokeText(text,x,y);c.fillStyle=color;c.fillText(text,x,y);c.restore();
}
function bar(c,x,y,w,h,t,col){
  c.fillStyle='#0d1520ed';c.fillRect(x-1,y-1,w+2,h+2);
  c.fillStyle=col;c.fillRect(x,y,w*clamp(t,0,1),h);
}
// Always draw after actors, shadows and floating damage. Keep gauges upright
// on the rotated board. Color, fill length and the explicit 架 cue agree.
function drawGuardBar(c,cue,x,y,width,eco,reduced,t,showName){
  const {z,ready,held,available,fill,shot}=cue;
  const avoid=cue.dodgeOnly;
  const lit=ready&&(available||avoid),hot=held&&ready;
  const bright=avoid?'#ffcdfa':hot?'#a7f9ff':lit?'#fff4aa':ready?'#889cac':shot?'#ffce75':z.parryable?'#ffc861':'#ff9775';
  const dim=avoid?'#c44af2':hot?'#55c5ed':lit?'#ffbf28':ready?'#5e7181':shot?'#db771c':z.parryable?'#d38434':'#ed5748';
  const h=lit?11:8,x0=-width/2,lead=x0+width*fill;
  c.save();c.translate(x,y);
  if(showName&&!ready&&z.name&&(z.smart121||z.roadStrike))label(c,z.name,0,-19,16,white);
  c.lineJoin='round';
  c.beginPath();c.moveTo(x0-5,0);c.lineTo(x0-1,-h/2-3);c.lineTo(-x0+1,-h/2-3);
  c.lineTo(-x0+5,0);c.lineTo(-x0+1,h/2+3);c.lineTo(x0-1,h/2+3);c.closePath();
  c.fillStyle='#0a1424';c.fill();
  c.strokeStyle='#161520';c.lineWidth=4;c.stroke();
  if(lit&&!eco){c.shadowColor=dim;c.shadowBlur=reduced?8:11+2*Math.sin(t*16)}
  c.lineWidth=lit?2:1;c.strokeStyle=bright;c.stroke();
  if(fill>0){
    c.fillStyle=dim;c.fillRect(x0,-h/2,width*fill,h);
    c.fillStyle=bright;c.fillRect(x0,-h/2,width*fill,h*.56);
    c.fillStyle='#fffbe6';c.fillRect(lead-2,-h/2-1,2.6,h+2);
  }
  c.shadowBlur=0;
  if(ready){
    // Keep the label to the right so no part of the meter is obscured.
    const at=-x0+17;
    c.fillStyle=lit?bright:'#163544';c.fillRect(at-12,-13,24,26);
    c.lineWidth=2;c.strokeStyle=lit?'#342310':bright;c.strokeRect(at-12,-13,24,26);
    c.textAlign='center';c.textBaseline='middle';c.font='900 20px "Microsoft YaHei",sans-serif';
    c.fillStyle=lit?'#26180b':white;c.fillText(avoid?'避':hot?'守':lit?'架':'候',at,1);
  }else{
    for(let i=1;i<4;i++){c.fillStyle='#12213677';c.fillRect(x0+i*width*.25,-h/2,1.5,h)}
    if(avoid)label(c,'避',-x0+14,1,17,bright);
    else if(shot)label(c,'矢',-x0+14,1,15,bright);
  }
  if(z.link121)label(c,'»',x0-13,0,24,bright);
  c.restore();
}
function badge(c,x,y,n,col){
  c.save();c.translate(x,y);c.rotate(PI/4);c.fillStyle='#0c1825ed';c.fillRect(-11,-11,22,22);c.strokeStyle=col;c.lineWidth=1.6;c.strokeRect(-11,-11,22,22);c.restore();
  label(c,n,x,y+1,15,col);
}

// The body, not the weapon tip, is the registration point. Hand-fitted row
// boundaries allow for trailing sleeves, the raised anchor and the long axe.
const sheets=['riverguard','highguard','rivereign','skyeign'];
const figures=[
  [0,347,[14,349,721,1058,1448],[.52,.51,.50,.46]],
  [350,702,[13,350,722,1040,1448],[.51,.52,.51,.49]],
  [704,1080,[0,331,710,1013,1448],[.48,.52,.52,.41]],
  [0,346,[0,347,709,1056,1448],[.49,.55,.52,.50]],
  [350,711,[0,335,700,1064,1448],[.54,.54,.54,.43]],
  [716,1086,[0,343,709,1057,1448],[.48,.51,.50,.45]],
  [0,345,[0,308,698,1015,1448],[.50,.54,.48,.45]],
  [350,691,[0,320,690,1012,1448],[.51,.49,.53,.46]],
  [695,1086,[0,291,651,985,1448],[.49,.55,.52,.39]],
  [0,329,[0,333,697,1043,1448],[.47,.56,.51,.46]],
  [335,690,[0,349,697,1035,1448],[.49,.51,.56,.44]],
  [695,1080,[0,329,689,1025,1448],[.47,.55,.54,.46]]
];
function figureFrame(k,n){
  const [y,end,x,pivot]=figures[k];
  const i=n===4?2:n%4;
  return rect(x[i],y,x[i+1]-x[i],end-y,pivot[i],i===0?.983:i===3?.962:.97);
}
function fighter(c,img,k,frame,x,y,h,sign,alpha=1){
  const sheet=img[sheets[Math.floor(k/3)]];
  if(!sheet){foe(c,img,k<6?k:6+(k%3),frame,x,y,h,sign,alpha);return}
  const t=figureFrame(k,frame);
  if(frame===4){
    c.save();c.translate(x,y);c.rotate(-sign*.16);
    drawTile(c,sheet,t,-sign*h*.09,0,h*.84,sign,alpha);
    c.restore();
  }else drawTile(c,sheet,t,x,y,h*(frame===0?1:frame===1?.95:frame===2?.97:.96),sign,alpha);
}
const assetsRoad=['riverland','lampworks',...sheets,...C.Road.REGIONS.map(r=>r.art)];
const frameThings=[
  [18,0,288,322],[312,37,321,261],[639,0,290,304],[948,14,301,297],
  [7,330,303,287],[359,319,232,304],[623,333,316,280],[948,309,306,322],
  [19,618,278,315],[329,625,272,303],[628,635,304,293],[966,624,274,307],
  [0,938,311,316],[322,929,293,320],[623,938,307,316],[940,932,311,322]
].map(a=>rect(...a,.5,.5));
function item(c,img,i,x,y,h,alpha=1){
  if(!img.lampworks)return;
  drawTile(c,img.lampworks,frameThings[i],x,y,h,1,alpha);
}
function portrait(canvas,img,i,mode='item',frame=0){
  if(!canvas)return;
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  c.clearRect(0,0,w,h);
  if(mode==='enemy')fighter(c,img,i,frame,w*.49,h*.98,h*.94,1);
  else if(mode==='hero')hero(c,img,i,frame,w*.53,h*.96,h*.97,1);
  else item(c,img,i,w/2,h/2,h*.91);
}

function trace(c,z){
  c.beginPath();
  if(z.shape==='sector'){
    c.moveTo(z.x,z.y);c.arc(z.x,z.y,z.r,z.a-z.arc,z.a+z.arc);c.closePath();
  }else if(z.shape==='sweep'){
    c.arc(z.x,z.y,z.r,z.a-z.arc,z.a+z.arc);c.arc(z.x,z.y,z.inner,z.a+z.arc,z.a-z.arc,true);c.closePath();
  }else if(z.shape==='lane'){
    const a=angle(z,z.to);c.arc(z.x,z.y,z.r,a+PI/2,a+3*PI/2);
    c.arc(z.to.x,z.to.y,z.r,a-PI/2,a+PI/2);c.closePath();
  }else if(z.shape==='ring'){
    c.arc(z.x,z.y,z.r,0,TAU);c.moveTo(z.x+z.inner,z.y);c.arc(z.x,z.y,z.inner,0,TAU,true);
  }else if(z.shape==='disc')c.arc(z.x,z.y,z.r,0,TAU);
}
function brush(c,x,y,r,a,arc,col,weight=10,reverse=false){
  const sign=reverse?-1:1;
  const n=35;
  c.save();c.translate(x,y);c.rotate(a);
  c.beginPath();
  for(let i=0;i<=n;i++){
    const k=i/n,b=(k*2-1)*arc*sign,rad=r*(.78+.22*Math.sin(k*PI))+(i%4)*.62;
    const x=Math.cos(b)*rad,y=Math.sin(b)*rad;
    if(i)c.lineTo(x,y);else c.moveTo(x,y);
  }
  for(let i=n;i>=0;i--){
    const k=i/n,b=(k*2-1)*arc*sign,rad=r*(.78+.22*Math.sin(k*PI))-Math.sin(k*PI)*weight*(.53+k);
    c.lineTo(Math.cos(b)*rad,Math.sin(b)*rad);
  }
  c.closePath();c.fillStyle=col;c.fill();
  c.restore();
}
function slash(c,z,a,w,t,col,fin){
  const fade=1-t,k=1-fade*fade;
  const r=w===1?distance(z,z.to):z.r;
  c.save();c.globalAlpha*=Math.min(1,fade*1.55);
  if(w===1){
    c.translate(z.x,z.y);c.rotate(a);
    const end=r*(.53+.54*k);
    for(let i=0;i<5;i++){
      const gap=(i-2)*11*(1-.15*t);
      const len=end*(1-Math.abs(i-2)*.12);
      line(c,14+Math.abs(gap)*2,gap,len,gap*.6,col+'7a',i===2?20:3);
    }
    c.fillStyle=white;c.beginPath();c.moveTo(0,0);c.lineTo(end-48,-6);c.lineTo(end,0);c.lineTo(end-48,6);c.fill();
    glow(c,end-15,0,60,col,.7,.35);
  }else{
    const half=fin?1.7:1.23;
    for(let n=0;n<=(fin?1:0);n++){
      const b=a+PI*n+(k-.58)*(fin?2.35:.85);
      const size=r*(.82+.21*k);
      brush(c,z.x,z.y,size,b,half,col+'66',43);
      brush(c,z.x,z.y,size,b,half,col,16);
      brush(c,z.x,z.y,size*.985,b+.1,half*.89,white,7);
      brush(c,z.x,z.y,size*1.074,b-.095,half*.72,col+'db',2.1);
      brush(c,z.x,z.y,size*.85,b+.2,half*.7,white+'81',2.2);
    }
  }
  c.restore();
}
function arrow(c,b){
  const col=b.kind===3?'#ffac50':b.kind===4?(b.fin?'#d2fff3':'#dfdeaf'):b.friendly?(b.source==='return'?gold:ice):'#ffad54';
  c.save();c.translate(b.x,b.y);c.rotate(b.a);
  glow(c,-5,0,28,col,.83,.55);
  if(b.kind===9){
    const q=b.back?'#ffdb91':'#c5b1ff';
    circle(c,0,0,15,'#9c7dff2d',q,4);
    for(let j=0;j<3;j++)brush(c,0,0,18,b.life*.23+j*TAU/3,.77,q,6);
    circle(c,0,0,11,null,white,1.8);c.restore();return
  }
  if(b.kind===8){
    line(c,-22,0,8,0,'#94f8e883',10);line(c,-22,0,8,0,ice,3);
    for(let j=0;j<4;j++)for(const side of [-1,1])line(c,-j*4,0,-j*4-7,side*6,'#d7fff9',2);c.restore();return
  }
  if(b.kind===3){
    line(c,-26,0,0,0,'#ff853499',9);circle(c,0,0,b.fin?11:8,'#30181d',col,3);
    circle(c,-4,-4,3,white);c.restore();return;
  }
  const len=b.kind===4?90:b.friendly?43:32;
  line(c,-len,0,4,0,col+'68',8);
  line(c,-len,0,4,0,white,2);
  c.fillStyle=col;c.beginPath();c.moveTo(10,0);c.lineTo(-5,-7);c.lineTo(-1,0);c.lineTo(-5,7);c.fill();
  c.restore();
}
function telegraph(c,z){
  const k=1-clamp(z.life/z.max,0,1),urgent=z.life<=12,good=z.good,able=z.parryable;
  const color=good?ice:z.dodgeOnly?'#f297ff':able?gold:red;
  c.save();
  if(z.shape==='rays'){
    for(let j=0;j<z.count;j++){
      const a=z.a+(j-(z.count-1)*.5)*z.spread,b=offset(z,a,1180);
      line(c,z.x,z.y,b.x,b.y,'#ff952f33',12);
      c.setLineDash([9,8]);line(c,z.x,z.y,b.x,b.y,urgent?white:'#ffdf9faa',urgent?2.3:1.4);c.setLineDash([]);
    }
  }else{
    trace(c,z);
    c.fillStyle=good?'#63efcf21':z.dodgeOnly?(urgent?'#b534d981':z.tideBell?'#9620c51f':'#ab32d546'):able?(urgent?'#ffac3a67':'#ffb44139'):(urgent?'#fa342d78':'#fc352a40');
    c.fill('evenodd');c.strokeStyle=urgent?white:color;c.lineWidth=urgent?3:2;c.stroke();
    if(!good){
      if(z.ghost){c.setLineDash([5,5]);c.strokeStyle='#e3b0ff';c.lineWidth=4;c.stroke();c.setLineDash([])}
      c.save();c.clip('evenodd');
      if(!able){
        c.strokeStyle=z.dodgeOnly?'#ffc0ff49':'#ffcf9d34';c.lineWidth=1.4;c.beginPath();
        for(let i=-H;i<W+H;i+=19){c.moveTo(i,0);c.lineTo(i-H,H)}
        c.stroke();
      }
      c.globalAlpha*=.42;c.strokeStyle=color;c.lineWidth=2;
      if(z.shape==='sweep'){
        const a=z.a+z.arc*z.spin*(2*k-1),p=offset(z,a,z.inner),q=offset(z,a,z.r);
        c.globalAlpha=1;
        line(c,p.x,p.y,q.x,q.y,'#5e281a',7);
        c.setLineDash([11,3]);line(c,p.x,p.y,q.x,q.y,'#ffe68a',4);c.setLineDash([]);
        line(c,p.x,p.y,q.x,q.y,'#fffdd5',1.6);
      }else if(z.shape==='lane'){
        const x=z.x+(z.to.x-z.x)*k,y=z.y+(z.to.y-z.y)*k;
        line(c,z.x,z.y,x,y,color+'85',2*z.r);
        const a=angle(z,z.to)+PI/2;
        line(c,x+z.r*Math.cos(a),y+z.r*Math.sin(a),x-z.r*Math.cos(a),y-z.r*Math.sin(a),white,4);
      }else{
        const r=(z.inner||0)+(z.r-(z.inner||0))*k;
        circle(c,z.x,z.y,r,color+'4d',white,3);
      }
      c.restore();
    }
  }
  c.restore();
}
// Off-line preview of a saved card, played directly from its pose and release timestamps.
function preview(canvas,imgs,clip,time,hostile=false){
  if(!canvas||!clip||!imgs[weapon(clip.w)])return;
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  c.clearRect(0,0,w,h);
  const t=time%C.LEN,col=hostile?'#ff9779':ice;
  const minX=Math.min(...clip.path.map(q=>q[1])),maxX=Math.max(...clip.path.map(q=>q[1]));
  const minY=Math.min(...clip.path.map(q=>q[2])),maxY=Math.max(...clip.path.map(q=>q[2]));
  const zoom=Math.min(w/(maxX-minX+296),h/(maxY-minY+208));
  c.save();c.translate(w/2,h/2);c.scale(zoom,zoom);
  c.translate(-(minX+maxX)/2,29-(minY+maxY)/2);
  c.strokeStyle=col+'aa';c.lineWidth=2;c.setLineDash([5,6]);c.beginPath();
  clip.path.forEach((q,i)=>i?c.lineTo(q[1],q[2]):c.moveTo(q[1],q[2]));c.stroke();c.setLineDash([]);
  for(let m of clip.moves){
    const age=t-m[0],x=m[2],y=m[3],a=m[4]/100;
    circle(c,x,y,3,col);
    if(age>=0&&age<18){
      if(m[1]===0){
        if([2,3,4,8,9].includes(clip.w))arrow(c,{...offset({x,y},a,age*10),friendly:true,a,kind:clip.w});
        else slash(c,{x,y,to:offset({x,y},a,165),r:99},a,clip.w,age/18,col,m[5]===2);
      }else circle(c,x,y,28+age*3,null,m[1]===3?gold:col,4-age/6);
    }
  }
  const q=C.sample(clip,t);
  glow(c,q.x,q.y,74,col,.53,.39);
  hero(c,imgs,clip.w,q.pose,q.x,q.y+7,94,q.face);
  c.restore();
}

// The arena turns in portrait mode. Keep the little carved objects and
// their lettering upright, while lanes, collision areas and plates turn.
function battleSeal(c,a,text,color,on){
  const rim='#0a1d28',ink=on?'#134744':'#292731',light=on?'#e6fff1':'#ffe7bc';
  c.save();c.translate(0,-5);c.strokeStyle=rim;
  const path=(p,fill,stroke,w=2)=>{
    c.beginPath();
    for(let i=0;i<p.length;i+=2)i?c.lineTo(p[i],p[i+1]):c.moveTo(p[i],p[i+1]);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
  };
  if(a===0){
    circle(c,0,-23,6,ink,color,2.8);
    for(const [tone,w] of [[rim,9],[color,4]]){
      line(c,0,-17,0,16,tone,w);line(c,-13,-11,13,-11,tone,w);
      path([-18,-3,-15,6,-8,12,0,16,8,12,15,6,18,-3],null,tone,w);
    }
    for(const d of [-1,1])path([d*20,-7,d*20,5,d*10,1],color,rim,1.5);
  }else if(a===1){
    for(let i=-1;i<2;i++){
      c.save();c.translate(i*8,0);c.rotate(i*.23);
      for(let j=0;j<3;j++){
        const y=17-j*13;
        path([-4,y,-3,y-11,3,y-11,4,y],ink,color,1.6);
        line(c,-1,y,-1,y-10,light,1);
      }
      if(i)path([0,-9,i*9,-21,i*18,-24,i*10,-14],color,rim,1.4);
      c.restore();
    }
  }else if(a===2){
    path([-20,13,-16,-21,-7,-29,12,-27,18,-15,21,13],'#443933',color,2.5);
    path([-15,-20,-6,-27,10,-25,6,-17,-12,-14],'#ffda915b',null);
    path([12,-25,14,10,19,14,17,-12],rim,null);
    path([-24,19,-20,10,19,10,25,19],ink,color);
    path([-10,-22,-2,-14,-6,-8,4,-3,-3,6],null,'#ffeea1',2);
  }else if(a===3){
    path([0,-26,20,-7,14,13,0,21,-14,13,-20,-7],ink,color,2.6);
    path([0,-22,2,15,16,-6],color,null);
    path([-13,-3,-1,2,-4,11,-13,6],'#dbfff195',null);
    path([-19,-7,-8,-4,-6,3,0,0,6,4,18,-7],null,light,1.7);
  }else if(a===4){
    path([-24,-11,-17,-17,16,-17,24,-11,18,-5,-19,-5],'#784d2e',color);
    path([-16,-5,16,-5,20,11,12,17,-12,17,-20,11],ink,color);
    for(let i=-1;i<=1;i++)line(c,8*i,0,9*i,11,'#ffc788',3);
    line(c,-5,-23,5,-23,color,4);line(c,0,-21,0,-16,color,3);
  }else if(a===5){
    const p=[];
    for(let i=0;i<16;i++){
      const h=i*PI/8,d=i%2?12:i%4?20:27;
      p.push(Math.cos(h)*d,Math.sin(h)*d);
    }
    path(p,ink,color,2.5);
    path([0,-14,5,-4,15,0,4,4,0,16,-4,4,-15,0,-5,-3],color,null);
  }else{
    line(c,-13,-30,-13,18,rim,7);line(c,-13,-30,-13,18,'#ffce80',3);
    path([-10,-25,4,-26,23,-19,15,-10,20,0,3,-5,-10,-3],ink,color);
    path([-4,-19,9,-16,4,-11,-4,-11],color,null);
  }
  c.restore();
  if(text)label(c,text,0,29,19,color);
}
class Painter{
  constructor(canvas,images){
    this.canvas=canvas;this.c=canvas.getContext('2d',{alpha:false});this.img=images;
    this.fx=[];this.bits=[];this.shock=0;this.danger=0;this.time=0;
    this.portrait=false;this.reduced=false;this.eco=false;
    this.quality=1;this.elapsedMs=this.frameTime=this.frames=this.smooth=this.late=0;
  }
  size(portrait,ratio){
    this.portrait=portrait;
    const w=portrait?H:W,h=portrait?W:H;
    const px=clamp(ratio,.75,2);
    if(this.canvas.width!==Math.round(w*px)||this.canvas.height!==Math.round(h*px)){
      this.canvas.width=Math.round(w*px);this.canvas.height=Math.round(h*px);
    }
  }
  upright(x,y,draw){
    const c=this.c;
    c.save();c.translate(x,y);if(this.portrait)c.rotate(-PI/2);
    draw(c);c.restore();
  }
  consume(s,ev,quiet=false){
    const p=s.p;
    for(const a of ev){
      const seconds={text:.77,impact:.45,area:.32,link:.48,break:.5,wound:.55,perfect:.48,trail:.29,
        ward:.22,clash:.51,summon:.54,phantom:.65,rage:.6,spawn:.48,defeat:.39,ultimate:.66,swing:.24,
        warp:.44,loose:.25,warn:.22,rifle:.18,cannon:.2}[a.type];
      if(!seconds||!Number.isFinite(a.x))continue;
      const fx={...a,age:0,duration:seconds,sign:Math.random()<.5?-1:1};
      this.fx.push(fx);
      if(a.type==='trail'){
        fx.w=s.weapon;fx.frame=14;fx.face=p.face;
      }
      if(a.type==='wound')this.danger=.45;
      const power=({wound:7,clash:6,rage:4,link:3,ultimate:8,break:5,impact:a.fin?3:1})[a.type];
      if(power&&!this.reduced&&!quiet){
        this.shock=Math.max(power,this.shock);
        if(!this.eco&&window.__WSS_PARTICLES!==false)for(let j=0;j<5+power*2;j++){
          const k=Math.random()*TAU,v=62+Math.random()*(135+power*21);
          this.bits.push({x:a.x,y:a.y,age:0,max:.14+Math.random()*.27,vx:Math.cos(k)*v,vy:Math.sin(k)*v,
            col:a.type==='wound'?red:a.type==='link'||a.type==='clash'?ice:j%2?gold:white});
        }
      }
    }
    if(this.fx.length>86)this.fx.splice(0,this.fx.length-86);
    if(this.bits.length>105)this.bits.splice(0,this.bits.length-105);
  }
  tick(dt){
    this.time+=dt;this.shock=Math.max(0,this.shock-43*dt);this.danger=Math.max(0,this.danger-dt);
    for(const f of this.fx)f.age+=dt;
    for(const b of this.bits){b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=275*dt}
    let end=0;
    for(const f of this.fx)if(f.age<f.duration)this.fx[end++]=f;
    this.fx.length=end;end=0;
    for(const b of this.bits)if(b.age<b.max)this.bits[end++]=b;
    this.bits.length=end;
  }
  // The camera turns in portrait. Props keep their own up direction like the actors.
  ornament(c,id,x,y,h,face=1,alpha=1){
    const img=this.img.relics;
    if(!img)return;
    c.save();c.translate(x,y);if(this.portrait)c.rotate(-PI/2);
    c.globalAlpha*=alpha;
    const t=tile(id,4,4,img);
    glow(c,h*.11,0,h*.87,'#030c1b',.78,.34);
    circle(c,0,0,h*.4,'#00102170',null,1,.33);
    if(id===10||id===5)glow(c,0,-3,h*1.17,'#ff9131',.4,.55);
    drawTile(c,img,t,0,0,h,face);
    if(id===5||id===10)glow(c,0,-h*(id===5?.51:.68),h*.54,'#ffbb4f',.4);
    c.restore();
  }
  // Bake all non-interactive structures, shadows and weathering once per room / resize.
  // Painted once per room at the playfield's actual backing resolution.
  // The quiet inlay stays below the actors and never flashes like a cue.
  tideQuay(c,s){
    const L=s.road.room.leg,t=C.Road.TIDES[L.rank],night=L.rank>=6;
    const route=s.road.voyage.routes[L.rank],tone=t.color;
    c.save();
    if(night){
      const wash=c.createLinearGradient(0,15,0,618);
      wash.addColorStop(0,'#081c4d8a');wash.addColorStop(.65,'#1024414d');wash.addColorStop(1,'#060e29a0');
      c.fillStyle=wash;c.fillRect(0,0,W,H);glow(c,725,100,495,tone,.16,.6);
    }
    // A stamped ferry, bamboo, watchtower, frost bloom, furnace or armillary.
    const crests=[
      'M-102 13Q-40 27 91 4L63 39Q-54 63-102 13M-65 9L-46-17H19L54 8M-56-19L-30-38H5L31-20ZM-7-34V-78L29-57H-6M-71 62Q-39 48 4 60T88 49M48-25Q61-37 73-29Q85-41 101-37',
      'M-16 79L-9 41L-5-6L8-46L22-78M-21 43L1 46M-14-10L7-4M-4-48L18-42M-7 24Q-34-21-82-31Q-32 4-7 24M0-27Q48-67 86-51Q42-53 0-27M-7 25Q51-29 95-11Q23-7-7 25M-1-9Q-55-48-47-78Q-29-39-1-9M3 5Q58 10 66 61Q41 25 3 5',
      'M-99 56L-66 26L-40 42L-22 30M-65 65H77M-45 65L-33 4H35L48 65M-33 3V-33H35V3ZM-51-28Q-16-37 0-62Q18-36 51-28ZM-55 5H55M-12 63V39Q0 18 12 39V63M62 36L83 18L105 46M0-62V-85L29-78H3',
      'M0-82L16-43L47-59L43-19L87-1L43 15L54 55L16 43L0 81L-16 43L-54 55L-43 15L-87-1L-43-19L-47-59L-16-43ZM-43-19L43 15M-43 15L43-19M0-82V81M-87-1H87M0-44L43-1L0 43L-43-1Z',
      'M-72 5H72L39 47H-39ZM-89-5H89L72 5H-72ZM-55 65L-28 47M55 65L28 47M-40-5Q-60-32-24-56Q-34-34-12-27Q-19-54 9-83Q5-62 28-42Q44-30 40-50Q67-28 39-5M-11-5L0-31L13-5',
      'M-73-49C-7-107 116 15 71 54C20 98-125-9-73-49ZM73-49C7-107-116 15-71 54C-20 98 125-9 73-49ZM0-84L8-10L93 0L8 10L0 84L-8 10L-93 0L-8-10Z'
    ];
    c.save();c.translate(560,336);c.scale(night?-1:1,.78);
    c.strokeStyle=tone;c.globalAlpha=L.boss?.25:.15;c.lineWidth=3.1;c.lineCap='round';c.lineJoin='round';
    c.stroke(new Path2D(crests[L.area]));
    // Open key-fret corners are deliberately different from attack circles.
    for(const x of [-1,1])for(const y of [-1,1]){
      c.save();c.scale(x,y);c.lineWidth=2;
      c.stroke(new Path2D('M72 80H99V62H115V79H102V54H120V38M122 32L126 40L130 32L126 24Z'));
      c.restore();
    }
    c.restore();
    // Twin catenaries of river lanterns. A recovered lamp lights up by
    // chapter, and the last six on the homeward voyage turn jade blue.
    for(const side of [-1,1]){
      c.save();c.translate(560,1);c.scale(side,1);
      const rope=new Path2D('M175 22Q288 141 471 38');
      c.strokeStyle='#0a1825';c.lineWidth=5;c.stroke(rope);
      c.strokeStyle='#c19a69';c.lineWidth=1.2;c.stroke(rope);
      for(let j=0;j<6;j++){
        const f=.125+.15*j,x=175*(1-f)**2+2*288*f*(1-f)+471*f*f;
        const y=22*(1-f)**2+2*141*f*(1-f)+38*f*f;
        const lit=(side<0?5-j:6+j)<=L.rank,warm=night&&side===1;
        c.save();c.translate(x,y);c.rotate(side*(.063-.022*j));
        line(c,0,0,0,13,'#221422',2.2);c.translate(0,18);
        if(lit)glow(c,0,0,42,warm?tone:'#ffa54b',.48,1.05);
        const orb=c.createRadialGradient(-3,-2,.5,0,0,14);
        orb.addColorStop(0,lit?'#fff4c5':'#666973');
        orb.addColorStop(.58,lit?(warm?tone:'#ff9b44'):'#493640');
        orb.addColorStop(1,lit?(warm?'#25496b':'#b6382a'):'#261c29');
        c.beginPath();c.ellipse(0,0,10,12,0,0,TAU);c.fillStyle=orb;c.fill();
        c.lineWidth=1;c.strokeStyle=lit?'#f5c478':'#a97452';c.stroke();
        c.strokeStyle='#5320196b';c.beginPath();c.ellipse(0,0,5,12,0,0,TAU);c.stroke();
        for(const y of [-11,11]){c.fillStyle='#412736';c.fillRect(-6,y-1.9,12,3.8);line(c,-6,y,6,y,'#e7b96d',1)}
        line(c,0,13,0,20,lit?'#f6c47b':'#744341',1.2);
        line(c,0,20,0,26,lit?'#b9422f':'#58222a',2.8);
        c.restore();
      }
      c.restore();
    }
    if(L.turn){
      for(const side of [-1,1]){
        const x=560+side*500;
        line(c,x,91,x,180,'#38222b',6);line(c,x-1,91,x-1,178,'#c4995f',1.8);
        c.save();c.translate(x,93);c.scale(-side,1);
        const flag=new Path2D('M1 0Q27-12 51 3L39 16L52 33Q30 21 1 33Z');
        c.fillStyle=route?'#8e3925':'#125363';c.fill(flag);c.strokeStyle='#e1b574';c.lineWidth=1.5;c.stroke(flag);
        c.beginPath();c.moveTo(10,12);c.lineTo(21,4);c.lineTo(31,13);c.lineTo(21,22);c.closePath();
        c.fillStyle=route?'#f5c270':'#a2dfc6';c.fill();
        c.restore();
      }
    }
    c.restore();
  }

  foundation(s){
    const k=C.chapter(s.stage),w=this.portrait?this.canvas.height:this.canvas.width,h=this.portrait?this.canvas.width:this.canvas.height;
    const key=[w,h,this.portrait,s.stage,s.cleared,s.road?.area,s.road?.id,s.mode,s.seed,s.road?.voyage?.routes[s.road.room.leg.rank]].join('.');
    if(this.base?.key===key)return this.base;
    const ground=this.base||document.createElement('canvas');this.base=ground;
    ground.key=key;ground.width=w;ground.height=h;
    const c=ground.getContext('2d',{alpha:false});c.setTransform(w/W,0,0,h/H,0,0);
    const site=s.road?C.Road.REGIONS[s.road.area]:null;
    c.drawImage(site?this.img[site.art]||this.img[names[k]]:this.img[names[k]],0,0,W,H);
    if(site){
      const dusk=(s.cleared+(s.road.id+1))%4;
      c.fillStyle=['#00182c22','#20404920','#5416051c','#10203c47'][dusk];c.fillRect(0,0,W,H);
      const gradient=c.createRadialGradient(560,336,225,560,336,653);
      gradient.addColorStop(0,'#060e2000');gradient.addColorStop(1,'#05163171');
      c.fillStyle=gradient;c.fillRect(0,0,W,H);
    }
    c.fillStyle=['#07172224','#09182d12','#1a0a1421'][k];c.fillRect(0,0,W,H);
    let u=1301+s.stage*513+(s.road?s.cleared*17+s.seed:0);
    const random=()=>((u=Math.imul(1664525,u)+1013904223>>>0)/4294967296);
    const sets=[
      [[0,113,154,111],[9,166,164,58],[2,298,114,80],[8,761,101,61],[14,848,119,76],[11,1037,171,135,-1],[0,974,182,78,-1],[14,38,375,83],[2,77,584,97],[8,152,593,54],[0,335,626,102],[9,401,618,61],[14,743,624,88],[8,1042,564,85],[15,985,587,65]],
      [[11,73,196,155],[0,144,155,100],[9,222,126,66],[11,392,110,99],[11,736,110,99,-1],[9,903,138,74],[12,1011,193,130,-1],[13,963,215,56],[0,1084,392,94,-1],[9,50,424,73],[12,180,608,116],[13,279,593,65],[9,850,615,91],[0,951,611,115],[11,1051,564,144,-1]],
      [[8,96,171,106],[14,172,146,81],[11,332,124,115],[0,402,121,73],[11,788,124,115,-1],[8,1024,171,106,-1],[14,946,146,81],[13,78,385,74],[13,1042,385,74,-1],[0,152,567,93],[9,214,590,69],[14,408,617,83],[14,712,617,83],[15,888,577,68],[0,970,567,93,-1]],
      [[6,126,176,127],[5,213,148,76],[12,358,112,98],[4,832,124,97,-1],[5,913,152,75],[6,1041,215,94,-1],[9,1067,377,73],[5,38,348,91],[4,104,577,112],[5,302,597,98],[6,370,609,71],[5,823,597,98],[12,988,601,130,-1],[13,909,617,56]],
      [[4,108,189,144],[5,201,167,81],[6,361,135,115],[8,744,99,75],[6,862,136,104,-1],[4,1011,189,144,-1],[5,934,167,78],[6,40,376,94],[6,1080,408,84],[8,143,565,85],[6,269,607,99],[5,409,617,87],[5,711,617,87],[6,881,607,96],[8,992,565,85]],
      [[6,95,168,128],[8,161,174,68],[5,273,131,110],[4,360,114,96],[4,760,114,96,-1],[5,847,131,110],[6,1025,168,128,-1],[8,955,174,68],[5,47,359,95],[5,1073,359,95],[4,189,579,133],[13,270,586,60],[5,387,615,103],[5,733,615,103],[13,850,586,60,-1],[4,931,579,133,-1]],
      [[12,144,172,141],[9,234,148,79],[13,209,201,61],[0,377,110,93],[11,834,161,139],[13,805,166,61],[9,996,129,94],[0,1060,197,119,-1],[11,38,385,129],[13,1040,376,78],[9,113,584,107],[0,195,600,99],[13,412,576,70],[12,816,608,138,-1],[9,914,581,88],[11,1032,565,163,-1]],
      [[11,70,217,184],[0,165,152,111],[13,215,176,74],[11,350,117,118],[11,770,117,118,-1],[0,930,152,113,-1],[12,1032,202,130,-1],[13,111,351,59],[9,1069,420,85],[12,158,601,121],[13,252,559,73],[9,363,621,71],[0,737,630,96],[11,923,607,161,-1],[13,981,615,82],[9,1057,591,91]],
      [[11,97,202,184],[8,199,158,88],[0,278,109,95],[11,373,116,111],[11,747,116,111,-1],[0,842,109,95,-1],[8,921,158,88],[11,1023,202,184,-1],[13,48,393,81],[13,1072,393,81,-1],[11,202,598,147],[8,305,590,80],[15,388,614,71],[15,732,614,71],[8,815,590,80],[11,918,598,147,-1]]
    ];
    this.sceneryList=sets[s.stage];
    if(site){
      const decor=[ [0,2,8,9,11], [0,9,11,13,15], [2,8,11,12,14], [4,5,6,8,13], [5,8,11,12,14], [0,5,6,8,15] ][s.road.area];
      this.sceneryList=this.sceneryList.filter((v,j)=>j%2===s.cleared%2).map(([id,x,y,size,flip],j)=>
        [decor[(j+s.cleared)%decor.length],x<260?x*.69:x>850?W-(W-x)*.69:x,y<260?Math.min(y,133):y,Math.round(.8*size),flip]);
    }
    for(const [id,x,y,size] of this.sceneryList){
      const warm=k===2?'#f97322':k===0?'#ffaf56':'#b9dfff';
      glow(c,x,y,size*1.45,warm,.12,.68);
      for(let j=0;j<26;j++){
        const a=random()*TAU,r=(.3+random()*1.46)*size;
        const px=x+r*Math.cos(a),py=y+r*Math.sin(a)*.7;
        if(px<36||px>W-36||py<74||py>588)continue;
        c.save();c.translate(px,py);c.rotate(random()*PI);c.scale(.54+random(),.58+random()*.49);
        if(k===0){
          c.fillStyle=['#d8642ab3','#a33720b0','#e9a151a1'][j%3];
          c.beginPath();c.moveTo(0,5);for(const [x,y] of [[-6,0],[-3,0],[-4,-5],[-1,-2],[0,-7],[2,-2],[5,-4],[3,0],[6,0]])c.lineTo(x,y);c.fill();
          line(c,0,4,0,7,'#52302bba');
        }else if(k===1){
          if(j%4===0)circle(c,0,0,2.8,'#ea8b9d9c',null,1,.6);
          else circle(c,0,0,2+random()*12,'#c5e9ff2b',null,1,.5);
        }else{
          c.fillStyle=j%3?'#150d15ac':'#d3632196';c.fillRect(0,0,random()*9,2+random()*3);
        }
        c.restore();
      }
    }
    for(const [id,x,y,size,face] of this.sceneryList){
      this.ornament(c,id,x,y,size,face,.91);
    }
    c.fillStyle=['#091e2824','#142d4b36','#2d0b2030'][k];c.fillRect(0,0,W,H);
    if(s.mode===7)this.tideQuay(c,s);
    return ground;
  }
  fixtures(s){
    const c=this.c,t=this.reduced||this.eco?0:this.time;
    for(const o of s.objects||[]){
      const {id,x,y}=o;
      const color=id===10?'#ffb36e':id===7?'#a9e6ff':id===3?'#9effdc':gold;
      if(o.spent){
        if(id===3||id===10){
          circle(c,x,y,31,'#15152160',null,1,.48);
          for(let i=0;i<11;i++){
            const a=i*2.4,r=7+3*i;
            const px=x+Math.cos(a)*r,py=y+.6*Math.sin(a)*r;
            line(c,px,py,px+Math.cos(a+1.7)*7,py+Math.sin(a+1.7)*6,i%3?'#3a2525':'#ae6942',4);
          }
        }else this.ornament(c,id,x,y,67,1,.47);
        continue;
      }
      const near=distance(s.p,o)<89||s.enemies.some(e=>distance(e,o)<71);
      const size=id===3?54:id===7?82:68;
      this.upright(x,y,ctx=>{
        glow(ctx,0,0,58,color,.33+.08*Math.sin(t*4+x),.5);
        circle(ctx,0,0,40,null,color+'cd',2,.45);
        ctx.setLineDash([10,7]);ctx.lineDashOffset=-t*14;
        circle(ctx,0,0,45,null,color+'a5',1.4,.45);ctx.setLineDash([]);
      });
      this.ornament(c,id,x,y,size,1,near?.53:1);
      if(!near)this.upright(x,y,ctx=>{
        const name=({1:'振军',3:'回气',7:'凝霜',10:'引燃'})[id];
        label(ctx,name,0,22,17,color);
      });
    }
  }
  scenery(s){
    const c=this.c,t=this.time,k=C.chapter(s.stage);
    c.drawImage(this.foundation(s),0,0,W,H);
    this.fixtures(s);
    if(this.reduced||this.eco||window.__WSS_PARTICLES===false)return;
    for(const [id,x,y,h] of this.sceneryList){
      if(id===5)this.upright(x,y,c=>glow(c,0,-h*.51,h*.48,'#ffb64b',.26+.14*Math.sin(t*4+x)));
      if(id===8||id===2)this.upright(x,y,c=>{
        const scale=id===8?1:.45;
        c.save();c.translate(id===8?0:-h*.16,-h*(id===8?.95:.65));c.scale(scale,scale);
        for(let j=0;j<3;j++){
          const phase=(t*.48+j/3)%1;
          c.strokeStyle='rgba(211,239,248,'+(.36*(1-phase))+')';c.lineWidth=1+phase*4;
          c.beginPath();c.moveTo(0,0);
          c.bezierCurveTo(-12*Math.sin(t+j),-28,24*Math.cos(t+j),-29*phase,phase*21,-66*phase);c.stroke();
        }
        c.restore();
      });
    }
    for(const o of s.objects||[])if(!o.spent&&o.id===10)this.upright(o.x,o.y,c=>{
      glow(c,0,-44,49,'#ff8d21',.39+.18*Math.sin(t*14+o.x));
      for(let j=0;j<5;j++){
        const rise=(t*41+j*11)%55;
        line(c,Math.sin(j*7+rise*.06)*13,-44-rise,j*5-9,-47-rise,'#ffc3729f',1.6);
      }
    });
    if(s.road){
      const a=s.road.area;
      const col=['#ffc370','#d4eb81','#ffdf96','#cef4ff','#ff9066','#fff1bb'][a];
      for(let i=0;i<29;i++){
        const v=i*831.71,xx=(v+29*t+17*Math.cos(t+i))%(W+80)-30;
        const y=(v*.68+(a===4?-1:1)*(t*(a===2?4:17)+i*53)%730+800)%730-60;
        c.save();c.translate(xx,y);c.rotate(i+t*.93);
        if(a===1||a===5){
          c.beginPath();c.ellipse(0,0,5.4,1.4,.7,0,TAU);c.fillStyle=col+'a2';c.fill();
        }else if(a===0||a===4){
          circle(c,0,0,1.6,col+'ad');if(i%3===0)glow(c,0,0,7,col,.54);
        }else if(a===2){c.rotate(-i-t*.93);line(c,0,0,14,0,col+'55',1.4)}
        else circle(c,0,0,1+i%3,col+'95');
        c.restore();
      }
      return;
    }
    const count=[27,55,40][k];
    for(let i=0;i<count;i++){
      const v=i*125.33,size=1.2+(i%4)*.75;
      const x=(v*1.48+(t*(k===0?31:17)+Math.sin(t*.96+v)*28)+60)%(W+20);
      const y=((v*1.66+t*((k===2?-1:1)*(22+i%5*7)))%(H+48)+H+48)%(H+48)-24;
      if(k===0){
        c.save();c.translate(x,y);c.rotate(v+.69*t);c.fillStyle=i%2?'#f4a23ea0':'#e1522bab';
        c.beginPath();c.moveTo(-size*2,0);c.quadraticCurveTo(.8*size,-1.6*size,size*2,0);
        c.quadraticCurveTo(0,1.6*size,-size*2,0);c.fill();c.restore();
      }else if(k===1)circle(c,x,y,size*.55,'#d6edff88');
      else{
        line(c,x,y,x+2,y-4,'#ff8b34c2',size*.7);
        if(i%3===0)glow(c,x,y,7,'#ff8237',.55);
      }
    }
  }

  duelBoard(s){
    const c=this.c,sig=s.smith?.sig;
    if(sig){
      const e=s.enemies.find(v=>v.id===sig.owner);
      if(e){
        c.save();c.setLineDash([8,6]);line(c,e.x,e.y,sig.x,sig.y,'#82ffecad',3);c.restore();
        glow(c,sig.x,sig.y,79,'#34fcd2',.36);
        this.upright(sig.x,sig.y,g=>{
          g.save();g.rotate(Math.PI/4);
          g.fillStyle='#0a493dca';g.fillRect(-32,-32,64,64);
          g.strokeStyle='#bbfff6';g.lineWidth=2.6;g.strokeRect(-32,-32,64,64);
          g.strokeStyle='#e5c273';g.lineWidth=1.2;g.strokeRect(-27,-27,54,54);g.restore();
          label(g,'解',0,1,34,'#c1ffdf');bar(g,-34,45,68,6,sig.life/sig.max,sig.life<60?'#ffb27a':ice)
        })
      }
    }
    for(const e of s.enemies){
      const f=e.duel;if(!f)continue;
      if(f.screen){
        const r=138,col=f.mirror?'#ff9884':'#ffe981',a=f.axis;
        c.save();
        c.beginPath();c.arc(e.x,e.y,r,a-1,a+1);
        c.strokeStyle='#2c2027ca';c.lineWidth=13;c.stroke();
        c.strokeStyle=col;c.lineWidth=7;c.stroke();
        c.strokeStyle='#fffce9';c.lineWidth=2;c.stroke();
        for(const v of [-1,0,1]){
          const p=offset(e,a+v,r);
          this.upright(p.x,p.y,ctx=>badge(ctx,0,0,v?'◆':'返',col));
        }
        c.restore();
      }
      if(f.window>0&&f.spot){
        const o=f.spot,cyan='#95ffe1';
        line(c,e.x,e.y,o.x,o.y,'#76fdeca1',3);
        circle(c,o.x,o.y,49,'#21e9bf42',cyan,2.5);
        this.upright(o.x,o.y,ctx=>{
          glow(ctx,0,0,52,cyan,.26);
          badge(ctx,0,0,'破',cyan);
          bar(ctx,-20,24,40,4,f.window/79,cyan);
        });
      }
    }
  }
  journey(s){
    const c=this.c,r=s.road,q=r.room,m=q.m,p=s.p,t=this.reduced||this.eco?0:this.time;
    const bright='#91ffeb',dim='#6f8a91',amber='#ffdc7a',rose='#ff917e';
    const slot=(o,id,h,dy=0,alpha=1,caption='',color=white)=>{
      this.upright(o.x,o.y,cc=>{
        circle(cc,0,1,h*.56,'#06142865',null,1,.37);
        if(alpha>.7)glow(cc,0,dy,h*.86,color,.36);
        item(cc,this.img,id,0,dy,h,alpha);
        if(caption)label(cc,caption,0,dy+h*.5+13,17,color);
      });
    };
    const node=(o,size,clr,amount=0)=>{
      circle(c,o.x,o.y,size,clr+'22','#10202cce',5);
      circle(c,o.x,o.y,size,null,clr,2.7);
      if(amount)this.upright(o.x,o.y,c=>bar(c,-32,41,64,7,amount,clr));
    };
    const lead=o=>{
      if(!o||distance(p,o)<92)return;
      const a=angle(p,o);
      c.save();c.setLineDash([7,12]);c.lineDashOffset=-t*20;
      line(c,p.x,p.y,o.x,o.y,'#f7fcbd9e',2.3);c.setLineDash([]);
      const mark=offset(p,a,65);
      c.translate(mark.x,mark.y);c.rotate(a);
      c.beginPath();c.moveTo(-9,-7);c.lineTo(2,0);c.lineTo(-9,7);
      c.lineWidth=6;c.strokeStyle='#092531bc';c.stroke();
      c.lineWidth=3;c.strokeStyle=bright;c.stroke();c.restore();
    };
    if(q.leg?.turn!=null){
      const chapter=C.Road.TIDES[q.leg.rank],o=q.objs[q.n],tint=chapter.color;
      const crest=(o,r,col,glyph,v=0)=>{
        node(o,r,col);
        this.upright(o.x,o.y,ctx=>{
          ctx.save();
          if(!this.eco)glow(ctx,0,0,r*.91,col,.28);
          ctx.rotate(PI*.25);
          ctx.fillStyle='#10212bde';ctx.fillRect(-18,-18,36,36);
          ctx.strokeStyle=col;ctx.lineWidth=2.1;ctx.strokeRect(-18,-18,36,36);
          ctx.restore();
          label(ctx,glyph,0,0,22,col);
          if(v)bar(ctx,-36,r+5,72,7,v,col);
        });
      };
      if(q.sigil){
        const f=q.sigil,col=f.kind?'#ffce80':'#97eaea';
        crest(f,48,col,f.kind?'刃':'羽',f.left/(f.kind?150:180));
      }
      if(q.afterglow){
        const b=q.afterglow;c.save();
        c.globalAlpha=.54;c.setLineDash([8,7]);
        if(b.to)line(c,b.x,b.y,b.to.x,b.to.y,'#c0fff1',5);
        else node(b,111,ice);
        c.restore();
        this.upright(b.x,b.y,ctx=>badge(ctx,0,0,b.to?'澜':'明',ice));
      }
      if(m==='h'&&o){
        if(!q.armed)lead(o);
        crest(o,61,q.armed?'#fac7ff':amber,q.armed?'离':'雷',q.armed?q.armed/60:q.timer/14);
      }else if(m==='y'&&o){
        const tower=q.towers[q.n],to=offset(o,angle(tower,o),124);
        c.save();c.setLineDash([13,6]);line(c,tower.x,tower.y,to.x,to.y,amber+'ca',3);c.restore();
        slot(tower,7,63,0,1,'弩台',amber);
        crest(o,34,amber,'靶',q.timer/14);
        if(!q.armed){node(to,38,bright);lead(to);this.upright(to.x,to.y,ctx=>label(ctx,'引',0,0,22,bright))}
      }else if(m==='z'&&o){
        const a=angle(p,o)+PI/2;
        const u=offset(o,a,56),v=offset(o,a+PI,56);
        line(c,u.x,u.y,v.x,v.y,amber+'9c',7);crest(o,61,amber,'闪');lead(o);
        for(const z of [u,v])slot(z,7,52,-17);
      }else if(m==='j'&&o){
        const next=q.objs[q.n+1];
        node(o,101,bright,Math.min(1,q.timer/q.duration));lead(o);
        this.upright(o.x,o.y,ctx=>label(ctx,(q.timer/60).toFixed(1)+' 秒',0,-58,20,bright));
        if(next){node(next,36,tint);this.upright(next.x,next.y,ctx=>label(ctx,'下',0,0,18,tint))}
      }else if(m==='n'){
        let nearest;
        for(const fire of q.objs){
          const burning=fire.heat>0;
          crest(fire,71,burning?amber:bright,burning?'烽':'熄',burning?fire.heat/52:fire.cold/242);
          if(burning&&(!nearest||distance(fire,p)<distance(nearest,p)))nearest=fire;
        }
        lead(nearest);
      }else if(m==='u'){
        const e=s.enemies.find(e=>e.id===q.runner);
        if(e){
          const end=e.rider.dir>0?1042:78;
          c.save();c.setLineDash([16,13]);c.lineDashOffset=-t*29;
          line(c,e.x,e.y,end,e.y,amber+'a1',3);c.restore();
          this.upright(end,e.y,ctx=>badge(ctx,0,0,'关',amber));
          lead(e);
        }
      }
      if(q.edict){
        const target=q.edict.node;
        crest(target,52,ice,'破',q.edict.life/(q.edict.age+q.edict.life));lead(target);
      }
    }

    if(q.current){
      const f=q.current,o=f.pts[f.id],done=f.lit/12,safe=distance(o,p)<76;
      for(let i=f.id+1;i<f.pts.length;i++){
        const a=f.pts[i-1],b=f.pts[i];
        c.save();c.setLineDash([15,13]);c.lineDashOffset=-t*12;
        line(c,a.x,a.y,b.x,b.y,'#b2d9d694',3);c.restore();
        node(b,30,dim);this.upright(b.x,b.y,g=>label(g,''+(i+1),0,0,20,white));
      }
      lead(o);node(o,76,bright);
      this.upright(o.x,o.y,g=>{
        const sec=(f.span-f.age)/60;
        label(g,safe?'稳住':'抢滩 '+(f.id+1),0,-41,24,bright);
        bar(g,-47,36,94,9,1-f.age/f.span,sec<.5?rose:amber);
        bar(g,-47,48,94,7,done,bright);
        label(g,sec.toFixed(1)+' 秒',0,18,17,white);
      });
    }
    if(q.gap&&s.roomTime<q.until){
      const o=q.gap;node(o,75,bright);
      this.upright(o.x,o.y,c=>label(c,'生门',0,0,24,bright));
    }
    if(m==='l'||m==='w'){
      for(let i=0;i<q.objs.length;i++){
        const o=q.objs[i],now=i===q.n,done=i<q.n;
        if(now){node(o,m==='l'?53:51,bright);lead(o)}
        slot(o,m==='l'?5:4,now?58:38,m==='l'?-17:0,now?1:done?.68:.32,now?'第 '+(i+1)+' 处':'',now?bright:dim);
      }
    }else if(m==='g'||m==='o'){
      if(m==='g'){
        node(q.home,106,q.fire<350?rose:bright,q.fire/1000);
        slot(q.home,5,74,-27,.92,'',q.fire<350?rose:bright);
        if(!q.repair&&q.fire<725)lead(q.home);
      }else{
        node(q.home,69,q.carry>=0?bright:amber);
        slot(q.home,5,66,-22,.84);
        for(let i=0;i<q.objs.length;i++){
          const o=q.objs[i];
          if(!o.sent&&q.carry!==i)slot(o,2,48,-10+Math.sin(t*3+i)*5,q.carry>=0?.55:1,'',amber);
        }
        if(q.carry>=0){lead(q.home);slot(p,2,35,-105,1,'',amber)}
      }
    }else if(m==='p'||m==='c'){
      const pair=m==='p',arr=pair?q.objs.slice(q.n*2,q.n*2+2):[q.objs[q.n]];
      for(const o of arr){
        if(!o)continue;
        const col=pair?o.on?amber:bright:q.contest?rose:bright;
        node(o,pair?61:104,col,pair?0:q.timer/q.duration);
        slot(o,pair?4:7,pair?66:80,pair?0:-25,.9,pair?o.on?'已亮':'踏阵':'',col);
        if(!pair&&!q.hold)lead(o);
      }
    }else if(m==='d'||m==='f'){
      for(const o of q.objs){
        const hit=m==='f'&&q.lamp&&C.Road.through(q.lamp,p,o);
        if(!o.hp){if(m==='f')slot(o,3,22,0,.24);continue}
        if(hit)node(o,41,bright);
        slot(o,m==='d'?6:3,hit?53:46,m==='f'?-5+Math.sin(t*3+o.x)*3:0,1,
          m==='d'?o.hp+' 击':hit?'可收线':'',hit?bright:amber);
      }
    }else if(m==='a'){
      c.save();c.setLineDash([11,10]);c.lineDashOffset=-t*16;
      for(let i=1;i<q.route.length;i++){
        const a=q.route[i-1],b=q.route[i];line(c,a.x,a.y,b.x,b.y,'#94fff294',3)
      }
      c.restore();slot(q.route[q.route.length-1],7,55,-16,.72);
      node(q.boat,140,q.block?rose:bright,q.n/100);
      slot(q.boat,1,87,-15+Math.sin(t*2)*3,.97,'',amber);
      if(!q.aboard)lead(q.boat);
    }else if(m==='x'){
      for(const o of q.objs)if(!o.sent){
        line(c,o.x,o.y,o.x-18*o.vx,o.y-18*o.vy,'#f9eb934f',8);
        slot(o,2,42,0,1,'',bright);
      }
    }else if(m==='t'){
      const a=s.enemies.filter(e=>q.tethers.includes(e.id));
      if(a.length===2&&!q.broken){
        c.save();c.setLineDash([9,6]);c.lineDashOffset=-t*18;
        line(c,a[0].x,a[0].y,a[1].x,a[1].y,'#230e2cb9',7);
        line(c,a[0].x,a[0].y,a[1].x,a[1].y,'#ff8bdc',3);c.restore();
      }
      if(q.remedy)slot(q.remedy,15,49,-10,.85,Math.ceil(q.remedy.life/60)+' 秒',rose);
    }else if(m==='v'){
      if(q.volley)telegraph(c,q.volley);
      for(let i=0;i<q.towers.length;i++){
        const o=q.towers[i],z=q.volley&&q.volley.index===i?q.volley:null;
        const cue=C.parryCue(s,{id:-15,move:z,slow:0});
        const incoming=cue&&(cue.z.sourceId===i||cue.z===z);
        slot(o,5,57,-24,incoming?1:.45,'',amber);
        if(incoming)this.upright(o.x,o.y,c=>drawGuardBar(c,cue,0,-71,79,this.eco,this.reduced,t,false));
      }
    }
    if(q.cut>0){
      const z=q.beam;line(c,z.x,z.y,z.to.x,z.to.y,'#fffce5aa',q.cut*1.5);
    }
    if(q.lamp){
      const o=q.lamp;
      line(c,o.x,o.y,p.x,p.y,'#302132ae',7);
      line(c,o.x,o.y,p.x,p.y,'#ffdb64',3.6);
      c.save();c.setLineDash([11,13]);c.lineDashOffset=t*50;
      line(c,o.x,o.y,p.x,p.y,'#ffffec',2);c.restore();
      slot(o,0,56,-28+Math.sin(t*3)*3,1,'',amber);
      this.upright(o.x,o.y,cc=>bar(cc,-23,8,46,5,o.life/(r.gifts.includes(3)?660:420),amber));
    }
  }

  tactics(s){
    const c=this.c,q=s.road.room,f=q.plan,w=q.call,cyan='#87ffe0',warn='#ffba7b';
    const u=q.relay;
    if(!f&&!w&&!u)return;
    const trace=(a,b,col,dash=[9,6],weight=3)=>{
      c.save();c.setLineDash(dash);
      if(!this.reduced&&!this.eco)c.lineDashOffset=-this.time*24;
      line(c,a.x,a.y,b.x,b.y,'#071523c9',weight+2);
      line(c,a.x,a.y,b.x,b.y,col,weight);c.restore();
    };
    const token=(o,a,caption,col,active=true,r=45)=>{
      circle(c,o.x,o.y,r,col+(active?'29':'12'),'#11242ade',5);
      circle(c,o.x,o.y,r,null,col,2.4);
      this.upright(o.x,o.y,g=>{
        if(!this.eco)glow(g,0,-9,61,col,active?.45:.14);
        for(const i of [-1,1])line(g,i*(r-6),0,i*(r+5),0,'#fff1c4',3);
        battleSeal(g,a,caption,col,active);
      });
    };
    if(u&&!u.good){
      token(u,s.road.area,'余阵','#ffb379',false,42);
    }else if(u?.echo||u?.fort){
      const t=q.objs[u.echo?q.n*2+u.echo-1:q.n];
      if(t)this.upright(t.x,t.y-1,g=>battleSeal(g,u.fort?2:5,u.fort?'代守':'留影',cyan,true));
    }
    if(w){
      token(w,6,'截援',cyan,true,48);
      this.upright(w.x,w.y,g=>bar(g,-34,-43,68,6,w.life/w.max,w.life<19?red:gold));
    }
    if(!f)return;
    const e=s.enemies.find(v=>v.id===f.lead),b=s.enemies.find(v=>v.id===f.mate);
    if(!e)return;
    const a=f.a,t=f.pin,g=f.floor;
    if(g){
      // Diagonal hatching = continuous terrain exposure. Enemy attacks
      // always retain their independent, horizontal guard meters.
      c.save();c.beginPath();c.arc(g.x,g.y,g.r,0,TAU);c.clip();
      c.fillStyle=g.dose>g.need*.7?'#b2313c75':'#88223344';
      c.fillRect(g.x-g.r,g.y-g.r,g.r*2,g.r*2);
      c.beginPath();
      for(let i=-2*g.r;i<=2*g.r;i+=this.eco?23:16){
        c.moveTo(g.x+i-g.r,g.y+g.r);c.lineTo(g.x+i+g.r,g.y-g.r);
      }
      c.strokeStyle='#ff846f99';c.lineWidth=3;c.stroke();c.restore();
      circle(c,g.x,g.y,g.r,null,'#ff795c',3.6);
    }
    if(f.pair&&b){
      trace(e,b,'#ffc47e',[11,8],3);
      for(const v of [e,b])this.upright(v.x,v.y,ctx=>badge(ctx,0,20,v===e?'先':'后',gold));
    }
    if(f.depart)trace(e,f.perch,'#ffe395');
    if(f.slide)trace(e,f.slide.to,'#b7fff5',[6,6],5);
    if(!f.pair){
      if(a===0){
        trace(e,t,'#fbe1a7',[6,5],4);token(t,a,'踩锚',cyan);
      }else if(a===1){
        trace(f.from,t,'#8ef6c5');token(t,a,'截竹',cyan,true,54);
      }else if(a===2){
        if(!f.lock&&f.guide){
          trace(e,f.guide.to,f.lined?cyan:warn,[14,9],4.5);
          trace(e,t,'#befde78c',[5,7],2.5);
        }
        const col=f.lined?cyan:gold;
        token(t,a,f.lock?f.lined?'撞':'碑':f.lined?'已准':'引撞',col,!!f.lined,37);
        if(!f.lock)this.upright(t.x,t.y,g=>bar(g,-36,-43,72,6,1-f.age/f.lockAt,col));
      }else if(a===3){
        if(f.ready)token(t,a,'折返',cyan,true,57);
        else if(!f.cracked)this.upright(t.x,t.y,g=>battleSeal(g,3,'离冰',warn,false));
      }else if(a===4){
        if(!f.vent){trace(e,t,'#ffdc95');token(t,a,'切栓',cyan,true,36)}
      }else if(a===5){
        trace(t,f.other,f.n?cyan:'#ffe7a8',[12,7]);
        token(t,5,f.n?'明':'壹',f.n?gold:cyan,!f.n,53);
        token(f.other,5,'贰',f.n?cyan:'#f5d496',!!f.n,53);
      }
    }
    if(a===4&&!f.vent){
      const radius=f.pair?55:76;
      c.save();c.translate(e.x,e.y);c.rotate(f.axis);
      for(const [tone,w] of [['#302019',13],['#d68946',9],['#ffdf90',3]]){
        c.beginPath();c.arc(0,0,radius,-f.arc,f.arc);c.strokeStyle=tone;c.lineWidth=w;c.stroke();
      }
      for(let i=-3;i<=3;i++){
        const u=f.arc*i/3;
        line(c,Math.cos(u)*(radius-6),Math.sin(u)*(radius-6),Math.cos(u)*(radius+6),Math.sin(u)*(radius+6),'#fff5bf',2.6);
      }
      c.restore();
    }
  }
  terrainWarning(s){
    const f=s.road.room.plan,g=f?.floor;
    if(!g||!g.dose)return;
    const p=s.p,w=this.portrait?H:W,h=this.portrait?W:H;
    const x=this.portrait?H-p.y:p.x,y=this.portrait?p.x:p.y;
    this.upright(p.x,p.y,c=>{
      const r=g.dose/g.need;
      let best=Infinity,dx=0,dy=0;
      for(const [a,b] of [[0,45],[-104,29],[104,29],[-112,-27],[112,-27],[0,-158]]){
        const u=clamp(x+a,71,w-71),v=clamp(y+b,75,h-45);
        const score=this.conflict(u,v,58,18)+Math.abs(a)*.005+Math.abs(b-45)*.007;
        if(score<best){dx=u-x;dy=v-y;best=score}
      }
      if(Math.abs(dx)>68)line(c,Math.sign(dx)*27,4,dx,dy,'#ff9168ce',2.1);
      this.busyRects.push({x:x+dx,y:y+dy,w:58,h:19,risk:12});
      c.translate(dx,dy);
      c.fillStyle='#220e17e8';c.fillRect(-56,-13,112,33);
      label(c,'离开'+C.Tactics.FLOORS[f.a],0,-1,17,'#ffd1ab');
      bar(c,-48,10,96,5,r,r>.75?'#fff0b9':'#fa7655');
    });
  }
  under(s){
    const c=this.c,time=this.time,p=s.p;
    if(s.step===0&&s.practice===true){
      circle(c,s.goal.x,s.goal.y,43,'#58ffe52a',ice,2);
      circle(c,s.goal.x,s.goal.y,32+7*Math.sin(4*time),null,ice+'ad',1.6);
      this.upright(s.goal.x,s.goal.y,c=>label(c,'入',0,1,26,ice));
    }
    if(s.relic){
      const o=s.relic;
      glow(c,o.x,o.y,70,'#39f6d7',.35);
      circle(c,o.x,o.y,49,'#6bebca38',ice,2);c.beginPath();c.arc(o.x,o.y,44,-PI/2,-PI/2+TAU*s.beacon/42);
      c.strokeStyle=white;c.lineWidth=4;c.stroke();
      this.upright(o.x,o.y,c=>label(c,'泉',0,0,29,ice));
    }
    if(s.ward?.stones)for(const stone of s.ward.stones){
      const col=stone.on?gold:ice;
      c.save();c.setLineDash([14,7]);circle(c,stone.x,stone.y,60,col+'26',col,2);c.restore();
      circle(c,stone.x,stone.y,50,null,col,2);glow(c,stone.x,stone.y,42,col,.58);
      this.upright(stone.x,stone.y,c=>label(c,stone.on?'明':'踏',0,0,34,col));
    }
    const chief=C.captain121(s);
    if(chief){
      c.save();
      if(s.diff>=2){
        c.setLineDash([8,9]);
        for(const e of s.enemies)if(e!==chief&&e.hp>0&&distance(e,chief)<=272){
          line(c,e.x,e.y,chief.x,chief.y,'#8ce4ffb8',2.2);
          circle(c,e.x,e.y,e.r+5,null,'#84d5ffc4',2);
        }
        c.setLineDash([]);
      }
      c.translate(chief.x,chief.y);c.rotate(this.reduced?0:s.tick*.021);
      const radius=chief.r+14;
      for(let i=0;i<4;i++){
        c.rotate(PI*.5);
        c.beginPath();c.arc(0,0,radius,.12,1.31);c.lineWidth=3;c.strokeStyle=gold;c.stroke();
        c.fillStyle=white;c.fillRect(radius-4,-3,7,6)
      }
      c.restore();
    }
    for(const e of s.enemies){
      const q=e.move;
      if(q?.shape==='ring'&&(q.smart121||q.challenge===2)||q?.shape==='sweep'){
        circle(c,q.x,q.y,q.inner-4,'#20edbd26',ice,3);
        if(q.shape==='sweep'||q.challenge===2){
          const slot=offset(q,q.axis,Math.min(q.inner-42,149));
          this.upright(slot.x,slot.y,c=>badge(c,0,0,'入',ice));
        }
      }
    }
    for(const z of s.zones){
      if(z.cancelled)continue;
      telegraph(c,z);
      if(z.scheme&&z.shape==='sweep'){
        const gate=offset(z,z.entry,z.inner-35);
        circle(c,z.x,z.y,z.inner-4,'#1ecba91f',ice,2.2);
        this.upright(gate.x,gate.y,cc=>badge(cc,0,0,'入',ice));
      }
      if(z.peg){
        const o=z.peg,scale=this.cueScale||1;
        circle(c,z.x,z.y,z.inner-4,'#20edbd1e',ice,2.7);
        circle(c,o.x,o.y,54,'#39f5be38',ice,2);
        this.upright(o.x,o.y,ctx=>{
          item(ctx,this.img,7,0,-23,66);
          badge(ctx,0,18,'拆',ice);
          const owner=s.enemies.find(e=>e.id===z.owner);
          if(owner&&C.parryCue(s,owner)?.z!==z){
            ctx.save();ctx.translate(0,-74);
            ctx.scale(scale,scale);
            drawGuardBar(ctx,C.cueState(s,z,z.life,z.max),0,0,65,this.eco,this.reduced,this.time,false);
            ctx.restore();
          }
        });
      }
      if(z.order121&&z.shape==='ring'){
        circle(c,z.x,z.y,z.inner-4,'#20edbd26',ice,4);
        this.upright(z.x,z.y,c=>label(c,'生门',0,0,24,ice));
      }
    }
    for(const e of s.enemies)if(e.move)telegraph(c,e.move);
    for(const g of [s.echo,s.mirror]){
      if(!g)continue;
      const col=g.hostile?'#ee90ff':ice;
      c.save();c.strokeStyle=col+'c0';c.lineWidth=2;c.setLineDash([5,5]);c.beginPath();
      for(let t=g.time;t<C.LEN;t+=4){const q=C.ghostAt(g,t);if(t===g.time)c.moveTo(q.x,q.y);else c.lineTo(q.x,q.y)}
      c.stroke();c.restore();
    }
    if(Number.isFinite(this.aim)){
      const w=s.weapon,r=C.WEAPONS[w].reach,from=offset(p,this.aim,27),to=offset(p,this.aim,r);
      c.save();c.setLineDash([5,7]);line(c,from.x,from.y,to.x,to.y,'#fff1c795',2);c.restore();
      if(w===1){
        const near=offset(p,this.aim,136);
        line(c,near.x,near.y,to.x,to.y,'#fff8deae',4);
      }
      if(w<2||w===3)circle(c,to.x,to.y,4,white);
    }
    if(p.charge){
      const end=offset(p,p.dir,s.weapon===4?900:s.weapon===6?95:s.weapon===10?295:568);
      const hot=s.weapon===4?p.charge>=28&&p.charge<=36:s.weapon===10?p.charge>=19&&p.charge<=28:s.weapon===6?p.charge>=32:p.charge>=39;
      if(s.weapon===6)circle(c,end.x,end.y,hot?130:96,hot?'#ffd87f16':'#8df3e414',hot?gold:ice,2);
      if(s.weapon===10)brush(c,p.x,p.y,hot?316:244,p.dir,hot?1.16:.89,hot?gold:ice,4);
      line(c,p.x,p.y,end.x,end.y,hot?gold+'df':ice+'58',hot?4:2);
    }
    if(s.weapon===1&&!p.attack&&!p.guard&&!p.evading&&!Number.isFinite(this.aim)){
      const a=C.choose(s),to=offset(p,a,201),from=offset(p,a,136);
      line(c,from.x,from.y,to.x,to.y,white+'9a',4);
    }
  }
  actor(s){
    const p=s.p,c=this.c;
    const y=p.y;
    if(p.evading&&!this.reduced){
      for(let i=3;i>0;i--){
        const o=offset(p,p.dashDir,-i*17);
        this.upright(o.x,o.y,c=>hero(c,this.img,s.weapon,14,0,8,79,p.face,.47-i*.1));
      }
    }
    const status=p.guard?ice:p.charge>=39?gold:ice;
    this.upright(p.x,y,c=>{
      circle(c,0,4,33,'#040e19a9',null,1,.4);
      glow(c,0,1,46,status,.38,.45);
      circle(c,0,3,36,null,'#161226',9,.48);
      circle(c,0,3,36,null,'#ffdd66',5,.48);
      circle(c,0,3,28,null,'#fff9cd',2,.48);
      if(p.guard||p.immune>0||p.attack?.art||p.perfect){
        const col=p.guard?'#95fff5':p.immune?'#ffe6ba':'#ffe18e';
        glow(c,0,-29,63,col,.41);
        if(p.guard)circle(c,0,-28,48,ice+'26',ice,2.5);
        else if(p.immune>15&&!p.attack?.art)circle(c,0,-23,44,null,col+'83',1.5);
      }
      const facing=this.portrait?Math.abs(Math.sin(p.dir))<.2?p.face:Math.sin(p.dir)>0?-1:1:p.face;
      const frame=C.pose(s),lift=frame===10?12:0;
      hero(c,this.img,s.weapon,frame,0,8-lift,79,facing,p.immune>16&&p.hit===0&&s.tick%10<3?.53:1);
      if(p.charge){
        if(s.weapon===10||s.weapon===6){
          const lute=s.weapon===10,hot=lute?p.charge>=19&&p.charge<=28:p.charge>=32;
          bar(c,-40,-90,80,7,p.charge/40,hot?gold:ice);c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(lute?-2:24,-93,lute?18:16,13);
          label(c,hot?(lute?'合拍 · 松手':'蓄满'):lute&&p.charge>28?'过拍':lute?'起音':'蓄锤',0,-106,hot?20:17,hot?gold:ice);
        }else if(s.weapon===4){
          const hot=p.charge>=28&&p.charge<=36;
          bar(c,-39,-90,78,7,p.charge/40,hot?gold:ice);c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(15,-93,17,13);
          label(c,hot?'松手':p.charge>36?'过时':'凝神',0,-108,hot?23:17,hot?gold:ice);
        }else{
          bar(c,-27,-90,54,6,p.charge/40,p.charge>=39?gold:ice);
          if(p.charge>=39)label(c,'满弦',0,-103,18,gold);
        }
      }
      if(s.weapon===11&&p.bastion)for(let i=0;i<p.bastion;i++)circle(c,-10+10*i,-71,4,gold,'#553615',1);
      if(s.smith?.shield)bar(c,-23,-79,46,4,s.smith.shield/100,'#9df3ff');
      if(p.guard)badge(c,0,-93,'架',ice);
    });
    const a=Number.isFinite(this.aim)?this.aim:p.dir;
    c.save();c.translate(p.x,p.y);c.rotate(a);c.fillStyle=white;
    c.beginPath();c.moveTo(30,0);c.lineTo(20,-5);c.lineTo(21,5);c.fill();c.restore();
    circle(c,p.x,p.y,3.7,white,'#163034',1.3);
  }
  mob(s,e){
    const boss=e.type>=6,size=[65,64,82,69,76,64,114,118,123][e.type];
    const held=s.road?.room?.plan;
    const committed=held&&(e.id===held.lead||e.id===held.mate);
    const f=e.move||committed&&!held.slide?2:e.flash?3:e.break||e.stun||e.hit>3?4:e.speed>.35?Math.floor(e.walk/18)%2:0;
    const y=e.y,hp=e.hp/e.max;
    const a=e.move?.a??e.dir;
    if(boss&&s.road?.room?.leg?.turn!=null&&s.road.room.leg.rank>=6){
      const c=this.c,rank=s.road.room.leg.rank,tone=C.Road.TIDES[rank].color;
      this.upright(e.x,y,c=>{
        c.save();c.translate(0,-53);
        if(!this.eco)glow(c,0,0,100,tone,.38);
        const count=rank-1;
        c.rotate((!this.reduced&&!this.eco?this.time*.32:0)+rank);
        for(let i=0;i<count;i++){
          c.rotate(TAU/count);
          c.fillStyle=tone+'7a';c.strokeStyle=tone;c.lineWidth=1.5;
          c.beginPath();c.moveTo(-7,-57);c.lineTo(0,-70-e.fury*5);
          c.lineTo(7,-56);c.lineTo(0,-46);c.closePath();c.fill();c.stroke();
        }
        c.restore();
      });
    }
    if(e.type===4&&!e.break){
      const c=this.c;c.beginPath();c.arc(e.x,y,41,e.dir-1.43,e.dir+1.43);c.lineWidth=5;c.strokeStyle=ice+'bb';c.stroke();
    }
    this.upright(e.x,y,c=>{
      const sign=this.portrait?Math.sin(a)>0?-1:1:Math.cos(a)>0?1:-1;
      glow(c,0,3,e.r*1.68,'#020a10',.77,.45);
      circle(c,0,3,e.r*1.18,'#030d184d',null,1,.35);
      if(e.spawn)circle(c,0,2,e.r+10,null,gold,1.5,.56);
      if(e.burn)glow(c,0,-13,47,'#ff6537',.69);
      if(e.hit>0)glow(c,0,-21,e.r*2.3,white,.42);
      if(boss&&s.ward){
        glow(c,0,-46,95,gold,.46);circle(c,0,-41,73,gold+'15',gold+'a8',2);
      }
      const vis=e.spawn?1-e.spawn/25:e.blink&&!e.move?.4:1;
      const draw=(yy,alpha)=>{
        if(e.roadSkin==null)foe(c,this.img,e.type,f,0,yy,size,sign,alpha);
        else fighter(c,this.img,e.roadSkin,f,0,yy,size*1.07,sign,alpha);
      };
      draw(8-((e.type===3||e.type===7)&&!this.reduced?4*Math.sin(this.time*3.4+e.id):0),vis);
      if(e.hit>3&&!this.eco&&!this.reduced){
        c.save();c.globalCompositeOperation='lighter';
        draw(8,.43);c.restore();
      }
      let yy=-size-6;
      if(!boss){
        bar(c,-24,yy,48,5,hp,e.elite?'#ffb062':'#ff8171');
        if(e.rider)badge(c,34,yy+3,'驿',gold);
        else if(e.patrol!=null){
          const patrol=C.Road.PATROLS[e.patrol];
          badge(c,34,yy+3,patrol[1],patrol[2]);
        }else if(e.retainer)badge(c,34,yy+3,'援','#ffc378');
        if(e.elite)badge(c,-35,yy+1,'锐','#ff9b6a');
        bar(c,-24,yy+6,48,2,e.poise/(e.posture||C.FOES[e.type].poise),gold);
      }
      if(e.break)badge(c,0,yy-13,'破',gold);
      else if(e.id===s.order121?.id)badge(c,0,yy-14,e.id===s.mark?'令':'阵',gold);
      else if(e.id===s.mark)badge(c,0,yy-14,'令',gold);
    });
  }
  // Reserve screen-space rectangles after rotation. Keep bars by their
  // owner and try the next clear ledge before obscuring a face or a token.
  reserve(s){
    const boxes=this.busyRects||(this.busyRects=[]);
    boxes.length=0;
    const tag=(o,dy,w,h,risk)=>{
      if(!o)return;
      const x=this.portrait?H-o.y:o.x,y=this.portrait?o.x:o.y;
      boxes.push({x,y:y+dy,w,h,risk});
    };
    if(this.footTask&&s.road)boxes.push({x:W*.5,y:H-this.footTask,w:W*.225,h:27,risk:22});
    tag(s.p,-37,35,55,18);
    for(const e of s.enemies){
      if(e.spawn||e.hp<=0)continue;
      tag(e,e.type<6?-34:-54,e.type<6?31:44,e.type<6?47:59,7);
    }
    const q=s.road?.room,f=q?.plan;
    if(q?.call)tag(q.call,0,41,50,10);
    if(q?.relay&&!q.relay.good)tag(q.relay,0,42,41,11);
    if(f&&!f.pair){
      if(f.a!==3||f.ready)tag(f.pin,0,33,38,12);
      if(f.a===5)tag(f.other,0,33,38,12);
    }
    if(s.smith?.sig)tag(s.smith.sig,0,37,43,9);
  }
  conflict(x,y,w,h){
    let score=0;
    for(let i=0;i<this.busyRects.length;i++){
      const b=this.busyRects[i];
      if(Math.abs(x-b.x)<w+b.w&&Math.abs(y-b.y)<h+b.h)score+=b.risk;
    }
    return score;
  }
  placeBar(x,y,a,b,top,width,w,scale){
    const hh=(this.portrait?W:H)-38,ht=25*scale,hx=w/2+17*scale;
    let bestX=a,bestY=b,best=Infinity;
    const test=(u,v)=>{
      u=clamp(u,w/2+14,width-w/2-34*scale);
      v=clamp(v,top+15,hh);
      const score=this.conflict(u+12*scale,v-7*scale,hx,ht)+
        (Math.abs(u-a)*.85+Math.abs(v-b)*1.03+Math.abs(u-x)*.19)*.009;
      if(score<best){best=score;bestX=u;bestY=v}
    };
    test(a,b);
    if(best>=3){
      test(a,b-48*scale);
      const k=w/2+62*scale;
      const above=clamp(b+27*scale,top+29,y-42);
      for(const sign of [1,-1]){
        test(x+sign*k-11*scale,above);
        test(x+sign*k-11*scale,b-23*scale);
        test(x+sign*k-11*scale,y-37);
        test(x+sign*k-11*scale,y+36);
      }
      test(a,b-102*scale);test(x,y+42*scale);
    }
    this.busyRects.push({x:bestX+12*scale,y:bestY-7*scale,w:hx,h:ht,risk:26});
    return {x:bestX,y:bestY};
  }
  guardBars(s,mobs){
    const c=this.c,width=this.portrait?H:W;
    const boxes=this.guardBoxes||(this.guardBoxes=[]);boxes.length=0;
    const u=s.road?.room?.relay;
    const shot=u&&!u.good&&s.zones.find(z=>z.residue&&!z.cancelled);
    if(shot){
      const x=this.portrait?H-u.y:u.x,y=this.portrait?u.x:u.y,scale=this.cueScale||1;
      const top=Math.max(this.hudTop||0,86),w=94*Math.sqrt(scale);
      const box=this.placeBar(x,y,x,y-66,top,width,w,scale);
      boxes.push(box);
      this.upright(u.x,u.y,g=>{
        if(Math.abs(box.x-x)>38||Math.abs(box.y-y)>90)line(g,0,-22,box.x-x,box.y-y,'#ffd595ce',2.6);
        g.translate(box.x-x,box.y-y);g.scale(scale,scale);
        drawGuardBar(g,C.cueState(s,shot,shot.life,shot.max),0,0,w/scale,this.eco,this.reduced,this.time,false);
      });
    }
    for(const e of mobs){
      if(e.spawn||e.hp<=0)continue;
      const cue=C.parryCue(s,e);
      if(!cue)continue;
      const boss=e.type>=6,scale=this.cueScale||1;
      const w=(boss?105:this.portrait?82:74)*Math.sqrt(scale);
      const x=this.portrait?H-e.y:e.x,y=this.portrait?e.x:e.y;
      let sx=clamp(x,w/2+16,width-w/2-33*scale);
      const top=Math.max(this.hudTop||0,this.portrait?86:Math.abs(x-width/2)<179?102:57);
      const stacked=e.id===s.mark||e.id===s.order121?.id;
      let sy=y-[65,64,82,69,76,64,114,118,123][e.type]-(boss?11:stacked?40:23);
      // At the upper edge keep the meter by the head with a short leader.
      // Never put a glowing meter directly on a fighter's face.
      sy-=(scale-1)*18;
      if(sy<top+14){
        sx=clamp(x+(x<width/2?1:-1)*(w/2+(boss?79:63)),w/2+16,width-w/2-33*scale);
        sy=Math.max(top+14,y-(boss?83:60));
      }
      const lower=(this.portrait?W:H)-39;
      for(let n=0;n<5&&boxes.some(b=>Math.abs(b.x-sx)<w+25*scale&&Math.abs(b.y-sy)<33*scale);n++){
        sy=sy-36*scale>top+12?sy-36*scale:Math.min(lower,y+29*scale+34*scale*n);
        if(sy>y-67&&sy<y+21&&Math.abs(sx-x)<w/2+49)sy=Math.min(lower,y+29+34*n);
      }
      const point=this.placeBar(x,y,sx,sy,top,width,w,scale);
      sx=point.x;sy=point.y;
      boxes.push({x:sx,y:sy});
      this.upright(e.x,e.y,ctx=>{
        if(sy>=y+17||Math.abs(sx-x)>29||sy<y-(boss?164:110)){
          const side=Math.sign(sx-x)||1;
          if(sy>=y+17)line(ctx,0,6,sx-x,sy-y,'#ffdc79ac',2);
          else if(sy<y-(boss?164:110)){
            const bend=side*(boss?57:43);
            line(ctx,side*(boss?33:22),-(boss?79:44),bend,sy-y+14,'#ffe29cbd',2);
            line(ctx,bend,sy-y+14,sx-x,sy-y,'#ffe29cbd',2);
          }else line(ctx,side*(boss?33:22),-(boss?79:44),sx-x,sy-y,'#ffe29cbd',2);
        }
        ctx.translate(sx-x,sy-y);
        ctx.scale(scale,scale);
        drawGuardBar(ctx,cue,0,0,w/scale,this.eco,this.reduced,this.time,sy>top+25*scale&&(boss||s.spar121||s.road));
      });
    }
  }
  phantom(s,g){
    const o=C.ghostAt(g),col=g.hostile?'#ff8fb2':ice;
    this.upright(o.x,o.y,c=>{
      let sign=this.portrait?(Math.sin(o.dir)>0?-1:1):o.face;
      glow(c,0,-21,65,col,.54);circle(c,0,0,27,col+'62',col,2,.46);
      c.save();c.globalAlpha=.66;c.globalCompositeOperation='screen';
      hero(c,this.img,g.clip.w,o.pose,0,7,80,sign);c.restore();
      if(g.guard)circle(c,0,-28,48,null,col,2);
      badge(c,0,-90,g.hostile?'敌':'影',col);
      bar(c,-22,-75,44,3,1-Math.max(g.time,0)/C.LEN,col);
    });
  }

  effects(s){
    const c=this.c;
    for(const f of this.fx){
      const t=f.age/f.duration,k=1-(1-t)**2,x=f.x,y=f.y;
      c.save();c.globalAlpha=Math.min(1,(1-t)*1.7);
      switch(f.type){
        case 'swing':slash(c,f.zone,f.a,f.w,t,f.fin?gold:ice,f.fin);break;
        case 'rifle':case 'cannon':{
          const a=f.a,r=f.type==='cannon'?49:68,pt=offset(f,a,r),col=f.type==='cannon'?'#ff9232':ice;
          const q=offset(f,a,r+54*k);
          glow(c,pt.x,pt.y,r*.68,col,.82);line(c,pt.x,pt.y,q.x,q.y,white,6*(1-t));
          break;
        }
        case 'loose':{
          const o=offset(f,f.a,25+k*31);
          glow(c,o.x,o.y,24,f.enemy?gold:ice,.55);
          break;
        }
        case 'area':{
          const z=f.zone,col=f.source==='enemy'?gold:f.source==='danger'?red:f.source==='fire'?'#ffa24f':f.source==='art'?gold:ice;
          if(z.shape==='sector'||z.shape==='lane'){
            slash(c,z,z.a??angle(z,z.to),z.shape==='lane'?1:0,t,col,false);
          }
          trace(c,z);c.fillStyle=col+'39';c.fill('evenodd');c.strokeStyle=col+'ac';c.lineWidth=2;c.stroke();
          if(z.shape==='disc'||z.shape==='ring'){
            const inner=z.inner||0,r=inner+(z.r-inner)*k;
            circle(c,x,y,r,null,col+'b0',3+7*(1-k));
            if(!inner)glow(c,x,y,z.r*.85,col,.31);
            if(f.source==='art'&&!this.eco){
              for(let i=0;i<5;i++)brush(c,x,y,r+6,t+TAU*i/5,.6,white,4);
            }
          }
          break;
        }
        case 'trail':{
          const o=offset(f,f.a,117*k);
          line(c,x,y,o.x,o.y,ice+'69',12*(1-t));line(c,x,y,o.x,o.y,white,2);
          break;
        }
        case 'clash':case 'break':case 'link':case 'warp':case 'perfect':{
          const col=f.type==='break'||f.type==='clash'?gold:ice;
          if(f.to){line(c,x,y,f.to.x,f.to.y,col+'55',16*(1-k));line(c,x,y,f.to.x,f.to.y,white,2)}
          const r=(f.r?f.r+45:79)*k;
          circle(c,x,y,r,null,col,5*(1-k)+1);
          if(!this.reduced)for(let j=0;j<4;j++)brush(c,x,y,r,t*3+j*PI*.5,.7,col,9*(1-t));
          glow(c,x,y,67,col,.41);
          break;
        }
        case 'ultimate':{
          glow(c,x,y,147,gold,.3);
          if(!this.reduced){
            circle(c,x,y,155*k,null,white+'ab',3);
            this.upright(x,y,c=>{
              const img=this.img.seals;
              drawTile(c,img,tile(7,4,4,img),0,-31,99+k*71,1,(1-t)*.77);
            });
          }
          break;
        }
        case 'spawn':case 'summon':case 'phantom':case 'rage':{
          const col=f.type==='summon'?ice:f.type==='rage'?red:gold;
          circle(c,x,y,(f.r||54)*(1.76-k),null,col+'ab',2.3);
          glow(c,x,y,54,col,.46);
          break;
        }
        case 'defeat':{
          this.upright(x,y,c=>(f.skin==null?foe:fighter)(c,this.img,f.skin??f.kind,4,18*f.face*k,8-k*11,f.kind>5?117:72,f.face,1-k));
          break;
        }
      }
      c.restore();
    }
    for(const v of this.bits){
      c.save();c.globalAlpha=1-v.age/v.max;
      line(c,v.x,v.y,v.x-v.vx*.032,v.y-v.vy*.032,v.col,2.2);c.restore();
    }
    for(const f of this.fx){
      if(!['text','impact','wound'].includes(f.type))continue;
      const t=f.age/f.duration,isText=f.type==='text',hurt=f.type==='wound';
      const col=isText?f.color:hurt?'#ff9177':f.blocked?'#9eb6c6':f.source==='echo'?ice:f.tip||f.fin?gold:white;
      const size=isText?24:hurt?27:f.fin?24:19;
      this.upright(f.x,f.y,c=>{
        c.globalAlpha=Math.min(1,(1-t)*2);
        label(c,isText?f.text:(hurt?'−':'')+f.n,(isText?0:31+t*13)*f.sign,-62-(isText?34:0)-t*38,size,col,
          isText?'Chiling,KaiTi,serif':'Georgia,serif');
      });
    }
  }
  playerPin130(p){
    const up=this.portrait?p.x:p.y,side=this.portrait?H-p.y:p.x;
    let sidePin=up<185||p.guard||p.charge;
    let dir=side>(this.portrait?H:W)/2?-1:1;
    const edge=this.portrait?H:W;
    if(!sidePin&&this.conflict(side,up-106,27,25))sidePin=true;
    if(sidePin){
      const rank=d=>side+d*62<28||side+d*62>edge-28?90:this.conflict(side+d*62,up-47,24,22);
      if(rank(-dir)<rank(dir))dir=-dir;
    }
    this.busyRects.push({x:side+(sidePin?dir*62:0),y:up-(sidePin?47:106),w:25,h:26,risk:11});
    this.upright(p.x,p.y,c=>{
      c.translate(sidePin?dir*62:0,sidePin?-47:-106);
      c.beginPath();
      c.moveTo(-20,-19);c.lineTo(20,-19);c.lineTo(20,12);
      if(!sidePin)c.lineTo(0,30);
      c.lineTo(-20,12);c.closePath();
      c.fillStyle='#ffdf72';c.strokeStyle='#170e19';c.lineWidth=7;c.stroke();c.fill();
      c.strokeStyle='#fff7cf';c.lineWidth=2;c.stroke();
      if(sidePin){
        c.beginPath();c.moveTo(-dir*18,-12);c.lineTo(-dir*33,-3);c.lineTo(-dir*18,6);
        c.strokeStyle='#241324';c.lineWidth=4;c.stroke();c.fill()
      }
      c.fillStyle='#23142a';c.font='900 26px "Microsoft YaHei",sans-serif';
      c.textAlign='center';c.textBaseline='middle';c.fillText('我',0,-2);
    })
  }

  draw(s,aim){
    const c=this.c,w=this.canvas.width,h=this.canvas.height;
    c.setTransform(w/(this.portrait?H:W),0,0,h/(this.portrait?W:H),0,0);
    if(this.portrait){c.translate(H,0);c.rotate(PI/2)}
    if(this.shock>0&&!this.reduced)c.translate(Math.sin(this.time*110)*this.shock,Math.cos(this.time*96)*this.shock*.63);
    this.aim=aim;
    c.lineJoin='round';c.lineCap='round';
    this.scenery(s);if(s.road)this.journey(s);this.duelBoard(s);this.under(s);if(s.road)this.tactics(s);
    const mobs=s.enemies.slice().sort((a,b)=>this.portrait?a.x-b.x:a.y-b.y);
    for(const e of mobs)this.mob(s,e);
    if(s.mirror)this.phantom(s,s.mirror);
    if(s.echo)this.phantom(s,s.echo);
    this.actor(s);
    this.effects(s);
    this.reserve(s);
    this.playerPin130(s.p);
    for(const b of s.shots)arrow(c,b);
    for(const z of s.zones){
      if(z.dodgeOnly&&z.life<=23&&C.inside(z,s.p))continue;
      if(z.ghost||z.lesson||z.life<=13&&!z.good&&z.shape==='disc'&&!z.scheme){
        this.upright(z.x,z.y,c=>badge(c,0,0,z.ghost?'架':z.lesson?'闪':'危',z.ghost?gold:red));
      }
    }
    if(C.dodgePrompt(s))this.upright(s.p.x,s.p.y,c=>label(c,'避',0,36,25,'#ffb4fa'));
    if(s.road)this.terrainWarning(s);
    this.guardBars(s,mobs);
    if(this.danger>0&&!this.reduced){
      c.save();c.globalAlpha=this.danger*.95;
      const g=c.createRadialGradient(W/2,H/2,55,W/2,H/2,584);
      g.addColorStop(0,'#811a0a00');g.addColorStop(1,'#e83516ae');
      c.fillStyle=g;c.fillRect(0,0,W,H);c.restore();
    }
  }
}
// Short percussive sounds only. The main game's music and master mute are left untouched.
class Foley{
  constructor(){this.enabled=true;this.last={}}
  wake(){
    if(!this.enabled)return;
    try{
      if(!this.ctx){
        if(typeof initAudio==='function')initAudio();
        this.ctx=(typeof audioCtx!=='undefined'&&audioCtx)||new AudioContext();
        this.noise=this.ctx.createBuffer(1,Math.floor(this.ctx.sampleRate*.34),this.ctx.sampleRate);
        const data=this.noise.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
      if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
    }catch{}
  }
  play(type){
    const c=this.ctx;
    if(!c||!this.enabled||document.hidden||typeof soundEnabled!=='undefined'&&!soundEnabled)return;
    const t=c.currentTime;
    if(t-(this.last[type]??-1)<.065)return;
    this.last[type]=t;
    function tone(from,to,dur,vol,noise=false){
      const g=c.createGain();
      let node;
      if(noise){
        node=c.createBufferSource();node.buffer=this.noise;
        const f=c.createBiquadFilter();f.type='bandpass';f.Q.value=.9;
        f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+dur);
        node.connect(f);f.connect(g);
      }else{
        node=c.createOscillator();node.type='sine';
        node.frequency.setValueAtTime(from,t);node.frequency.exponentialRampToValueAtTime(to,t+dur);node.connect(g);
      }
      g.connect(c.destination);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.007);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      node.start(t);node.stop(t+dur);
    }
    const fx=tone.bind(this);
    try{
      if(type==='rifle'||type==='cannon'){fx(type==='rifle'?7000:3100,190,.18,.21,true);fx(187,38,.25,.105)}
      else if(type==='drum'){fx(166,48,.32,.18);fx(452,71,.16,.16,true)}
      else if(type==='bell'){fx(862,841,.8,.055);fx(1322,1298,.68,.024)}
      else if(type==='shatter'){fx(2980,720,.23,.15,true);fx(380,69,.14,.04)}
      else if(type==='impact'){fx(840,160,.12,.15,true);fx(176,64,.1,.056)}
      else if(type==='swing'||type==='loose')fx(type==='swing'?3680:870,580,.19,.13,true);
      else if(type==='trail'||type==='warp')fx(1910,150,.3,.11,true);
      else if(type==='warn'){fx(418,699,.16,.014);fx(1500,480,.14,.04,true)}
      else if(type==='clash'||type==='break'||type==='link'){
        fx(4400,1400,.24,.12,true);fx(1349,1309,.38,.047);fx(2847,2720,.26,.022);
      }else if(type==='wound'||type==='rage'||type==='lost'){fx(157,32,.29,.11);fx(720,79,.29,.24,true)}
      else if(type==='ultimate'||type==='summon'||type==='won'){fx(129,45,.39,.09);fx(392,3880,.32,.17,true)}
      else if(type==='pick'||type==='ready'||type==='cleared'){fx(848,1390,.21,.028)}
    }catch{}
  }
}
window.CraneView={Painter,Foley,preload,releaseArt,common,preview,hero,foe,portrait,fighter,assetsRoad,sheets,item};
})();
